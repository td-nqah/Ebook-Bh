/* ============ EPUB Parser Web Worker ============ */
/* shortcut: chỉ xử lý parse cấu trúc EPUB cơ bản; fallback main-thread nếu file đặc biệt */
try {
  importScripts('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');
} catch(e) {
  // worker offline mà chưa cache jszip
}

function cleanChapterTitle(t){
  if(!t) return '';
  t = t.trim().replace(/^[\s\r\n]+|[\s\r\n]+$/g, '');
  if(t.includes('\n')) t = t.split('\n')[0].trim();

  // Tự động làm sạch tiền tố số thứ tự file/cào thừa (VD: '713. Chương 673...' -> 'Chương 673...')
  t = t.replace(/^(?:\[?\d+\]?[\s.:\-_]+)(?=(?:Chương|Hồi|Quyển|Tiết|Tập|Chapter|Chap|Phần|Ngoại truyện|Phiên ngoại|Thông báo|Lời tác giả)\b)/iu, '').trim();

  // Giữ nguyên 100% các tiêu đề tự thêm (như 'Chương ? : "..."', 'Chương 1: "..."') và mọi tiêu đề hợp lệ <= 100 ký tự
  if(t.length <= 100) return t;

  // Chỉ can thiệp khi tiêu đề bị cào dính cả đoạn văn bất thường (> 100 ký tự)
  const mNum = t.match(/^(.*?\b(?:Chương|Hồi|Quyển|Tiết|Tập|Chapter|Chap)\s+\d+[^0-9]*?\d+)(?=[A-ZÀ-Ỹ][a-zà-ỹ])/u);
  if(mNum && mNum[1].length <= 80) return mNum[1].trim();

  const mQuote = t.match(/^(.*?[^:.\s]+)\s*[:.]\s*[“"'](.{40,})[”"']?$/);
  if(mQuote && mQuote[1].length <= 80 && mQuote[1].length >= 3) return mQuote[1].trim();

  const mSpace = t.match(/^(.*?)\s{2,}/);
  if(mSpace && mSpace[1].length <= 80) return mSpace[1].trim();

  const mDot = t.match(/^(.*?\b(?:Chương|Hồi|Quyển|Tiết|Tập|Chapter)\s+\d+[^.]*?)\.\s+/u);
  if(mDot && mDot[1].length <= 80) return mDot[1].trim();

  return t.slice(0, 80).trim() + '...';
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

function safeDecodeURI(p) {
  try { return decodeURI(p); } catch (e) { return p; }
}

function zgetFile(zip, path) {
  if (!path) return null;
  const dec = safeDecodeURI(path);
  return zip.file(path) || (dec !== path && zip.file(dec)) ||
    zip.file(new RegExp('^' + path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i'))[0];
}

function decodeXmlEntities(s) {
  return String(s || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => {
      const cp = Number(n);
      return cp > 0 && cp <= 0x10FFFF ? String.fromCodePoint(cp) : _;
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => {
      const cp = parseInt(n, 16);
      return cp > 0 && cp <= 0x10FFFF ? String.fromCodePoint(cp) : _;
    });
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

    // TOC titles & tocItems (hỗ trợ phân đoạn anchor #id)
    const titles = {};
    const tocItems = [];
    try {
      const navItem = Object.values(man).find(m => /\bnav\b/i.test(m.props));
      if (navItem && zgetFile(zip, navItem.href)) {
        const navHtml = await zgetFile(zip, navItem.href).async('string');
        const anchors = extractXmlTags(navHtml, 'a');
        for (const a of anchors) {
          const rawHref = a.attrs['href'];
          if (rawHref) {
            const [relPath, anchor] = rawHref.split('#');
            const k = resolvePath(navItem.href, relPath);
            const t = cleanChapterTitle(decodeXmlEntities(a.text).replace(/\s+/g, ' '));
            if (t && k) {
              if (!titles[k]) titles[k] = t;
              tocItems.push({ href: k, anchor: anchor || '', title: t });
            }
          }
        }
      }
      if (!tocItems.length) {
        const ncxItem = Object.values(man).find(m => /ncx/i.test(m.type));
        if (ncxItem && zgetFile(zip, ncxItem.href)) {
          const ncxXml = await zgetFile(zip, ncxItem.href).async('string');
          const navPoints = extractXmlTags(ncxXml, 'navPoint');
          for (const np of navPoints) {
            if (/<(?:[a-zA-Z0-9_-]+:)?navPoint\b/i.test(np.inner)) {
              throw new Error('NESTED_NCX_FALLBACK');
            }
            const c = extractXmlTags(np.inner, 'content')[0];
            const t = extractXmlTags(np.inner, 'text')[0];
            if (c && t) {
              const rawSrc = c.attrs['src'] || '';
              const [relPath, anchor] = rawSrc.split('#');
              const k = resolvePath(ncxItem.href, relPath);
              const title = cleanChapterTitle(decodeXmlEntities(t.text).replace(/\s+/g, ' '));
              if (title && k) {
                if (!titles[k]) titles[k] = title;
                tocItems.push({ href: k, anchor: anchor || '', title });
              }
            }
          }
        }
      }
    } catch(err) {
      if (err && err.message === 'NESTED_NCX_FALLBACK') throw err;
    }

    const guideSkipHrefs = new Set();
    for (const ref of extractXmlTags(opfXml, 'reference')) {
      const rType = (ref.attrs['type'] || '').toLowerCase();
      const rHref = (ref.attrs['href'] || '').split('#')[0];
      if ((rType === 'cover' || rType === 'toc') && rHref) {
        guideSkipHrefs.add(resolvePath(opfPath, rHref));
      }
    }

    // Bỏ qua trang bìa / mục lục ở đầu
    let startIdx = 0;
    while (startIdx < Math.min(8, spine.length - 1)) {
      const rawH = spine[startIdx]?.href || '';
      const h = rawH.toLowerCase();
      const t = (titles[rawH] || '').trim().toLowerCase();
      if (guideSkipHrefs.has(rawH) ||
          /(^|\/)(cover|coverpage|titlepage|front[-_]?cover|bia|toc|muc[-_]?luc|dtv-ebook|gioi-thieu|thong-tin|intro|about|preface|foreword|publisher)\.(x?html?|xml)$/i.test(h) ||
          /^(cover|bìa|trang bìa|ảnh bìa|title page|mục lục|giới thiệu|thông tin)$/i.test(t)) {
        startIdx++;
      } else {
        break;
      }
    }

    const readingSpine = spine.slice(startIdx);
    const spineHrefs = new Set(readingSpine.map(m => m.href));

    let cleanToc = tocItems.filter(item => spineHrefs.has(item.href));
    while(cleanToc.length > 0 && /^(cover|bìa|trang bìa|ảnh bìa|title page|thông tin|information|table of contents|mục lục|giới thiệu)$/i.test(cleanToc[0].title.trim())){
      cleanToc.shift();
    }

    // Khử trùng lặp mục cha (VD: Quyển 1, Tập 1...) trỏ cùng href#anchor với chương đầu tiên
    if (cleanToc.length) {
      const dedupedToc = [];
      const seenKeys = new Map();
      for (const item of cleanToc) {
        const key = item.href + '#' + (item.anchor || '');
        if (seenKeys.has(key)) {
          dedupedToc[seenKeys.get(key)] = item;
        } else {
          seenKeys.set(key, dedupedToc.length);
          dedupedToc.push(item);
        }
      }
      cleanToc = dedupedToc;
    }

    const hasAnchors = cleanToc.some(it => it.anchor);
    let chapterList = [];
    if (cleanToc.length && (hasAnchors || cleanToc.length >= readingSpine.length)) {
      chapterList = cleanToc;
    } else {
      chapterList = readingSpine.map((m, i) => ({
        href: m.href,
        anchor: '',
        title: cleanChapterTitle(titles[m.href]) || ('Chương ' + (i + 1))
      }));
    }

    // Tiêu đề sách (giải mã XML entities đồng nhất với DOMParser)
    const titleTags = extractXmlTags(opfXml, 'title');
    const title = decodeXmlEntities(titleTags[0]?.text || '').trim();

    // Trích xuất bìa cover (hỗ trợ cả ảnh trực tiếp và trang XHTML đầu sách)
    let coverBuf = null;
    let coverType = 'image/jpeg';
    const inferMime = (href, fallback) => {
      if (fallback && /^image\//i.test(fallback)) return fallback;
      if (/\.png$/i.test(href)) return 'image/png';
      if (/\.webp$/i.test(href)) return 'image/webp';
      if (/\.gif$/i.test(href)) return 'image/gif';
      if (/\.svg$/i.test(href)) return 'image/svg+xml';
      return 'image/jpeg';
    };
    const metaTags = extractXmlTags(opfXml, 'meta');
    const cm = metaTags.find(m => m.attrs['name'] === 'cover');
    const cmVal = cm?.attrs['content'] || '';
    const cItem = (cmVal && (man[cmVal] || Object.values(man).find(m => m.href.endsWith('/' + cmVal) || m.href === cmVal))) ||
                  Object.values(man).find(m => /\bcover-image\b/i.test(m.props)) ||
                  Object.values(man).find(m => /image/i.test(m.type) && /cover/i.test(m.href));

    if (cItem && /image/i.test(cItem.type)) {
      const covFile = zgetFile(zip, cItem.href);
      if (covFile) {
        coverBuf = await covFile.async('arraybuffer');
        coverType = inferMime(cItem.href, cItem.type);
      }
    } else if (cItem && /html|xml/i.test(cItem.type)) {
      const htmlFile = zgetFile(zip, cItem.href);
      if (htmlFile) {
        const htmlStr = await htmlFile.async('string');
        const imgTag = extractXmlTags(htmlStr, 'img')[0] || extractXmlTags(htmlStr, 'image')[0];
        const src = imgTag?.attrs['src'] || imgTag?.attrs['xlink:href'] || imgTag?.attrs['href'];
        if (src) {
          const covPath = resolvePath(cItem.href, src);
          const covFile = zgetFile(zip, covPath);
          if (covFile) {
            coverBuf = await covFile.async('arraybuffer');
            coverType = inferMime(covPath);
          }
        }
      }
    }
    if (!coverBuf && spine[0] && startIdx > 0) {
      const firstFile = zgetFile(zip, spine[0].href);
      if (firstFile) {
        const htmlStr = await firstFile.async('string');
        const imgTag = extractXmlTags(htmlStr, 'img')[0] || extractXmlTags(htmlStr, 'image')[0];
        const src = imgTag?.attrs['src'] || imgTag?.attrs['xlink:href'] || imgTag?.attrs['href'];
        if (src) {
          const covPath = resolvePath(spine[0].href, src);
          const covFile = zgetFile(zip, covPath);
          if (covFile) {
            coverBuf = await covFile.async('arraybuffer');
            coverType = inferMime(covPath);
          }
        }
      }
    }

    if (coverBuf) {
      self.postMessage({ reqId, success: true, result: { title, chapters: chapterList, coverBuffer: coverBuf, coverType } }, [coverBuf]);
    } else {
      self.postMessage({ reqId, success: true, result: { title, chapters: chapterList, coverBuffer: null, coverType: null } });
    }
  } catch (err) {
    self.postMessage({ reqId, success: false, error: err.message });
  }
};
