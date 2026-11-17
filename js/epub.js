/* ============ IndexedDB: 'books' (meta + tiến độ), 'files' (blob EPUB) ============ */
const DB = new Promise((res,rej)=>{
  const r = indexedDB.open('thuvienxt',1);
  r.onupgradeneeded = () => { r.result.createObjectStore('books',{keyPath:'id'}); r.result.createObjectStore('files'); };
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
async function idb(store, mode, fn){
  const db = await DB;
  return new Promise((res,rej)=>{
    const tx = db.transaction(store, mode), rq = fn(tx.objectStore(store));
    tx.oncomplete = () => res(rq?.result); tx.onerror = tx.onabort = () => rej(tx.error);
  });
}
const dbAll = () => idb('books','readonly',s=>s.getAll());
const idbPutMetaLocal = m => idb('books','readwrite',s=>s.put(m));
const idbPutFileLocal = (id,b) => idb('files','readwrite',s=>s.put(b,id));
const dbPutMeta = m => {
  if(m) m.updatedAt = Date.now();
  const p = idbPutMetaLocal(m);
  if(typeof cloudSaveMeta === 'function') p.then(()=>cloudSaveMeta(m)).catch(()=>{});
  return p;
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

  // TOC: nav.xhtml (EPUB3) hoặc toc.ncx (EPUB2) → map href → tên chương
  const titles = {};
  try{
    const nav = Object.values(man).find(m=>/\bnav\b/.test(m.props));
    const ncxId = spineEl?.getAttribute('toc');
    const ncx = (ncxId&&man[ncxId]) || Object.values(man).find(m=>/ncx/.test(m.type));
    if(nav && zget(zip,nav.href)){
      const d = xml(await zget(zip,nav.href).async('string'),'text/html');
      const n = d.querySelector('nav[epub\\:type="toc"], nav') ;
      n?.querySelectorAll('a[href]').forEach(a=>{ const k=resolve(nav.href,a.getAttribute('href')); if(!(k in titles)) titles[k]=a.textContent.trim().replace(/\s+/g,' '); });
    }
    if(!Object.keys(titles).length && ncx && zget(zip,ncx.href)){
      const d = xml(await zget(zip,ncx.href).async('string'));
      tags(d,'navPoint').forEach(p=>{
        const c = tags(p,'content')[0], t = tags(p,'text')[0];
        if(c&&t){ const k=resolve(ncx.href,c.getAttribute('src')||''); if(!(k in titles)) titles[k]=t.textContent.trim().replace(/\s+/g,' '); }
      });
    }
  }catch(e){ console.warn('TOC lỗi, dùng tên mặc định',e); }
  const chapters = spine.map((m,i)=>({href:m.href, title:titles[m.href]||('Chương '+(i+1))}));

  // tiêu đề + ảnh bìa
  const title = tags(opf,'title')[0]?.textContent.trim() || '';
  let cover=null;
  const cm = tags(opf,'meta').find(m=>m.getAttribute('name')==='cover');
  const cItem = (cm && man[cm.getAttribute('content')]) || Object.values(man).find(m=>/cover-image/.test(m.props));
  if(cItem && /image/.test(cItem.type)){ try{ cover = await zget(zip,cItem.href).async('blob'); }catch(e){} }
  return {chapters,title,cover};
}

