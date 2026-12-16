/* ============ ĐỌC TRUYỆN ============ */
let R=null;            // {meta, zip, chapters, idx}
let imgUrls=[];
const chapterCache = new Map();
let wakeLock = null;

async function reqWakeLock(){
  if('wakeLock' in navigator && !wakeLock && !document.hidden){
    try{
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; }, { once: true });
    }catch(e){}
  }
}
function relWakeLock(){
  if(wakeLock){ wakeLock.release().catch(()=>{}); wakeLock = null; }
}
const FONTS=[
  {v:"-apple-system,BlinkMacSystemFont,'Inter','Segoe UI',Roboto,'Noto Sans',sans-serif",t:'Hệ thống'},
  {v:"'Lora',Georgia,serif",t:'Lora'},
  {v:"'Literata',Georgia,serif",t:'Literata'},
  {v:"'Be Vietnam Pro',sans-serif",t:'Be Vietnam Pro'},
  {v:"'Times New Roman',Times,serif",t:'Times New Roman'}
];
const VOICES=[
  {v:'',t:'Mặc định'},
  {v:'edge:vi-VN-NamMinhNeural',t:'Nam Minh',ai:true},
  {v:'edge:vi-VN-HoaiMyNeural',t:'Hoài My',ai:true},
  {v:'offline:quanghuy',t:'Quang Huy (Offline)',offlineId:'quanghuy',sizeLabel:'77 MB'}
];
let S = { fs: 17, lh: 1.6, ff: '', voice: 'edge:vi-VN-NamMinhNeural' };
try {
  const savedSet = JSON.parse(localStorage.getItem('xt-set') || '{}');
  if (savedSet && typeof savedSet === 'object') Object.assign(S, savedSet);
} catch (e) {}
if(S.voice === undefined || !VOICES.some(v=>v.v===S.voice)) S.voice = 'edge:vi-VN-NamMinhNeural';
if(S.ff && !FONTS.some(f=>f.v===S.ff)) S.ff='';
function applySet({ fromSync = false } = {}){
  const d=document.documentElement.style;
  d.setProperty('--fs',S.fs+'px'); d.setProperty('--lh',S.lh);
  d.setProperty('--indent','1cm');
  if(S.ff) d.setProperty('--ff',S.ff); else d.removeProperty('--ff');
  $('vfs').textContent=S.fs; $('vlh').textContent=S.lh.toFixed(1);
  if($('ffText')) $('ffText').textContent=(FONTS.find(f=>f.v===S.ff)||FONTS[0]).t;
  if($('voiceText')) $('voiceText').textContent=(VOICES.find(v=>v.v===S.voice)||VOICES[0]).t;
  try { localStorage.setItem('xt-set',JSON.stringify(S)); } catch (e) {}
  if(!fromSync && typeof cloudSaveSettings === 'function') cloudSaveSettings();
}
applySet({ fromSync: true });

function trimParaLeadingSpaces(body){
  for(const el of body.querySelectorAll('p,div')){
    if(el.querySelector('p,div,h1,h2,h3,h4,h5,h6,ul,ol,table,blockquote')) continue;
    const w = (el.ownerDocument || document).createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n;
    while((n = w.nextNode())){
      if(!n.nodeValue) continue;
      if(/^[ \t\r\n\u00a0\u3000]+$/.test(n.nodeValue)){ n.nodeValue = ''; continue; }
      n.nodeValue = n.nodeValue.replace(/^[ \t\r\n\u00a0\u3000]+/, '');
      break;
    }
  }
}

let curChapterReq = 0;
let bookSessionId = 0;
let openingBookId = null;
let suppressScrollSaveUntil = 0;

const getReadScroll = () => window.scrollY || document.documentElement.scrollTop || 0;
const setReadScroll = y => { suppressScrollSaveUntil = Date.now() + 250; window.scrollTo(0, Math.max(0, y || 0)); };
const getReadScrollMax = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

async function openBook(id, speak){
  if(openingBookId === id) return;
  const meta=books.find(b=>b.id===id);
  if(!meta) return toast('Không tìm thấy thông tin sách');
  openingBookId = id;
  const myBookSession = ++bookSessionId;
  try{
    busy(true,'Đang mở sách...');
    await new Promise(r=>setTimeout(r, 20)); // Nhường nhịp vẽ spinner
  try{
    await loadJSZip();
    const rawLocal = await dbGetFile(id);
    let buf = typeof toZipBuffer === 'function' ? await toZipBuffer(rawLocal) : rawLocal;
    if(buf && !(rawLocal instanceof ArrayBuffer) && typeof idbPutFileLocal === 'function'){
      idbPutFileLocal(id, buf).catch(()=>{});
    }
    if(!buf && typeof cloudGetFile === 'function'){
      busy(true,'Đang tải sách từ Cloud...');
      const res = await cloudGetFile(id);
      if(res?.data){
        buf = typeof toZipBuffer === 'function' ? await toZipBuffer(res.data) : res.data;
        if(buf){
          await idbPutFileLocal(id, buf);
          if(typeof downloadedIds !== 'undefined') downloadedIds.add(id);
        }
      } else if(res?.status === 'offline' || res?.status === 'network_error'){
        busy(false);
        return toast('Mất kết nối mạng, chưa thể tải sách từ Cloud. Vui lòng thử lại sau.', 3500);
      } else if(res?.status === 'not_found'){
        busy(false);
        return toast('File truyện đang được đồng bộ từ thiết bị gốc lên Cloud, vui lòng thử lại sau ít giây.', 3500);
      }
    }
    if(!buf){
      busy(false);
      return toast('Không tìm thấy dữ liệu sách trên máy.', 3000);
    }
    // Dọn dẹp RAM của cuốn sách trước đó
    imgUrls.forEach(URL.revokeObjectURL); imgUrls=[];
    for(const c of chapterCache.values()) c.imgUrls?.forEach(URL.revokeObjectURL);
    chapterCache.clear();

    let zip;
    try{
      zip = await JSZip.loadAsync(buf);
    }catch(zipErr){
      if(typeof cloudGetFile === 'function' && navigator.onLine){
        const res = await cloudGetFile(id);
        const fresh = res?.data && (typeof toZipBuffer === 'function' ? await toZipBuffer(res.data) : res.data);
        if(fresh){
          await idbPutFileLocal(id, fresh);
          zip = await JSZip.loadAsync(fresh);
        } else throw zipErr;
      } else throw zipErr;
    }
    let chapters = null;
    if(typeof dbGetToc === 'function'){
      chapters = await dbGetToc(id);
    }
    const hasDirtyPrefix = chapters && chapters.some(c => /^(?:\[?\d+\]?[\s.:\-_]+)(?=(?:Chương|Hồi|Quyển|Tiết|Tập|Chapter|Chap|Phần)\b)/iu.test(c.title));
    const hasDupHref = (() => {
      if(!chapters) return false;
      const seen = new Set();
      for(const c of chapters){
        const k = c.href + '#' + (c.anchor || '');
        if(seen.has(k)) return true;
        seen.add(k);
      }
      return false;
    })();
    if(!chapters || !chapters.length || hasDirtyPrefix || hasDupHref){
      const info = await parseEpub(zip);
      const oldCur = chapters && chapters[meta.chapter || 0];
      chapters = info.chapters;
      if(typeof idbPutTocLocal === 'function') await idbPutTocLocal(id, chapters);
      if(oldCur){
        const newIdx = chapters.findIndex(c => c.href === oldCur.href && (c.anchor || '') === (oldCur.anchor || ''));
        if(newIdx >= 0) meta.chapter = newIdx;
      }
      if(meta.total !== chapters.length){
        meta.total = chapters.length;
        if(meta.chapter >= meta.total) meta.chapter = Math.max(0, meta.total - 1);
        await idbPutMetaLocal(meta).catch(()=>{});
      }
      if(info.cover && !meta.cover){
        const storable = typeof toStorableCover === 'function' ? await toStorableCover(info.cover) : info.cover;
        meta.cover = storable || info.cover;
        coverRefs[id] = meta.cover;
        if(typeof idbPutCoverLocal === 'function') await idbPutCoverLocal(id, meta.cover);
      }
    }
    R = { meta, zip, chapters, idx: Math.min(meta.chapter || 0, chapters.length - 1) };
  }catch(e){ busy(false); return toast('Không mở được sách: '+e.message, 4000); }
  busy(false);
  reqWakeLock();
  document.body.classList.add('reading');
  $('reader').classList.remove('immersive');
  $('lib').classList.add('hidden'); $('reader').classList.remove('hidden');
  $('rtitle').textContent=meta.name;
  meta.opened=Date.now();
  try{ sessionStorage.setItem('ebh_open_book', id); }catch(e){}
  try{
    if(history.state?.ebhReader !== id) history.pushState({ ebhReader: id }, '');
  }catch(e){}
    await showChapter(R.idx, meta.scroll||0);
    if(speak) startTTS();
  }finally{
    if(openingBookId === id) openingBookId = null;
  }
}

// Hàm dùng chung để parse/làm sạch DOM chương (tránh lặp code giữa precacheChapter & showChapter)
function prepareChapterBody(raw, ch, nextCh, updateAnchorTitle = false){
  const doc = new DOMParser().parseFromString(raw, 'text/html');
  const body = doc.body;
  if(ch.anchor){
    let anc = ch.anchor;
    try{ anc = decodeURIComponent(anc); }catch(e){}
    const escAnc = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(anc) : anc.replace(/["\\]/g, '\\$&');
    const startEl = doc.getElementById(anc) || doc.querySelector(`[id="${escAnc}"], [name="${escAnc}"]`);
    if(startEl){
      if(updateAnchorTitle && /^H[1-6]$/i.test(startEl.tagName)){
        const hText = cleanChapterTitle(startEl.textContent.trim().replace(/\s+/g, ' '));
        if(hText && hText.length >= 3 && hText.length <= 100) ch.title = hText;
      }
      let endEl = null;
      if(nextCh && nextCh.href === ch.href && nextCh.anchor){
        let nAnc = nextCh.anchor;
        try{ nAnc = decodeURIComponent(nAnc); }catch(e){}
        const escNAnc = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(nAnc) : nAnc.replace(/["\\]/g, '\\$&');
        endEl = doc.getElementById(nAnc) || doc.querySelector(`[id="${escNAnc}"], [name="${escNAnc}"]`);
      }
      try{
        const range = doc.createRange();
        range.setStartBefore(startEl);
        if(endEl) range.setEndBefore(endEl);
        else range.setEndAfter(body.lastChild || body);
        const frag = range.cloneContents();
        body.innerHTML = '';
        body.appendChild(frag);
      }catch(err){}
    }
  }
  body.querySelectorAll('script,style,link,meta,iframe,object,embed,form,title,noscript,template,math,noembed,noframes,xmp,base,audio,video,source,input,button,select,textarea').forEach(n => n.remove());
  for(const s of body.querySelectorAll('svg')){
    const im = s.querySelector('image'); const h = im && (im.getAttribute('href') || im.getAttribute('xlink:href'));
    if(h){ const n = doc.createElement('img'); n.setAttribute('src', h); s.replaceWith(n); } else s.remove();
  }
  for(const el of body.querySelectorAll('*')){
    const tag = el.tagName;
    for(const a of [...el.attributes]){
      if(a.name === 'src' && tag === 'IMG') continue;
      if((a.name === 'colspan' || a.name === 'rowspan') && (tag === 'TD' || tag === 'TH') && /^\d+$/.test(a.value.trim())) continue;
      el.removeAttribute(a.name);
    }
  }
  const norm = s => (s || '').toLowerCase().replace(/[\s\-_:.,!?'"“”‘’]+/g, '').trim();
  const cleanTitle = cleanChapterTitle(ch.title) || ch.title;
  const chNorm = norm(cleanTitle);
  const origNorm = norm(ch.title);
  if(chNorm || origNorm){
    const headNodes = [...body.querySelectorAll('h1,h2,h3,h4,h5,h6,p')].slice(0, 5);
    for(const el of headNodes){
      if(el.querySelectorAll('p,div,table').length > 0) continue;
      const rawTxt = el.textContent.trim();
      const rawClean = cleanChapterTitle(rawTxt);
      const txtNorm = norm(rawClean || rawTxt);
      if(txtNorm && (txtNorm === origNorm || txtNorm === chNorm)){
        el.remove();
        continue;
      }
      if(rawTxt.length <= 120 && txtNorm && txtNorm.length >= 4 && (chNorm.length >= 8 ? (chNorm.startsWith(txtNorm) || txtNorm.startsWith(chNorm) || chNorm.endsWith(txtNorm)) : (txtNorm === chNorm || txtNorm === origNorm))){
        el.remove();
        continue;
      }
      if(cleanTitle && rawTxt.startsWith(cleanTitle)){
        const remain = rawTxt.slice(cleanTitle.length).trim();
        if(remain.length > 20){
          if(/^H[1-6]$/i.test(el.tagName)){
            const p = doc.createElement('p');
            p.textContent = remain;
            el.replaceWith(p);
          } else {
            el.textContent = remain;
          }
          break;
        }
      }
      if(rawTxt.length > 80 && !chNorm.startsWith(txtNorm)) break;
    }
  }
  trimParaLeadingSpaces(body);
  return body;
}

// Precache chương kế tiếp để chuyển chương không độ trễ
// shortcut: cache tối đa 4 chương để tiết kiệm RAM, giải phóng ngay khi vượt quá
async function precacheChapter(idx, session = bookSessionId){
  if(!R || session !== bookSessionId || idx < 0 || idx >= R.chapters.length || chapterCache.has(idx)) return;
  const chImgUrls = [];
  try{
    const ch = R.chapters[idx];
    const f = zget(R.zip, ch.href);
    if(!f) return;
    const raw = await f.async('string');
    if(session !== bookSessionId || !R) return;
    const chCopy = { ...ch };
    const body = prepareChapterBody(raw, chCopy, R.chapters[idx + 1], true);
    for(const im of body.querySelectorAll('img')){
      im.setAttribute('loading', 'lazy');
      im.setAttribute('decoding', 'async');
      const e = zget(R.zip, resolve(ch.href, im.getAttribute('src') || ''));
      if(e){
        const u = URL.createObjectURL(await e.async('blob'));
        if(session !== bookSessionId || !R){
          URL.revokeObjectURL(u);
          chImgUrls.forEach(URL.revokeObjectURL);
          return;
        }
        chImgUrls.push(u);
        im.src = u;
      } else im.remove();
    }
    if(session !== bookSessionId || !R){
      chImgUrls.forEach(URL.revokeObjectURL);
      return;
    }
    if(chapterCache.size >= 4){
      const oldestKey = chapterCache.keys().next().value;
      const oldVal = chapterCache.get(oldestKey);
      oldVal?.imgUrls?.forEach(URL.revokeObjectURL);
      chapterCache.delete(oldestKey);
    }
    if(R.chapters[idx] === ch && chCopy.title && chCopy.title !== ch.title){
      ch.title = chCopy.title;
    }
    chapterCache.set(idx, { html: body.innerHTML, imgUrls: chImgUrls });
  }catch(e){
    chImgUrls.forEach(URL.revokeObjectURL);
  }
}

// Chỉ parse + render 1 chương khi cần (ưu tiên lấy từ cache, hiển thị chữ trước, chống race condition)
async function showChapter(i, scroll=0, skipSaveProgress=false, { keepTTS = false } = {}){
  if(!keepTTS) stopTTS();
  saveLater.cancel?.();
  const reqId = ++curChapterReq;
  const myBookSession = bookSessionId;
  i=Math.max(0,Math.min(R.chapters.length-1,i)); R.idx=i;
  const ch=R.chapters[i], box=$('content');

  // Chuẩn bị nội dung trước ngoài DOM, không xóa màn hình để tránh nháy trắng
  let newHtml = '';
  let pendingImgEntries = [];
  let newImgUrls = [];

  if(chapterCache.has(i)){
    const cached = chapterCache.get(i);
    newHtml = cached.html;
    newImgUrls = [...(cached.imgUrls || [])];
    chapterCache.delete(i);
  } else {
    try{
      const f=zget(R.zip,ch.href); if(!f) throw new Error('thiếu file '+ch.href);
      const raw=await f.async('string');
      if(reqId !== curChapterReq) return; // Đã có thao tác chuyển chương mới hơn

      const body = prepareChapterBody(raw, ch, R.chapters[i + 1], true);

      // Đánh dấu ảnh để nạp bất đồng bộ ngầm, ưu tiên đưa chữ lên trước!
      let imgIdx = 0;
      for(const im of body.querySelectorAll('img')){
        im.setAttribute('loading','lazy');
        im.setAttribute('decoding','async');
        const src = im.getAttribute('src') || '';
        const e = zget(R.zip, resolve(ch.href, src));
        if(e){
          const pId = 'im_p_' + (++imgIdx);
          im.setAttribute('data-pid', pId);
          im.removeAttribute('src');
          pendingImgEntries.push({ pId, entry: e });
        } else im.remove();
      }
      newHtml = body.innerHTML;
      if(!body.textContent.trim() && !body.querySelector('img')) newHtml = '<p style="color:var(--muted)">(Chương trống)</p>';
    }catch(e){
      if(reqId !== curChapterReq) return;
      newHtml = `<p style="color:#e07a7a">Không đọc được chương này: ${esc(e.message)}</p>`;
    }
  }

  if(reqId !== curChapterReq) return; // Đã bị hủy bởi lần chuyển chương kế tiếp

  // Dọn dẹp ảnh chương cũ khỏi RAM
  imgUrls.forEach(URL.revokeObjectURL);
  imgUrls = newImgUrls;

  // Cập nhật DOM trong 1 frame duy nhất
  const cleanTitle = cleanChapterTitle(ch.title) || ch.title;
  $('ctitle').textContent = cleanTitle;
  box.innerHTML = newHtml;
  box.classList.remove('ch-fade');
  void box.offsetWidth;
  box.classList.add('ch-fade');
  setReadScroll(scroll);
  updProgress();
  if(!skipSaveProgress) saveProgress(true);

  $('selText').textContent = cleanTitle;
  $('prev').disabled = i === 0;
  $('next').disabled = i === R.chapters.length - 1;
  $('pch').textContent = `Chương ${fmtNum(i + 1)} / ${fmtNum(R.chapters.length)}`;

  // Tải ảnh ngầm không chặn chữ
  if(pendingImgEntries.length){
    pendingImgEntries.forEach(async ({ pId, entry }) => {
      try{
        const blob = await entry.async('blob');
        if(reqId !== curChapterReq || !R || myBookSession !== bookSessionId) return;
        const u = URL.createObjectURL(blob);
        imgUrls.push(u);
        const targetImg = box.querySelector(`img[data-pid="${pId}"]`);
        if(targetImg) targetImg.src = u;
      }catch(err){}
    });
  }

  // Tự động precache chương trước và chương tiếp theo
  setTimeout(()=>{
    if(reqId === curChapterReq && R && myBookSession === bookSessionId && i < R.chapters.length - 1) precacheChapter(i + 1, myBookSession);
    if(reqId === curChapterReq && R && myBookSession === bookSessionId && i > 0) precacheChapter(i - 1, myBookSession);
  }, 100);
}

function updProgress(){
  const max = getReadScrollMax();
  const p = max > 0 ? Math.min(100, Math.round(getReadScroll() / max * 100)) : 0;
  $('pbar').style.width = p + '%'; $('ppct').textContent = p + '%';
}
const saveProgress = () => { if(!R) return;
  const sy = getReadScroll();
  const now = Date.now();
  R.meta.chapter = R.idx; R.meta.scroll = sy; R.meta.opened = now;
  R.meta.progressUpdatedAt = now; R.meta.updatedAt = now;
  if(typeof dbSaveProgress === 'function'){
    return dbSaveProgress(R.meta.id, R.idx, sy, now, typeof EBH_CLIENT_ID !== 'undefined' ? EBH_CLIENT_ID : '');
  }
};
const saveLater = debounce(saveProgress, 500);
window.addEventListener('scroll', () => {
  if(!R) return;
  updProgress();
  if(Date.now() < suppressScrollSaveUntil) return;
  saveLater();
}, { passive: true });
addEventListener('pagehide', () => saveProgress());
document.addEventListener('visibilitychange', () => {
  if(document.hidden) saveProgress();
  else if(R) reqWakeLock();
});

async function closeReader(fromPopState = false){
  saveLater.cancel?.();
  bookSessionId++;
  curChapterReq++;
  stopTTS(); relWakeLock();
  await saveProgress()?.catch?.(()=>{});
  if('mediaSession' in navigator){
    ['play','pause','stop','previoustrack','nexttrack'].forEach(a=>{
      try{ navigator.mediaSession.setActionHandler(a, null); }catch(e){}
    });
  }
  try{ sessionStorage.removeItem('ebh_open_book'); }catch(e){}
  $('mChList')?.classList.add('hidden');
  $('ffList')?.classList.add('hidden');
  $('voiceList')?.classList.add('hidden');
  $('menu')?.classList.add('hidden');
  imgUrls.forEach(URL.revokeObjectURL); imgUrls = [];
  for(const c of chapterCache.values()) c.imgUrls?.forEach(URL.revokeObjectURL);
  chapterCache.clear();
  if(R){ R.zip = null; R = null; }
  document.body.classList.remove('reading');
  $('reader').classList.remove('immersive');
  $('reader').classList.add('hidden'); $('lib').classList.remove('hidden'); closeDD(); $('menu').classList.add('hidden');
  setReadScroll(0);
  if(!fromPopState && history.state?.ebhReader){
    try{ history.back(); }catch(e){}
  }
  refresh();
}
$('back').onclick = () => closeReader(false);
addEventListener('popstate', () => {
  if(R) closeReader(true);
});
$('prev').onclick = () => { setReadScroll(0); showChapter(R.idx - 1); };
$('next').onclick = () => { setReadScroll(0); showChapter(R.idx + 1); };
function setMin(m, { fromSync = false } = {}){
  $('rtop')?.classList.toggle('min',m);
  const col = document.querySelector('.rtop .collapsible');
  if(col) col.inert = !!m;
  closeDD(); $('menu').classList.add('hidden');
  try{ localStorage.setItem('xt-min',m?'1':''); }catch(e){}
  if(!fromSync && typeof cloudSaveSettings === 'function') cloudSaveSettings();
}
$('foldToggle').onclick=()=>{
  const isMin = $('rtop').classList.contains('min');
  setMin(!isMin);
};
{
  const initMin = !!localStorage.getItem('xt-min');
  $('rtop')?.classList.toggle('min', initMin);
  const col = document.querySelector('.rtop .collapsible');
  if(col) col.inert = initMin;
}

// Dropdown chương tự động dãn cách đều, chống tràn và hiển thị hoàn hảo tiêu đề dài
function buildChapterItems(kw, limit = Infinity){
  if(!R || !R.chapters) return [];
  const items = [];
  const numMatch = kw.match(/^\d+$/);
  const targetNum = numMatch ? parseInt(kw, 10) : null;
  for(let i = 0; i < R.chapters.length; i++){
    const c = R.chapters[i];
    const cTitle = cleanChapterTitle(c.title) || c.title;
    const tLower = cTitle.toLowerCase();
    const chNum = i + 1;
    if(!kw){
      items.push([i, cTitle]);
    } else if(targetNum !== null){
      if(chNum === targetNum || tLower.includes(kw)){
        if(chNum === targetNum) items.unshift([i, cTitle]);
        else items.push([i, cTitle]);
      }
    } else if(tLower.includes(kw)){
      items.push([i, cTitle]);
    }
    if(items.length >= limit) break;
  }
  return items;
}

function openDD(){
  if(!R || !R.chapters) return;
  const dd = $('dd');
  const items = buildChapterItems('');

  if(!items.length){
    dd.innerHTML = '<div class="none">Không có chương phù hợp</div>';
  } else {
    dd.innerHTML = items.map(([i, t]) => {
      const isCur = i === R.idx;
      return `<div class="it${isCur ? ' cur' : ''}" data-i="${i}" tabindex="0" role="option"><span class="ck">${isCur ? ic('check') : ''}</span><span class="ch-t">${esc(t)}</span></div>`;
    }).join('');
  }

  dd.classList.remove('hidden');
  const cur = dd.querySelector('.cur');
  if(cur) dd.scrollTop = Math.max(0, cur.offsetTop - (dd.clientHeight / 2) + (cur.offsetHeight / 2));
}
function renderMenuChList(){
  const box = $('mChList');
  if(!box || !R || !R.chapters) return;
  const kw = $('cq').value.trim().toLowerCase();
  if(!kw){ box.classList.add('hidden'); box.innerHTML = ''; return; }
  const items = buildChapterItems(kw, 200);
  box.innerHTML = items.length
    ? items.map(([i, t]) => `<div class="it${i === R.idx ? ' cur' : ''}" data-i="${i}" tabindex="0" role="option"><span class="ck">${i === R.idx ? ic('check') : ''}</span><span class="ch-t">${esc(t)}</span></div>`).join('')
    : '<div class="none">Không có chương phù hợp</div>';
  box.classList.remove('hidden');
}
const closeDD=()=>$('dd').classList.add('hidden');
$('sel').onclick=e=>{
  e.stopPropagation();
  $('dd').classList.contains('hidden')?openDD():closeDD();
  $('menu').classList.add('hidden');
  $('ffList').classList.add('hidden');
  $('voiceList').classList.add('hidden');
};
$('cq').addEventListener('input',debounce(() => {
  renderMenuChList();
}, 120));
$('cPaste').onclick=async()=>{
  try{
    $('cq').value=await navigator.clipboard.readText();
    renderMenuChList();
  }catch(e){ toast('Không đọc được clipboard'); }
};
$('mChList')?.addEventListener('click', e => {
  const it = e.target.closest('.it'); if(!it) return;
  $('cq').value = '';
  $('mChList').classList.add('hidden');
  $('menu').classList.add('hidden');
  $('ffList')?.classList.add('hidden');
  $('voiceList')?.classList.add('hidden');
  showChapter(+it.dataset.i);
});
$('mChList')?.addEventListener('keydown', e => {
  if(e.key === 'Enter' || e.key === ' '){
    const it = e.target.closest('.it');
    if(it){ e.preventDefault(); it.click(); }
  }
});
$('dd').addEventListener('click',e=>{
  const it=e.target.closest('.it'); if(!it) return;
  if($('cq').value){ $('cq').value=''; }
  closeDD();
  $('menu').classList.add('hidden');
  $('ffList').classList.add('hidden');
  $('voiceList').classList.add('hidden');
  showChapter(+it.dataset.i);
});
$('dd').addEventListener('keydown', e => {
  if(e.key === 'Enter' || e.key === ' '){
    const it = e.target.closest('.it');
    if(it){ e.preventDefault(); it.click(); }
  }
});
document.addEventListener('click',e=>{
  if(!e.target.closest('#dd,#menu,#more,#ffList,#voiceList')){
    closeDD();
    $('menu').classList.add('hidden');
    $('ffList').classList.add('hidden');
    $('voiceList').classList.add('hidden');
  }
});
addEventListener('resize', () => {
  $('ffList')?.classList.add('hidden');
  $('voiceList')?.classList.add('hidden');
});
$('menu')?.addEventListener('scroll', () => {
  $('ffList')?.classList.add('hidden');
  $('voiceList')?.classList.add('hidden');
}, { passive: true });

// Menu ba chấm: cỡ chữ, giãn dòng, font, giọng đọc
function renderVoiceList(){
  const box = $('voiceList');
  if(!box) return;
  const curVal = S.voice !== undefined ? S.voice : 'edge:vi-VN-NamMinhNeural';
  let html = VOICES.map((it, i) => {
    const cur = it.v === curVal;
    let badge = '';
    if(it.offlineId && window.OfflineTTS){
      if(OfflineTTS.isDownloading(it.offlineId)){
        badge = `<span class="v-badge loading" data-dl="${it.offlineId}">Đang tải...</span>`;
      } else if(OfflineTTS.hasModel(it.offlineId)){
        badge = `<span class="v-badge ok">Offline ✓</span><button type="button" class="v-del" data-del="${it.offlineId}" title="Xoá model khỏi máy">Xoá</button>`;
      } else {
        badge = `<span class="v-badge">Tải (${it.sizeLabel})</span>`;
      }
    }
    return `<div class="it${cur ? ' cur' : ''}" data-i="${i}"><span class="ck">${cur ? ic('check') : ''}</span><span class="v-name">${esc(it.t)}</span>${badge}</div>`;
  }).join('');
  box.innerHTML = html;
}

function toggleSubList(kind){
  const box = $(kind === 'ff' ? 'ffList' : 'voiceList');
  const other = $(kind === 'ff' ? 'voiceList' : 'ffList');
  other.classList.add('hidden');
  if(!box.classList.contains('hidden')){
    box.classList.add('hidden');
    return;
  }
  if(kind === 'voice'){
    loadVoices();
    renderVoiceList();
  } else {
    const curVal = S.ff || FONTS[0].v;
    box.innerHTML = FONTS.map((it, i) => {
      const cur = it.v === curVal;
      return `<div class="it${cur ? ' cur' : ''}" data-i="${i}"><span class="ck">${cur ? ic('check') : ''}</span><span>${esc(it.t)}</span></div>`;
    }).join('');
  }
  box.classList.remove('hidden');
  const btn = $(kind === 'ff' ? 'ffBtn' : 'voiceBtn');
  if(btn){
    const r = btn.getBoundingClientRect();
    const bw = box.offsetWidth || 220;
    const bh = box.offsetHeight || 220;
    const left = Math.max(12, Math.min(r.right - bw, window.innerWidth - bw - 12));
    const top = (r.bottom + 8 + bh > window.innerHeight - 12) ? Math.max(12, r.top - bh - 8) : r.bottom + 8;
    box.style.left = left + 'px';
    box.style.top = top + 'px';
  }
  const curEl = box.querySelector('.cur');
  if(curEl) box.scrollTop = curEl.offsetTop - box.clientHeight / 3;
}

$('more').onclick=e=>{
  e.stopPropagation();
  closeDD();
  $('ffList').classList.add('hidden');
  $('voiceList').classList.add('hidden');
  $('menu').classList.toggle('hidden');
  if(!$('menu').classList.contains('hidden')) renderMenuChList();
  else { $('cq').value = ''; $('mChList')?.classList.add('hidden'); }
};
$('menu').addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b || !b.dataset.k) return;
  const d=+b.dataset.d;
  if(b.dataset.k==='fs') S.fs=Math.max(14,Math.min(34,S.fs+d));
  else S.lh=Math.max(1.3,Math.min(2.6,Math.round((S.lh+d*0.1)*10)/10));
  applySet();
});
$('ffBtn').onclick=e=>{ e.stopPropagation(); toggleSubList('ff'); };
$('voiceBtn').onclick=e=>{ e.stopPropagation(); toggleSubList('voice'); };

$('ffList').addEventListener('click',e=>{
  const it=e.target.closest('.it'); if(!it) return;
  const picked=FONTS[+it.dataset.i]; if(!picked) return;
  S.ff=picked.v; applySet();
  $('ffList').classList.add('hidden');
  toast('Đã chọn font: ' + picked.t, 1200);
});

$('voiceList').addEventListener('click',async e=>{
  const delBtn = e.target.closest('.v-del');
  if(delBtn && window.OfflineTTS){
    e.stopPropagation();
    const id = delBtn.dataset.del;
    await OfflineTTS.removeModel(id);
    if(S.voice === 'offline:' + id){
      S.voice = 'edge:vi-VN-NamMinhNeural';
      applySet();
      if(speaking) stopTTS();
    }
    renderVoiceList();
    toast('Đã xoá model giọng offline', 1500);
    return;
  }
  const it=e.target.closest('.it'); if(!it) return;
  const picked=VOICES[+it.dataset.i]; if(!picked) return;

  if(picked.offlineId && window.OfflineTTS && !OfflineTTS.hasModel(picked.offlineId)){
    if(OfflineTTS.isDownloading(picked.offlineId)) return toast('Đang tải model, vui lòng chờ...', 1500);
    try{
      toast('Bắt đầu tải giọng offline về máy...', 2000);
      const dlPromise = OfflineTTS.downloadModel(picked.offlineId, (pct, msg) => {
        const badge = $('voiceList').querySelector(`[data-dl="${picked.offlineId}"]`);
        if(badge) badge.textContent = pct < 100 ? `Đang tải ${pct}%` : 'Hoàn tất';
      });
      renderVoiceList();
      await dlPromise;
      S.voice = picked.v; applySet();
      renderVoiceList();
      $('voiceList').classList.add('hidden');
      toast('Đã tải xong & chọn: ' + picked.t, 2000);
      if(speaking){ unlockAudio(); stopTTS(); startTTS(); }
    }catch(err){
      renderVoiceList();
      toast('Lỗi tải model offline: ' + err.message, 3200);
    }
    return;
  }

  S.voice=picked.v; applySet();
  if(speaking){ unlockAudio(); stopTTS(); startTTS(); }
  $('voiceList').classList.add('hidden');
  toast('Đã chọn giọng: ' + picked.t, 1200);
});

function loadVoices(){
  if($('voiceText')) $('voiceText').textContent=(VOICES.find(v=>v.v===S.voice)||VOICES[0]).t;
}
loadVoices();

// Trình phát TTS: Dùng chung 1 Audio element để iOS Safari không chặn autoplay giữa các câu
let speaking=false;
let ttsSessionId=0;
let ttsAbortCtrl=null;
let sharedAudio=null;
let currentAudioUrl=null;
const SILENT_WAV='data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

function getSharedAudio(){
  if(!sharedAudio){
    sharedAudio = new Audio();
    sharedAudio.playsInline = true;
  }
  return sharedAudio;
}

function unlockAudio(){
  try{
    const a = getSharedAudio();
    a.src = SILENT_WAV;
    const p = a.play();
    if(p && p.catch) p.catch(()=>{});
  }catch(e){}
}

function splitTTSChunks(text, maxLen){
  const rawChunks = text.match(/[^。！？.!?\n]+[。！？.!?]*/g)?.map(s=>s.trim()).filter(Boolean) || [text];
  const parts = []; let cur = '';
  for(const c of rawChunks){
    if((cur + ' ' + c).length > maxLen){
      if(cur) parts.push(cur);
      if(c.length > maxLen){
        // Cắt thêm theo dấu phẩy nếu 1 câu quá dài
        const subs = c.match(/[^,;]+[,;]?/g) || [c];
        let subCur = '';
        for(const s of subs){
          if(s.length > maxLen){
            if(subCur){ parts.push(subCur.trim()); subCur = ''; }
            for(let p = 0; p < s.length; p += maxLen) parts.push(s.slice(p, p + maxLen).trim());
            continue;
          }
          if((subCur + ' ' + s).length > maxLen){
            if(subCur) parts.push(subCur.trim());
            subCur = s;
          } else subCur = subCur ? subCur + ' ' + s : s;
        }
        cur = subCur.trim();
      } else {
        cur = c;
      }
    } else {
      cur = cur ? cur + ' ' + c : c;
    }
  }
  if(cur) parts.push(cur);
  return parts;
}

async function fetchEdgeAudioBlob(voiceName, chunkText, signal){
  let lastErr;
  for(let attempt = 0; attempt < 3; attempt++){
    if(signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    try{
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ voice: voiceName, text: chunkText }),
        signal
      });
      if(!res.ok) throw new Error('HTTP ' + res.status);
      const blob = await res.blob();
      if(!blob || blob.size < 100) throw new Error('Audio rỗng');
      return blob;
    }catch(err){
      if(err.name === 'AbortError') throw err;
      lastErr = err;
      await new Promise(r => setTimeout(r, 400 * (attempt + 1)));
    }
  }
  throw lastErr;
}

function stopTTS(){
  speaking=false;
  ttsSessionId++;
  if(ttsAbortCtrl){ try{ ttsAbortCtrl.abort(); }catch(e){} ttsAbortCtrl=null; }
  if(sharedAudio){
    sharedAudio.onended = null;
    sharedAudio.onerror = null;
    try{ sharedAudio.pause(); sharedAudio.removeAttribute('src'); sharedAudio.load(); }catch(e){}
  }
  if(currentAudioUrl){ URL.revokeObjectURL(currentAudioUrl); currentAudioUrl=null; }
  try{ speechSynthesis.cancel(); }catch(e){}
  $('tts')?.classList.remove('on');
}

async function startTTS(){
  const text=$('content').innerText.trim();
  if(!text){
    stopTTS();
    return toast('Không có nội dung văn bản để đọc');
  }

  stopTTS();
  speaking=true;
  const mySession = ++ttsSessionId;
  $('tts')?.classList.add('on');

  let pickedVoiceKey = S.voice !== undefined ? S.voice : 'edge:vi-VN-NamMinhNeural';

  if(window.OfflineTTS?.ready) await OfflineTTS.ready;
  if(!R || !speaking || mySession !== ttsSessionId) return;

  // Nếu chọn Edge Online nhưng trình duyệt đang offline hoàn toàn, kiểm tra model offline đã tải
  if(pickedVoiceKey.startsWith('edge:') && !navigator.onLine && window.OfflineTTS){
    const dl = OfflineTTS.getDownloadedIds().filter(id => OfflineTTS.MODELS[id]);
    if(dl.length){
      pickedVoiceKey = 'offline:' + dl[0];
      toast('Đang offline — tạm dùng giọng ' + OfflineTTS.MODELS[dl[0]].name, 2600);
    }
  }

  if('mediaSession' in navigator){
    try{
      navigator.mediaSession.metadata = new MediaMetadata({
        title: R?.chapters?.[R.idx]?.title || 'Đang đọc',
        artist: R?.meta?.name || 'Ebook-ByHeu'
      });
      navigator.mediaSession.setActionHandler('play', () => { if(R && !speaking) startTTS(); });
      navigator.mediaSession.setActionHandler('pause', () => stopTTS());
      navigator.mediaSession.setActionHandler('stop', () => stopTTS());
      navigator.mediaSession.setActionHandler('previoustrack', () => { if(R && R.idx > 0){ setReadScroll(0); showChapter(R.idx - 1); } });
      navigator.mediaSession.setActionHandler('nexttrack', () => { if(R && R.idx < R.chapters.length - 1){ setReadScroll(0); showChapter(R.idx + 1); } });
    }catch(e){}
  }

  const advanceTTSChapter = (session) => {
    if(R && R.idx < R.chapters.length - 1){
      showChapter(R.idx + 1, 0, false, { keepTTS: true }).then(() => {
        if(speaking && session === ttsSessionId){
          setReadScroll(0);
          startTTS();
        }
      });
    } else {
      stopTTS();
    }
  };

  if(pickedVoiceKey.startsWith('edge:') || pickedVoiceKey.startsWith('offline:')){
    let isEdge = pickedVoiceKey.startsWith('edge:');
    let voiceOrModel = isEdge ? pickedVoiceKey.replace('edge:', '') : pickedVoiceKey.replace('offline:', '');

    if(!isEdge){
      if(!window.OfflineTTS || !OfflineTTS.hasModel(voiceOrModel)){
        stopTTS();
        toast('Chưa tải giọng Offline này. Mở Tùy chọn → Giọng đọc để tải về máy.', 3200);
        return;
      }
    }

    const parts = splitTTSChunks(text, isEdge ? 220 : 160);
    ttsAbortCtrl = new AbortController();
    const signal = ttsAbortCtrl.signal;
    const prefetchMap = new Map();

    const getChunkBlob = (idx) => {
      if(prefetchMap.has(idx)) return prefetchMap.get(idx);
      const p = isEdge
        ? fetchEdgeAudioBlob(voiceOrModel, parts[idx], signal)
        : OfflineTTS.synthesize(voiceOrModel, parts[idx], signal);
      prefetchMap.set(idx, p);
      return p;
    };

    const audio = getSharedAudio();
    let k = 0;

    const playNext = async () => {
      if(!speaking || mySession !== ttsSessionId) return;
      if(k >= parts.length){
        advanceTTSChapter(mySession);
        return;
      }

      const idx = k++;
      // Prefetch trước 1 câu kế tiếp để chuyển câu mượt, không khựng
      if(k < parts.length) getChunkBlob(k).catch(()=>{});

      try{
        const blob = await getChunkBlob(idx);
        prefetchMap.delete(idx);
        if(!speaking || mySession !== ttsSessionId) return;

        if(currentAudioUrl){ URL.revokeObjectURL(currentAudioUrl); currentAudioUrl=null; }
        currentAudioUrl = URL.createObjectURL(blob);
        audio.src = currentAudioUrl;
        audio.onended = () => { playNext(); };
        audio.onerror = () => { if(speaking && mySession === ttsSessionId) playNext(); };
        await audio.play();
      }catch(err){
        if(!speaking || mySession !== ttsSessionId || err.name === 'AbortError') return;
        console.warn('TTS error:', err);
        if(isEdge && window.OfflineTTS){
          const dl = OfflineTTS.getDownloadedIds().filter(id => OfflineTTS.MODELS[id]);
          if(dl.length){
            isEdge = false;
            voiceOrModel = dl[0];
            prefetchMap.clear();
            k = idx;
            toast('Lỗi kết nối giọng Online — tạm dùng giọng ' + OfflineTTS.MODELS[dl[0]].name, 2600);
            playNext();
            return;
          }
        }
        stopTTS();
        toast(isEdge ? 'Mất mạng hoặc lỗi server giọng đọc. Bạn có thể tải giọng Offline trong mục Giọng đọc.' : ('Lỗi phát giọng Offline: ' + err.message), 3500);
      }
    };

    playNext();
  } else {
    startNativeTTS(text, advanceTTSChapter);
  }
}

function startNativeTTS(fullText, advanceTTSChapter){
  if(!('speechSynthesis' in window)){
    stopTTS();
    return toast('Trình duyệt không hỗ trợ Web Speech API');
  }
  const mySession = ttsSessionId;
  const parts = splitTTSChunks(fullText, 180);
  const lang = /[\u4e00-\u9fff]/.test(fullText) ? 'zh-CN' : 'vi-VN';
  const pickedVoice = S.voice && speechSynthesis.getVoices().find(v=>v.voiceURI===S.voice||v.name===S.voice);
  let k=0;
  const next=()=>{
    if(!speaking || mySession !== ttsSessionId) return;
    if(k>=parts.length){
      if(typeof advanceTTSChapter === 'function') advanceTTSChapter(mySession);
      else stopTTS();
      return;
    }
    const u=new SpeechSynthesisUtterance(parts[k++]);
    if(pickedVoice){ u.voice=pickedVoice; u.lang=pickedVoice.lang; } else u.lang=lang;
    u.onend=next;
    u.onerror=()=>{ if(speaking && mySession === ttsSessionId) next(); };
    speechSynthesis.speak(u);
  };
  next();
}
$('tts').onclick=()=>{ if(speaking){ stopTTS(); } else { unlockAudio(); startTTS(); } };

// Vuốt ngang / phím ←/→ để chuyển chương + chạm giữa trang để ẩn/hiện thanh công cụ đọc
let tx=0, ty=0, lastSwipeAt=0;
$('scroller').addEventListener('touchstart',e=>{ tx=e.touches[0].clientX; ty=e.touches[0].clientY; },{passive:true});
$('scroller').addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].clientX-tx, dy=e.changedTouches[0].clientY-ty;
  if(Math.abs(dx)>90 && Math.abs(dy)<45){
    lastSwipeAt=Date.now();
    dx<0?$('next').click():$('prev').click();
  }
},{passive:true});
$('scroller').addEventListener('click',e=>{
  if(!R || Date.now()-lastSwipeAt < 350) return;
  if(e.target.closest('a,button,input')) return;
  if(window.getSelection?.().toString()) return;
  if(!$('dd').classList.contains('hidden') || !$('menu').classList.contains('hidden')){
    closeDD(); $('menu').classList.add('hidden');
    return;
  }
  $('reader').classList.toggle('immersive');
});
addEventListener('keydown',e=>{
  if(!R) return;
  if(e.key==='Escape'){
    closeDD();
    $('menu')?.classList.add('hidden');
    $('ffList')?.classList.add('hidden');
    $('voiceList')?.classList.add('hidden');
    return;
  }
  if(/INPUT|SELECT/.test(e.target.tagName)) return;
  if(e.key==='ArrowRight') $('next').click(); else if(e.key==='ArrowLeft') $('prev').click();
});

refresh().then(() => {
  let savedId = null;
  try { savedId = sessionStorage.getItem('ebh_open_book'); } catch (e) {}
  if(savedId && books.some(b => b.id === savedId) && !R){
    openBook(savedId);
  }
}).catch(e=>toast('Lỗi IndexedDB: '+e.message));
