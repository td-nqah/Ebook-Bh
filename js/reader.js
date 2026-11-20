/* ============ ĐỌC TRUYỆN ============ */
let R=null;            // {meta, zip, chapters, idx}
let imgUrls=[];
const chapterCache = new Map();
let wakeLock = null;

async function reqWakeLock(){
  if('wakeLock' in navigator && !wakeLock){
    try{ wakeLock = await navigator.wakeLock.request('screen'); }catch(e){}
  }
}
function relWakeLock(){
  if(wakeLock){ wakeLock.release().catch(()=>{}); wakeLock = null; }
}
const FONTS=[
  {v:"-apple-system,BlinkMacSystemFont,'Inter','Segoe UI',Roboto,'Noto Sans',sans-serif",t:'Hệ thống'},
  {v:"'Lora',Georgia,serif",t:'Lora'},
  {v:"'Literata',Georgia,serif",t:'Literata'},
  {v:"Georgia,'Songti SC','Noto Serif',serif",t:'Serif'},
  {v:"ui-monospace,Menlo,Consolas,monospace",t:'Mono'}
];
let VOICES=[{v:'',t:'Mặc định'}];
const S = JSON.parse(localStorage.getItem('xt-set')||'{"fs":20,"lh":1.9,"ff":""}');
if(S.ff && !FONTS.some(f=>f.v===S.ff)) S.ff='';
function applySet(){
  const d=document.documentElement.style;
  d.setProperty('--fs',S.fs+'px'); d.setProperty('--lh',S.lh);
  if(S.ff) d.setProperty('--ff',S.ff);
  $('vfs').textContent=S.fs; $('vlh').textContent=S.lh.toFixed(1);
  if($('ffText')) $('ffText').textContent=(FONTS.find(f=>f.v===S.ff)||FONTS[0]).t;
  if($('voiceText')) $('voiceText').textContent=(VOICES.find(v=>v.v===S.voice)||VOICES[0]).t;
  localStorage.setItem('xt-set',JSON.stringify(S));
}
applySet();

let curChapterReq = 0;

async function openBook(id, speak){
  const meta=books.find(b=>b.id===id);
  if(!meta) return toast('Không tìm thấy thông tin sách');
  busy(true,'Đang mở sách...');
  await new Promise(r=>setTimeout(r, 20)); // Nhường nhịp vẽ spinner
  try{
    await loadJSZip();
    let blob=await dbGetFile(id);
    if(!blob && typeof cloudGetFile === 'function'){
      busy(true,'Đang tải sách từ Cloud...');
      const res = await cloudGetFile(id);
      if(res?.data){
        blob = res.data;
        await idbPutFileLocal(id, blob);
      } else if(res?.status === 'offline' || res?.status === 'network_error'){
        busy(false);
        return toast('Mất kết nối mạng, chưa thể tải sách từ Cloud. Vui lòng thử lại sau.', 3500);
      } else if(res?.status === 'not_found'){
        busy(false);
        if(confirm(`"${meta.name}" không còn tồn tại trên Cloud. Xóa khỏi tủ sách?`)){
          await dbDel(id);
          refresh();
        }
        return;
      }
    }
    if(!blob){
      busy(false);
      return toast('Không tìm thấy dữ liệu sách trên máy.', 3000);
    }
    // Dọn dẹp RAM của cuốn sách trước đó
    imgUrls.forEach(URL.revokeObjectURL); imgUrls=[];
    for(const c of chapterCache.values()) c.imgUrls?.forEach(URL.revokeObjectURL);
    chapterCache.clear();

    const zip = await JSZip.loadAsync(blob);
    let chapters = null;
    if(typeof dbGetToc === 'function'){
      chapters = await dbGetToc(id);
    }
    if(!chapters || !chapters.length){
      const info = await parseEpub(zip);
      chapters = info.chapters;
      if(typeof idbPutTocLocal === 'function') await idbPutTocLocal(id, chapters);
      if(info.cover && (!meta.cover || coverRefs[id] !== info.cover)){
        meta.cover = info.cover;
        coverRefs[id] = info.cover;
        if(typeof idbPutCoverLocal === 'function') await idbPutCoverLocal(id, info.cover);
      }
      if(meta.total !== chapters.length){
        meta.total = chapters.length;
        if(meta.chapter >= meta.total) meta.chapter = Math.max(0, meta.total - 1);
        await idbPutMetaLocal(meta).catch(()=>{});
      }
    }
    R = { meta, zip, chapters, idx: Math.min(meta.chapter || 0, chapters.length - 1) };
  }catch(e){ busy(false); return toast('Không mở được sách: '+e.message, 4000); }
  busy(false);
  reqWakeLock();
  $('lib').classList.add('hidden'); $('reader').classList.remove('hidden');
  $('rtitle').textContent=meta.name;
  if($('rtitleMini')) $('rtitleMini').textContent=meta.name;
  meta.opened=Date.now();
  await showChapter(R.idx, meta.scroll||0);
  if(speak) startTTS();
}

function cleanChapterTitle(t){
  if(!t) return '';
  t = t.trim();
  if(t.length <= 80) return t;
  const mNum = t.match(/^(.*?\b(?:Chương|Hồi|Quyển|Tiết|Chapter)\s+\d+[^0-9]*?\d+)(?=[A-ZÀ-Ỹ][a-zà-ỹ])/u);
  if(mNum && mNum[1].length <= 80) return mNum[1].trim();
  const mQuote = t.match(/^(.*?[^:.]*)(?=[:.]\s*[“"])/);
  if(mQuote && mQuote[1].length <= 80) return mQuote[1].trim();
  const mDot = t.match(/^(.*?[^.]*?\.)\s+/);
  if(mDot && mDot[1].length <= 80) return mDot[1].trim();
  return t;
}

// Precache chương kế tiếp để chuyển chương không độ trễ
// shortcut: cache tối đa 4 chương để tiết kiệm RAM, giải phóng ngay khi vượt quá
async function precacheChapter(idx){
  if(!R || idx < 0 || idx >= R.chapters.length || chapterCache.has(idx)) return;
  try{
    const ch = R.chapters[idx];
    const f = zget(R.zip, ch.href);
    if(!f) return;
    const raw = await f.async('string');
    const doc = new DOMParser().parseFromString(raw, 'text/html');
    const body = doc.body;
    body.querySelectorAll('script,style,link,meta,iframe,object,embed,form,title').forEach(n => n.remove());
    for(const s of body.querySelectorAll('svg')){
      const im = s.querySelector('image'); const h = im && (im.getAttribute('href') || im.getAttribute('xlink:href'));
      if(h){ const n = doc.createElement('img'); n.setAttribute('src', h); s.replaceWith(n); } else s.remove();
    }
    for(const el of body.querySelectorAll('*')){
      for(const a of [...el.attributes]) if(!['src', 'colspan', 'rowspan'].includes(a.name)) el.removeAttribute(a.name);
    }
    const chImgUrls = [];
    for(const im of body.querySelectorAll('img')){
      im.setAttribute('loading', 'lazy');
      im.setAttribute('decoding', 'async');
      const e = zget(R.zip, resolve(ch.href, im.getAttribute('src') || ''));
      if(e){
        const u = URL.createObjectURL(await e.async('blob'));
        chImgUrls.push(u);
        im.src = u;
      } else im.remove();
    }
    // Lọc tiêu đề trùng (chỉ xét thẻ tiêu đề hoặc p ngắn, không xóa thẻ div chứa nội dung)
    const norm = s => (s || '').toLowerCase().replace(/[\s\-_:.,!?'"“”‘’]+/g, '').trim();
    const cleanTitle = cleanChapterTitle(ch.title) || ch.title;
    const chNorm = norm(cleanTitle);
    const origNorm = norm(ch.title);
    if(chNorm || origNorm){
      const headNodes = [...body.querySelectorAll('h1,h2,h3,h4,h5,h6,p')].slice(0, 4);
      for(const el of headNodes){
        if(el.querySelectorAll('p,div,table').length > 0) continue;
        const rawTxt = el.textContent.trim();
        const txtNorm = norm(rawTxt);
        if(txtNorm && (txtNorm === origNorm || txtNorm === chNorm)){
          el.remove();
          break;
        }
        if(rawTxt.length <= 120 && txtNorm && (chNorm.startsWith(txtNorm) || txtNorm.startsWith(chNorm))){
          el.remove();
          break;
        }
        if(cleanTitle && rawTxt.startsWith(cleanTitle)){
          const remain = rawTxt.slice(cleanTitle.length).trim();
          if(remain.length > 20){ el.textContent = remain; break; }
        }
      }
    }
    if(chapterCache.size >= 4){
      const oldestKey = chapterCache.keys().next().value;
      const oldVal = chapterCache.get(oldestKey);
      oldVal?.imgUrls?.forEach(URL.revokeObjectURL);
      chapterCache.delete(oldestKey);
    }
    chapterCache.set(idx, { html: body.innerHTML, imgUrls: chImgUrls });
  }catch(e){}
}

// Chỉ parse + render 1 chương khi cần (ưu tiên lấy từ cache, hiển thị chữ trước, chống race condition)
async function showChapter(i, scroll=0){
  stopTTS();
  const reqId = ++curChapterReq;
  i=Math.max(0,Math.min(R.chapters.length-1,i)); R.idx=i;
  const ch=R.chapters[i], sc=$('scroller'), box=$('content');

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

      let doc=new DOMParser().parseFromString(raw,'text/html');
      const body=doc.body;
      body.querySelectorAll('script,style,link,meta,iframe,object,embed,form,title').forEach(n=>n.remove());

      for(const s of body.querySelectorAll('svg')){
        const im=s.querySelector('image'); const h=im&&(im.getAttribute('href')||im.getAttribute('xlink:href'));
        if(h){ const n=doc.createElement('img'); n.setAttribute('src',h); s.replaceWith(n);} else s.remove();
      }
      for(const el of body.querySelectorAll('*')){
        for(const a of [...el.attributes]) if(!['src','colspan','rowspan'].includes(a.name)) el.removeAttribute(a.name);
      }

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
          pendingImgEntries.push({ pId, entry: e });
        } else im.remove();
      }

      // Lọc bỏ tiêu đề chương bị trùng nếu đầu nội dung body đã có sẵn tiêu đề
      // TUYỆT ĐỐI không xóa thẻ div hoặc thẻ chứa nhiều đoạn văn
      const norm = s => (s||'').toLowerCase().replace(/[\s\-_:.,!?'"“”‘’]+/g,'').trim();
      const cleanTitle = cleanChapterTitle(ch.title) || ch.title;
      const chNorm = norm(cleanTitle);
      const origNorm = norm(ch.title);
      if(chNorm || origNorm){
        const headNodes = [...body.querySelectorAll('h1,h2,h3,h4,h5,h6,p')].slice(0, 4);
        for(const el of headNodes){
          if(el.querySelectorAll('p,div,table').length > 0) continue;
          const rawTxt = el.textContent.trim();
          const txtNorm = norm(rawTxt);
          if(txtNorm && (txtNorm === origNorm || txtNorm === chNorm)){
            el.remove();
            break;
          }
          if(rawTxt.length <= 120 && txtNorm && (chNorm.startsWith(txtNorm) || txtNorm.startsWith(chNorm))){
            el.remove();
            break;
          }
          if(cleanTitle && rawTxt.startsWith(cleanTitle)){
            const remain = rawTxt.slice(cleanTitle.length).trim();
            if(remain.length > 20){ el.textContent = remain; break; }
          }
        }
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
  sc.scrollTop = scroll;
  updProgress();
  saveProgress(true);

  $('selText').textContent = cleanTitle;
  $('prev').disabled = i === 0;
  $('next').disabled = i === R.chapters.length - 1;
  $('pch').textContent = `Chương ${fmtNum(i + 1)} / ${fmtNum(R.chapters.length)}`;

  // Tải ảnh ngầm không chặn chữ
  if(pendingImgEntries.length){
    pendingImgEntries.forEach(async ({ pId, entry }) => {
      try{
        const blob = await entry.async('blob');
        if(reqId !== curChapterReq) return;
        const u = URL.createObjectURL(blob);
        imgUrls.push(u);
        const targetImg = box.querySelector(`img[data-pid="${pId}"]`);
        if(targetImg) targetImg.src = u;
      }catch(err){}
    });
  }

  // Tự động precache chương trước và chương tiếp theo
  setTimeout(()=>{
    if(reqId === curChapterReq && R && i < R.chapters.length - 1) precacheChapter(i + 1);
    if(reqId === curChapterReq && R && i > 0) precacheChapter(i - 1);
  }, 100);
}

function updProgress(){
  const sc=$('scroller'), max=sc.scrollHeight-sc.clientHeight;
  const p=max>0?Math.min(100,Math.round(sc.scrollTop/max*100)):0;
  $('pbar').style.width=p+'%'; $('ppct').textContent=p+'%';
}
const saveProgress=(now)=>{ if(!R) return;
  R.meta.chapter=R.idx; R.meta.scroll=$('scroller').scrollTop; R.meta.opened=Date.now();
  if(typeof dbSaveProgress === 'function'){
    return dbSaveProgress(R.meta.id, R.idx, $('scroller').scrollTop);
  }
};
const saveLater=debounce(saveProgress,500);
$('scroller').addEventListener('scroll',()=>{ updProgress(); saveLater(); },{passive:true});
addEventListener('pagehide',()=>saveProgress());
document.addEventListener('visibilitychange',()=>{ if(document.hidden) saveProgress(); });

$('back').onclick=async()=>{
  stopTTS(); relWakeLock(); await saveProgress();
  imgUrls.forEach(URL.revokeObjectURL); imgUrls=[];
  for(const c of chapterCache.values()) c.imgUrls?.forEach(URL.revokeObjectURL);
  chapterCache.clear();
  if(R){ R.zip=null; R=null; }
  $('reader').classList.add('hidden'); $('lib').classList.remove('hidden'); closeDD(); $('menu').classList.add('hidden'); $('mdd').classList.add('hidden'); refresh();
};
$('prev').onclick=()=>{ $('scroller').scrollTop=0; showChapter(R.idx-1); };
$('next').onclick=()=>{ $('scroller').scrollTop=0; showChapter(R.idx+1); };
function setMin(m){
  $('rtop')?.classList.toggle('min',m); closeDD(); $('menu').classList.add('hidden'); $('mdd').classList.add('hidden');
  localStorage.setItem('xt-min',m?'1':'');
}
if($('fold')) $('fold').onclick=()=>setMin(true);
$('foldToggle').onclick=()=>{
  const isMin = $('rtop').classList.contains('min');
  setMin(!isMin);
};
$('rtop').classList.toggle('min',!!localStorage.getItem('xt-min'));

// Dropdown chương với Virtual Scroll (chỉ render ~20 item trong tầm nhìn)
let ddItems = [];
const DD_ITEM_H = 44;

function renderDDVirtual(){
  const dd = $('dd');
  if(!ddItems.length){
    dd.innerHTML = '<div class="none">Không có chương phù hợp</div>';
    return;
  }
  const sTop = dd.scrollTop, h = dd.clientHeight || 300;
  const total = ddItems.length;
  const start = Math.max(0, Math.floor(sTop / DD_ITEM_H) - 4);
  const end = Math.min(total, Math.ceil((sTop + h) / DD_ITEM_H) + 4);
  const topPad = start * DD_ITEM_H;
  const botPad = (total - end) * DD_ITEM_H;

  const slice = ddItems.slice(start, end);
  const html = slice.map(([i, t]) => {
    const isCur = i === R.idx;
    return `<div class="it${isCur ? ' cur' : ''}" data-i="${i}" style="height:${DD_ITEM_H}px"><span class="ck">${isCur ? ic('check') : ''}</span><span>${esc(t)}</span></div>`;
  }).join('');

  dd.innerHTML = `<div style="height:${topPad}px"></div>${html}<div style="height:${botPad}px"></div>`;
}

function openDD(){
  const kw = $('cq').value.trim().toLowerCase(), dd = $('dd');
  ddItems = [];
  const numMatch = kw.match(/^\d+$/);
  const targetNum = numMatch ? parseInt(kw, 10) : null;

  R.chapters.forEach((c, i) => {
    const cTitle = cleanChapterTitle(c.title) || c.title;
    const tLower = cTitle.toLowerCase();
    const chNum = i + 1;
    if(!kw){
      ddItems.push([i, cTitle]);
    } else if(targetNum !== null){
      if(chNum === targetNum || tLower.includes(kw)){
        if(chNum === targetNum) ddItems.unshift([i, cTitle]);
        else ddItems.push([i, cTitle]);
      }
    } else if(tLower.includes(kw)){
      ddItems.push([i, cTitle]);
    }
  });
  dd.classList.remove('hidden');
  if(!kw){
    const curIdxInList = ddItems.findIndex(([i]) => i === R.idx);
    if(curIdxInList >= 0) dd.scrollTop = Math.max(0, curIdxInList * DD_ITEM_H - (dd.clientHeight || 300) / 3);
  } else {
    dd.scrollTop = 0;
  }
  renderDDVirtual();
}
const closeDD=()=>$('dd').classList.add('hidden');
$('sel').onclick=e=>{ e.stopPropagation(); $('dd').classList.contains('hidden')?openDD():closeDD(); $('menu').classList.add('hidden'); $('mdd').classList.add('hidden'); };
$('cq').addEventListener('input',debounce(openDD,150));
$('cPaste').onclick=async()=>{ try{ $('cq').value=await navigator.clipboard.readText(); openDD(); }catch(e){ toast('Không đọc được clipboard'); } };
$('dd').addEventListener('click',e=>{
  const it=e.target.closest('.it'); if(!it) return;
  closeDD(); showChapter(+it.dataset.i);
});
$('dd').addEventListener('scroll', () => {
  if(!$('dd').classList.contains('hidden') && ddItems.length) renderDDVirtual();
}, { passive: true });
document.addEventListener('click',e=>{
  if(!e.target.closest('#dd,#menu,#more,#mdd')){ closeDD(); $('menu').classList.add('hidden'); $('mdd').classList.add('hidden'); }
});

// Menu ba chấm: cỡ chữ, giãn dòng, font, giọng đọc
let mddKind='';
function openMenuDD(kind){
  const mdd=$('mdd');
  if(!mdd.classList.contains('hidden') && mddKind===kind){
    mdd.classList.add('hidden');
    return;
  }
  mddKind=kind;
  closeDD();
  $('menu').classList.add('hidden');
  if(kind==='voice') loadVoices();
  const items=kind==='ff'?FONTS:VOICES;
  const curVal=kind==='ff'?(S.ff||FONTS[0].v):(S.voice||'');
  const title=kind==='ff'?'Chọn Font chữ':'Chọn Giọng đọc';

  let listHtml=items.map((it,i)=>{
    const cur=it.v===curVal;
    return `<div class="it${cur?' cur':''}" data-i="${i}"><span class="ck">${cur?ic('check'):''}</span><span>${esc(it.t)}</span></div>`;
  }).join('');

  if(kind==='voice' && items.length<=1){
    listHtml+=`<div class="dd-hint">Thiết bị hiện chỉ có giọng đọc mặc định. Bạn có thể cài thêm giọng tiếng Việt trong Cài đặt hệ thống của máy.</div>`;
  }

  mdd.innerHTML=`<div class="dd-head"><span>${title}</span><button type="button" id="mddClose" aria-label="Đóng">${ic('x')}</button></div>`+listHtml;
  mdd.classList.remove('hidden');

  $('mddClose').onclick=e=>{
    e.stopPropagation();
    mdd.classList.add('hidden');
  };

  const curEl=mdd.querySelector('.cur');
  if(curEl) mdd.scrollTop=curEl.offsetTop-mdd.clientHeight/3;
}
$('more').onclick=e=>{
  e.stopPropagation();
  closeDD();
  $('mdd').classList.add('hidden');
  $('menu').classList.toggle('hidden');
};
$('menu').addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b || !b.dataset.k) return;
  const d=+b.dataset.d;
  if(b.dataset.k==='fs') S.fs=Math.max(14,Math.min(34,S.fs+d));
  else S.lh=Math.max(1.3,Math.min(2.6,Math.round((S.lh+d*0.1)*10)/10));
  applySet();
});
$('ffBtn').onclick=e=>{ e.stopPropagation(); openMenuDD('ff'); };
$('voiceBtn').onclick=e=>{ e.stopPropagation(); openMenuDD('voice'); };
$('mdd').addEventListener('click',e=>{
  if(e.target.closest('#mddClose')) return;
  const it=e.target.closest('.it');
  if(!it) return;
  const picked=(mddKind==='ff'?FONTS:VOICES)[+it.dataset.i];
  if(!picked) return;
  if(mddKind==='ff'){
    S.ff=picked.v;
    applySet();
    toast('Đã chọn font: ' + picked.t, 1200);
  } else {
    S.voice=picked.v;
    applySet();
    if(speaking){ stopTTS(); startTTS(); }
    toast('Đã chọn giọng: ' + picked.t, 1200);
  }
  $('mdd').classList.add('hidden');
});
if($('trans')) $('trans').onclick=()=>toast('Tính năng dịch sẽ bổ sung sau');

// Nạp danh sách giọng đọc có sẵn trên thiết bị/trình duyệt
function loadVoices(){
  if(!('speechSynthesis' in window)) return;
  const list=speechSynthesis.getVoices()
    .filter(v=>/^vi/i.test(v.lang))
    .sort((a,b)=>a.name.localeCompare(b.name));
  VOICES=[{v:'',t:'Mặc định'},...list.map(v=>({v:v.voiceURI,t:v.name}))];
  if($('voiceText')) $('voiceText').textContent=(VOICES.find(v=>v.v===S.voice)||VOICES[0]).t;
}
if('speechSynthesis' in window){
  loadVoices();
  speechSynthesis.onvoiceschanged=loadVoices;
}

// Đọc to bằng speechSynthesis (cắt câu, tự sang chương kế)
let speaking=false;
function stopTTS(){ speaking=false; try{speechSynthesis.cancel();}catch(e){} $('tts')?.classList.remove('on'); }
function startTTS(){
  if(!('speechSynthesis' in window)) return toast('Thiết bị không hỗ trợ đọc to');
  const text=$('content').innerText.trim(); if(!text) return;
  const chunks=text.match(/[^。！？.!?\n]+[。！？.!?]*/g)?.map(s=>s.trim()).filter(Boolean)||[text];
  const parts=[]; let cur='';
  for(const c of chunks){ if((cur+c).length>180){ if(cur) parts.push(cur); cur=c; } else cur+=' '+c; }
  if(cur) parts.push(cur);
  speechSynthesis.cancel(); speaking=true; $('tts').classList.add('on');
  const lang=/[\u4e00-\u9fff]/.test(text)?'zh-CN':'vi-VN';
  const pickedVoice=S.voice && speechSynthesis.getVoices().find(v=>v.voiceURI===S.voice||v.name===S.voice);
  let k=0;
  const next=()=>{
    if(!speaking) return;
    if(k>=parts.length){
      if(R.idx<R.chapters.length-1){ showChapter(R.idx+1).then(()=>{ $('scroller').scrollTop=0; startTTS(); }); } else stopTTS();
      return;
    }
    const u=new SpeechSynthesisUtterance(parts[k++]);
    if(pickedVoice){ u.voice=pickedVoice; u.lang=pickedVoice.lang; } else u.lang=lang;
    u.onend=next; u.onerror=()=>{ if(speaking) next(); };
    speechSynthesis.speak(u);
  };
  next();
}
$('tts').onclick=()=>speaking?stopTTS():startTTS();

// Vuốt ngang / phím ←/→ để chuyển chương
let tx=0,ty=0;
$('scroller').addEventListener('touchstart',e=>{ tx=e.touches[0].clientX; ty=e.touches[0].clientY; },{passive:true});
$('scroller').addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].clientX-tx, dy=e.changedTouches[0].clientY-ty;
  if(Math.abs(dx)>90 && Math.abs(dy)<45){ dx<0?$('next').click():$('prev').click(); }
},{passive:true});
addEventListener('keydown',e=>{
  if(!R||/INPUT|SELECT/.test(e.target.tagName)) return;
  if(e.key==='ArrowRight') $('next').click(); else if(e.key==='ArrowLeft') $('prev').click();
});

refresh().catch(e=>toast('Lỗi IndexedDB: '+e.message));
