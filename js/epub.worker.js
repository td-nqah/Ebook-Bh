/* ============ EPUB Parser Web Worker ============ */
/* shortcut: chỉ xử lý parse cấu trúc EPUB cơ bản; fallback main-thread nếu file đặc biệt */
try {
  importScripts('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');
} catch(e) {
  // worker offline mà chưa cache jszip
}

function resolvePath(base, rel) {
  rel = (rel || '').split('#')[0];
  try { rel = decodeURIComponent(rel); } catch(e){}
  const parts = (base.includes('/') ? base.slice(0, base.lastIndexOf('/') + 1) : '') + rel;
  const out = [];
  for (const p of parts.split('/')) {
    if (p === '..') out.pop();
    else if (p && p !== '.') out.push(p);
  }
  return out.join('/');
}

function zgetFile(zip, path) {
  return zip.file(path) || zip.file(decodeURI(path)) ||
    zip.file(new RegExp('^' + path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i'))[0];
}

// Regex XML parser siêu nhẹ, tương thích 100% mọi Web Worker (kể cả Safari cũ không có DOMParser)
function extractXmlTags(xml, tagName) {
  const reg = new RegExp('<(?:[a-zA-Z0-9_-]+:)?' + tagName + '\\b([^>]*)>(.*?)</(?:[a-zA-Z0-9_-]+:)?' + tagName + '>|<(?:[a-zA-Z0-9_-]+:)?' + tagName + '\\b([^>]*)/?>', 'gis');
  const results = [];
  let m;
  while ((m = reg.exec(xml)) !== null) {
    const attrsStr = m[1] || m[3] || '';
    const inner = m[2] || '';
    const attrs = {};
    const attrReg = /([a-zA-Z0-9_:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
    let am;
    while ((am = attrReg.exec(attrsStr)) !== null) {
      attrs[am[1].toLowerCase()] = am[2] || am[3] || am[4] || '';
    }
    results.push({ attrs, inner, text: inner.replace(/<[^>]+>/g, '').trim() });
  }
  return results;
}

self.onmessage = async (e) => {
  const { reqId, blob } = e.data;
  try {
    if (!self.JSZip) {
      throw new Error('JSZip chưa sẵn sàng trong Worker');
    }
    const zip = await self.JSZip.loadAsync(blob);
    const cont = zgetFile(zip, 'META-INF/container.xml');
    if (!cont) throw new Error('Thiếu META-INF/container.xml');

    const contXml = await cont.async('string');
    const rootfiles = extractXmlTags(contXml, 'rootfile');
    const opfPath = rootfiles[0]?.attrs['full-path'];
    if (!opfPath) throw new Error('Không tìm thấy đường dẫn OPF');

    const opfFile = zgetFile(zip, opfPath);
    if (!opfFile) throw new Error('Không đọc được OPF');
    const opfXml = await opfFile.async('string');

    // Manifest
    const items = extractXmlTags(opfXml, 'item');
    const man = {};
    for (const it of items) {
      const id = it.attrs['id'];
      if (id) {
        man[id] = {
          href: resolvePath(opfPath, it.attrs['href'] || ''),
          type: it.attrs['media-type'] || '',
          props: it.attrs['properties'] || ''
        };
      }
    }

    // Spine
    const itemrefs = extractXmlTags(opfXml, 'itemref');
    const spine = itemrefs
      .map(r => man[r.attrs['idref']])
      .filter(m => m && /html|xml/i.test(m.type) && !/\bnav\b/i.test(m.props));

    // TOC titles
    const titles = {};
    try {
      const navItem = Object.values(man).find(m => /\bnav\b/i.test(m.props));
      if (navItem && zgetFile(zip, navItem.href)) {
        const navHtml = await zgetFile(zip, navItem.href).async('string');
        const anchors = extractXmlTags(navHtml, 'a');
        for (const a of anchors) {
          const href = a.attrs['href'];
          if (href) {
            const k = resolvePath(navItem.href, href);
            if (!titles[k] && a.text) titles[k] = a.text.replace(/\s+/g, ' ');
          }
        }
      }
      if (!Object.keys(titles).length) {
        const ncxItem = Object.values(man).find(m => /ncx/i.test(m.type));
        if (ncxItem && zgetFile(zip, ncxItem.href)) {
          const ncxXml = await zgetFile(zip, ncxItem.href).async('string');
          const navPoints = extractXmlTags(ncxXml, 'navPoint');
          for (const np of navPoints) {
            const c = extractXmlTags(np.inner, 'content')[0];
            const t = extractXmlTags(np.inner, 'text')[0];
            if (c && t) {
              const k = resolvePath(ncxItem.href, c.attrs['src'] || '');
              if (!titles[k]) titles[k] = t.text.replace(/\s+/g, ' ');
            }
          }
        }
      }
    } catch(err) {}

    // Bỏ qua trang bìa / mục lục ở đầu
    let startIdx = 0;
    while (startIdx < Math.min(8, spine.length - 1)) {
      const h = (spine[startIdx]?.href || '').toLowerCase();
      const t = (titles[spine[startIdx]?.href] || '').trim().toLowerCase();
      if (/(^|\/)(cover|coverpage|titlepage|front[-_]?cover|bia|toc|muc[-_]?luc)\.(x?html?|xml)$/i.test(h) ||
          /^(cover|bìa|trang bìa|ảnh bìa|title page|mục lục)$/i.test(t)) {
        startIdx++;
      } else {
        break;
      }
    }

    const chapterList = spine.slice(startIdx).map((m, i) => ({
      href: m.href,
      title: titles[m.href] || ('Chương ' + (i + 1))
    }));

    // Tiêu đề sách
    const titleTags = extractXmlTags(opfXml, 'title');
    const title = titleTags[0]?.text || '';

    // Trích xuất bìa cover
    let coverBuf = null;
    const metaTags = extractXmlTags(opfXml, 'meta');
    const cm = metaTags.find(m => m.attrs['name'] === 'cover');
    const cmVal = cm?.attrs['content'] || '';
    const cItem = (cmVal && (man[cmVal] || Object.values(man).find(m => m.href.endsWith('/' + cmVal) || m.href === cmVal))) ||
                  Object.values(man).find(m => /\bcover-image\b/i.test(m.props)) ||
                  Object.values(man).find(m => /image/i.test(m.type) && /cover/i.test(m.href));

    if (cItem && /image/i.test(cItem.type)) {
      const covFile = zgetFile(zip, cItem.href);
      if (covFile) coverBuf = await covFile.async('arraybuffer');
    }

    if (coverBuf) {
      self.postMessage({ reqId, success: true, result: { title, chapters: chapterList, coverBuffer: coverBuf } }, [coverBuf]);
    } else {
      self.postMessage({ reqId, success: true, result: { title, chapters: chapterList, coverBuffer: null } });
    }
  } catch (err) {
    self.postMessage({ reqId, success: false, error: err.message });
  }
};
