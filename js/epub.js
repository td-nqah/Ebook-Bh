/* ============ IndexedDB: 'books' (meta + tiến độ), 'files' (blob EPUB), 'covers' (blob ảnh bìa riêng) ============ */
if(navigator.storage && navigator.storage.persist) {
  navigator.storage.persist().catch(()=>{});
}
const DB = new Promise((res,rej)=>{
  const r = indexedDB.open('thuvienxt',3);
  r.onupgradeneeded = (e) => {
    const db = r.result;
    if(!db.objectStoreNames.contains('books')) db.createObjectStore('books',{keyPath:'id'});
    if(!db.objectStoreNames.contains('files')) db.createObjectStore('files');
    if(!db.objectStoreNames.contains('covers')) db.createObjectStore('covers');
    if(!db.objectStoreNames.contains('tocs')) db.createObjectStore('tocs');
  };
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
async function idb(store, mode, fn){
  const db = await DB;
  return new Promise((res,rej)=>{
    const tx = db.transaction(store, mode), rq = fn(tx.objectStore(store));
    tx.oncomplete = () => res(rq?.result); tx.onerror = tx.onabort = () => rej(tx.error);
  });
}
async function toZipBuffer(raw){
  const v = (raw && typeof raw === 'object' && !(raw instanceof Blob) && !(raw instanceof ArrayBuffer) && !ArrayBuffer.isView(raw) && 'data' in raw) ? raw.data : raw;
  if(!v) return null;
  if(v instanceof ArrayBuffer) return v;
  if(ArrayBuffer.isView(v)) return v.buffer.slice(v.byteOffset, v.byteOffset + v.byteLength);
  if(typeof v.arrayBuffer === 'function'){
    try{ return await v.arrayBuffer(); }catch(e){ return null; }
  }
  return null;
}
const dbAll = () => idb('books','readonly',s=>s.getAll());
const idbPutMetaLocal = m => idb('books','readwrite',s=>s.put(m));
const idbPutFileLocal = async (id,b) => {
  const buf = await toZipBuffer(b);
  if(!buf) return;
  return idb('files','readwrite',s=>s.put(buf,id));
};
const idbPutCoverLocal = (id,blob) => idb('covers','readwrite',s=>s.put(blob,id));
const dbGetCover = id => idb('covers','readonly',s=>s.get(id));
const idbPutTocLocal = (id,toc) => idb('tocs','readwrite',s=>s.put(toc,id));
const dbGetToc = id => idb('tocs','readonly',s=>s.get(id));
const dbGetFileKeys = () => idb('files','readonly',s=>s.getAllKeys());
const dbPutMeta = m => {
  if(m) m.updatedAt = Date.now();
  const p = idbPutMetaLocal(m);
  if(typeof cloudSaveMeta === 'function') p.then(()=>cloudSaveMeta(m)).catch(()=>{});
  return p;
};
const dbSaveProgress = async (id, chapter, scroll) => {
  const meta = await idb('books', 'readonly', s => s.get(id));
  if(!meta) return;
  const now = Date.now();
  meta.chapter = chapter;
  meta.scroll = scroll;
  meta.opened = now;
  meta.progressUpdatedAt = now;
  await idbPutMetaLocal(meta);
  if(typeof cloudSaveProgress === 'function'){
    cloudSaveProgress(id, chapter, scroll, now).catch(()=>{});
  }
};
const dbPutFile = (id,b) => {
  const p = idbPutFileLocal(id,b);
  if(typeof cloudSaveFile === 'function') p.then(()=>cloudSaveFile(id,b)).catch(()=>{});
  return p;
};
const dbGetFile = id => idb('files','readonly',s=>s.get(id));
const idbDelLocal = async id => {
  await idb('books','readwrite',s=>s.delete(id));
  await idb('files','readwrite',s=>s.delete(id));
  try{ await idb('covers','readwrite',s=>s.delete(id)); }catch(e){}
  try{ await idb('tocs','readwrite',s=>s.delete(id)); }catch(e){}
};
const dbDel = async id => {
  await idbDelLocal(id);
  if(typeof cloudDeleteBook === 'function') await cloudDeleteBook(id);
};

/* ============ JSZip: tải CDN, cache vào localStorage để chạy offline ============ */
const JSZIP_URL = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
let zipReady;
function loadJSZip(){
  if(window.JSZip) return Promise.resolve();
  return zipReady ||= (async()=>{
    try{
      const cached = localStorage.getItem('jszip-src');
      if(cached){ (0,eval)(cached); if(window.JSZip) return; }
    }catch(e){}
    const txt = await (await fetch(JSZIP_URL)).text();
    (0,eval)(txt);
    try{ localStorage.setItem('jszip-src', txt); }catch(e){}
    if(!window.JSZip) throw new Error('Không tải được JSZip');
  })().catch(e=>{ zipReady=null; throw new Error('Cần mạng ở lần đầu để tải JSZip'); });
}

/* ============ Parse EPUB: container.xml → OPF → spine → TOC ============ */
const xml = (s,t='application/xml') => {
  const d = new DOMParser().parseFromString(s,t);
  if(d.getElementsByTagName('parsererror').length && t==='application/xml') throw new Error('XML lỗi');
  return d;
};
const tags = (d,n) => [...d.getElementsByTagNameNS('*',n)];
function resolve(base, rel){
  rel = rel.split('#')[0];
  try{ rel = decodeURIComponent(rel); }catch(e){}
  const parts = (base.includes('/') ? base.slice(0,base.lastIndexOf('/')+1) : '') + rel;
  const out=[];
  for(const p of parts.split('/')){ if(p==='..') out.pop(); else if(p&&p!=='.') out.push(p); }
  return out.join('/');
}
const zget = (zip,path) => zip.file(path) || zip.file(decodeURI(path)) ||
  zip.file(new RegExp('^'+path.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$','i'))[0];

async function parseEpub(zip){
  const cont = zget(zip,'META-INF/container.xml');
  if(!cont) throw new Error('Thiếu META-INF/container.xml');
  const rf = tags(xml(await cont.async('string')),'rootfile')[0];
  const opfPath = rf?.getAttribute('full-path');
  const opfFile = opfPath && zget(zip,opfPath);
  if(!opfFile) throw new Error('Không tìm thấy file OPF');
  const opf = xml(await opfFile.async('string'));

  // manifest
  const man = {};
  tags(opf,'item').forEach(i => man[i.getAttribute('id')] = {
    href: resolve(opfPath, i.getAttribute('href')||''), type: i.getAttribute('media-type')||'', props: i.getAttribute('properties')||'' });
  // spine
  const spineEl = tags(opf,'spine')[0];
  const spine = tags(opf,'itemref').map(r=>man[r.getAttribute('idref')])
    .filter(m=>m && /html|xml/.test(m.type) && !/\bnav\b/.test(m.props));
  if(!spine.length) throw new Error('EPUB không có chương nào');

  // TOC: nav.xhtml (EPUB3) hoặc toc.ncx (EPUB2) → map href → tên chương & danh sách tocItems (hỗ trợ phân đoạn anchor #id)
  const titles = {};
  const tocItems = [];
  try{
    const nav = Object.values(man).find(m=>/\bnav\b/.test(m.props));
    const ncxId = spineEl?.getAttribute('toc');
    const ncx = (ncxId&&man[ncxId]) || Object.values(man).find(m=>/ncx/.test(m.type));
    if(nav && zget(zip,nav.href)){
      const d = xml(await zget(zip,nav.href).async('string'),'text/html');
      const n = d.querySelector('nav[epub\\:type="toc"], nav') ;
      n?.querySelectorAll('a[href]').forEach(a=>{
        const rawHref = a.getAttribute('href') || '';
        const [relPath, anchor] = rawHref.split('#');
        const k = resolve(nav.href, relPath);
        const raw = a.textContent.trim().replace(/\s+/g,' ');
        const t = typeof cleanChapterTitle === 'function' ? cleanChapterTitle(raw) : raw;
        if(t && k){
          if(!(k in titles)) titles[k] = t;
          tocItems.push({ href: k, anchor: anchor || '', title: t });
        }
      });
    }
    if(!tocItems.length && ncx && zget(zip,ncx.href)){
      const d = xml(await zget(zip,ncx.href).async('string'));
      tags(d,'navPoint').forEach(p=>{
        const c = tags(p,'content')[0], t = tags(p,'text')[0];
        if(c&&t){
          const rawSrc = c.getAttribute('src') || '';
          const [relPath, anchor] = rawSrc.split('#');
          const k = resolve(ncx.href, relPath);
          const raw = t.textContent.trim().replace(/\s+/g,' ');
          const title = typeof cleanChapterTitle === 'function' ? cleanChapterTitle(raw) : raw;
          if(title && k){
            if(!(k in titles)) titles[k] = title;
            tocItems.push({ href: k, anchor: anchor || '', title });
          }
        }
      });
    }
  }catch(e){ console.warn('TOC lỗi, dùng tên mặc định',e); }
  // Kiểm tra trang đầu tiên có phải trang bìa cover không (để lấy ảnh bìa)
  const guideCoverHref = (() => {
    const ref = tags(opf, 'reference').find(r => (r.getAttribute('type')||'').toLowerCase() === 'cover');
    return ref?.getAttribute('href') ? resolve(opfPath, ref.getAttribute('href')) : '';
  })();
  const guideTocHref = (() => {
    const ref = tags(opf, 'reference').find(r => (r.getAttribute('type')||'').toLowerCase() === 'toc');
    return ref?.getAttribute('href') ? resolve(opfPath, ref.getAttribute('href')) : '';
  })();
  async function extractFirstImg(htmlHref){
    const f = zget(zip, htmlHref);
    if(!f) return null;
    try{
      const d = new DOMParser().parseFromString(await f.async('string'), 'text/html');
      const img = d.querySelector('img, image');
      const src = img?.getAttribute('src') || img?.getAttribute('xlink:href') || img?.getAttribute('href');
      if(!src) return null;
      const imgFile = zget(zip, resolve(htmlHref, src));
      return imgFile ? await imgFile.async('blob') : null;
    }catch(e){ return null; }
  }

  // Lọc bỏ trang bìa và trang mục lục HTML / thông tin xuất bản ở đầu sách nếu có
  const hasTocTitles = Object.keys(titles).length > 0;
  const isExcludedHeadPage = (item, isFirst) => {
    if(!item || !item.href) return false;
    const h = item.href.toLowerCase();
    const t = (titles[item.href] || '').trim().toLowerCase();
    if(item.href === guideCoverHref || item.href === guideTocHref) return true;
    if(/(^|\/)(cover|coverpage|titlepage|front[-_]?cover|bia)\.(x?html?|xml)$/i.test(h)) return true;
    if(/(^|\/)(table[-_]?of[-_]?contents|contents|toc|muc[-_]?luc)\.(x?html?|xml)$/i.test(h)) return true;
    if(/(^|\/)(dtv[-_]?ebook|gioi[-_]?thieu|thong[-_]?tin|intro|about|preface|foreword|publisher)/i.test(h)) return true;
    if(/^(cover|bìa|trang bìa|ảnh bìa|title page|thông tin|information|table of contents|mục lục|giới thiệu)$/i.test(t)) return true;
    if(hasTocTitles && !titles[item.href]) return true;
    if(isFirst){
      const f = zget(zip, item.href);
      if(f){
        try{
          const d = new DOMParser().parseFromString(f.asText ? f.asText() : '', 'text/html');
          const hasImg = !!d.querySelector('img, image');
          const txt = (d.body?.textContent || '').replace(/\s+/g, ' ').trim();
          if(hasImg && txt.length <= 40) return true;
        }catch(e){}
      }
    }
    return false;
  };

  let startIdx = 0;
  while(startIdx < Math.min(8, spine.length - 1) && isExcludedHeadPage(spine[startIdx], startIdx === 0)){
    startIdx++;
  }
  const readingSpine = spine.slice(startIdx);
  const spineHrefs = new Set(readingSpine.map(m => m.href));

  // Lọc tocItems: chỉ lấy các mục thuộc readingSpine (loại trừ trang bìa/mục lục đầu sách)
  let cleanToc = tocItems.filter(item => spineHrefs.has(item.href));
  while(cleanToc.length > 0 && /^(cover|bìa|trang bìa|ảnh bìa|title page|thông tin|information|table of contents|mục lục|giới thiệu)$/i.test(cleanToc[0].title.trim())){
    cleanToc.shift();
  }

  // Khử trùng lặp mục cha (VD: Quyển 1, Tập 1...) trỏ cùng href#anchor với chương đầu tiên
  if(cleanToc.length){
    const dedupedToc = [];
    const seenKeys = new Map();
    for(const item of cleanToc){
      const key = item.href + '#' + (item.anchor || '');
      if(seenKeys.has(key)){
        dedupedToc[seenKeys.get(key)] = item;
      } else {
        seenKeys.set(key, dedupedToc.length);
        dedupedToc.push(item);
      }
    }
    cleanToc = dedupedToc;
  }

  // Ưu tiên cleanToc nếu có phân đoạn anchor (#id) hoặc số chương chi tiết hơn readingSpine
  const hasAnchors = cleanToc.some(it => it.anchor);
  let chapterList = [];
  if(cleanToc.length && (hasAnchors || cleanToc.length >= readingSpine.length)){
    chapterList = cleanToc;
  } else {
    chapterList = readingSpine.map((m,i)=>({
      href: m.href,
      anchor: '',
      title: (typeof cleanChapterTitle === 'function' ? cleanChapterTitle(titles[m.href]) : titles[m.href]) || ('Chương ' + (i + 1))
    }));
  }

  // tiêu đề + ảnh bìa (hỗ trợ cả meta cover, cover-image, guide, trang bìa đầu tiên và tên file chứa cover)
  const title = tags(opf,'title')[0]?.textContent.trim() || '';
  let cover=null;
  const cm = tags(opf,'meta').find(m=>m.getAttribute('name')==='cover');
  const cmVal = cm?.getAttribute('content') || '';
  const cItem = (cmVal && (man[cmVal] || Object.values(man).find(m => m.href.endsWith('/'+cmVal) || m.href === cmVal)))
    || Object.values(man).find(m=>/\bcover-image\b/.test(m.props));
  if(cItem && /image/.test(cItem.type)){
    try{ cover = await zget(zip,cItem.href).async('blob'); }catch(e){}
  } else if(cItem && /html|xml/.test(cItem.type)){
    cover = await extractFirstImg(cItem.href);
  }
  if(!cover && guideCoverHref) cover = await extractFirstImg(guideCoverHref);
  if(!cover && startIdx > 0) cover = await extractFirstImg(spine[0].href);
  if(!cover){
    const fallbackImg = Object.values(man).find(m => /image/.test(m.type) && /cover/i.test(m.href));
    if(fallbackImg){ try{ cover = await zget(zip, fallbackImg.href).async('blob'); }catch(e){} }
  }
  return {chapters:chapterList,title,cover};
}

/* ============ Web Worker Runner for EPUB ============ */
let epubWorker = null;
let reqCounter = 0;
const workerCallbacks = new Map();

function initEpubWorker(){
  if(epubWorker || typeof Worker === 'undefined') return epubWorker;
  try{
    epubWorker = new Worker('js/epub.worker.js');
    epubWorker.onmessage = (e) => {
      const { reqId, success, result, error } = e.data;
      const cb = workerCallbacks.get(reqId);
      if(cb){
        workerCallbacks.delete(reqId);
        if(success) cb.res(result);
        else cb.rej(new Error(error));
      }
    };
    epubWorker.onerror = () => { epubWorker = null; };
  }catch(e){
    epubWorker = null;
  }
  return epubWorker;
}

// shortcut: ưu tiên Web Worker xử lý ngầm, nếu lỗi tự fallback về main thread
async function parseEpubFast(blob, zipInstance){
  const w = initEpubWorker();
  const workerInput = blob instanceof Blob ? blob : (blob instanceof ArrayBuffer ? new Blob([blob], { type: 'application/epub+zip' }) : null);
  if(w && workerInput){
    try{
      const reqId = ++reqCounter;
      const resPromise = new Promise((res, rej) => {
        workerCallbacks.set(reqId, { res, rej });
        setTimeout(() => {
          if(workerCallbacks.has(reqId)){
            workerCallbacks.delete(reqId);
            rej(new Error('Worker timeout'));
          }
        }, 8000);
      });
      w.postMessage({ reqId, blob: workerInput });
      const data = await resPromise;
      let cover = null;
      if(data.coverBuffer){
        cover = new Blob([data.coverBuffer], { type: 'image/jpeg' });
      }
      return { chapters: data.chapters, title: data.title, cover };
    }catch(e){}
  }
  await loadJSZip();
  const zip = zipInstance || await JSZip.loadAsync(blob);
  return parseEpub(zip);
}


