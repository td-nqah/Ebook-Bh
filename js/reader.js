/* ============ ĐỌC TRUYỆN ============ */
let R=null;            // {meta, zip, chapters, idx}
let imgUrls=[];
const FONTS=[
  {v:"-apple-system,BlinkMacSystemFont,'Inter','Segoe UI',Roboto,'Noto Sans','PingFang SC','Microsoft YaHei',sans-serif",t:'Hệ thống'},
  {v:"'Times New Roman',Times,'Noto Serif',serif",t:'Times New Roman'},
  {v:"Georgia,'Times New Roman','Songti SC','Noto Serif',serif",t:'Serif'},
  {v:"ui-monospace,Menlo,Consolas,monospace",t:'Mono'}
];
let VOICES=[{v:'',t:'Mặc định'}];
const S = JSON.parse(localStorage.getItem('xt-set')||'{"fs":20,"lh":1.9,"ff":""}');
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

async function openBook(id, speak){
  const meta=books.find(b=>b.id===id);
  if(!meta) return toast('Không tìm thấy thông tin sách');
  busy(true,'Đang mở sách...');
  try{
    await loadJSZip();
    let blob=await dbGetFile(id);
    if(!blob && typeof cloudGetFile === 'function'){
      busy(true,'Đang tải sách từ Cloud...');
      blob=await cloudGetFile(id);
      if(blob) await idbPutFileLocal(id,blob);
    }
    if(!blob){
      busy(false);
      if(confirm(`"${meta.name}" không còn dữ liệu trên thiết bị và Cloud. Xóa khỏi tủ sách?`)){
        await dbDel(id);
        refresh();
      }
      return;
    }
    const zip=await JSZip.loadAsync(blob), info=await parseEpub(zip);
    let dirty=false;
    if(info.cover && (!meta.cover || coverRefs[id] !== info.cover)){
      meta.cover=info.cover;
      coverRefs[id]=info.cover;
      dirty=true;
      if(typeof idbPutCoverLocal === 'function') await idbPutCoverLocal(id, info.cover);
    }
    if(meta.total !== info.chapters.length){
      meta.total=info.chapters.length;
      if(meta.chapter >= meta.total) meta.chapter=Math.max(0, meta.total-1);
      dirty=true;
    }
    if(dirty) await dbPutMeta(meta).catch(()=>{});
    R={meta,zip,chapters:info.chapters,idx:Math.min(meta.chapter||0,info.chapters.length-1)};
  }catch(e){ busy(false); return toast('Không mở được sách: '+e.message,4000); }
  busy(false);
  $('lib').classList.add('hidden'); $('reader').classList.remove('hidden');
  $('rtitle').textContent=meta.name;
  if($('rtitleMini')) $('rtitleMini').textContent=meta.name;
  meta.opened=Date.now();
  await showChapter(R.idx, meta.scroll||0);
  if(speak) startTTS();
}

// Chỉ parse + render 1 chương khi cần
async function showChapter(i, scroll=0){
  stopTTS();
  i=Math.max(0,Math.min(R.chapters.length-1,i)); R.idx=i;
  const ch=R.chapters[i], sc=$('scroller'), box=$('content');
  imgUrls.forEach(URL.revokeObjectURL); imgUrls=[];
  $('ctitle').textContent=ch.title;
  box.innerHTML='';
  try{
    const f=zget(R.zip,ch.href); if(!f) throw new Error('thiếu file '+ch.href);
    const raw=await f.async('string');
    let doc=new DOMParser().parseFromString(raw,'text/html');
    const body=doc.body;
    body.querySelectorAll('script,style,link,meta,iframe,object,embed,form,title').forEach(n=>n.remove());
    // svg bìa → img
    for(const s of body.querySelectorAll('svg')){
      const im=s.querySelector('image'); const h=im&&(im.getAttribute('href')||im.getAttribute('xlink:href'));
      if(h){ const n=doc.createElement('img'); n.setAttribute('src',h); s.replaceWith(n);} else s.remove();
    }
    for(const el of body.querySelectorAll('*')){
      for(const a of [...el.attributes]) if(!['src','colspan','rowspan'].includes(a.name)) el.removeAttribute(a.name);
    }
    for(const im of body.querySelectorAll('img')){
      const e=zget(R.zip,resolve(ch.href,im.getAttribute('src')||''));
      if(e){ const u=URL.createObjectURL(await e.async('blob')); imgUrls.push(u); im.src=u; } else im.remove();
    }
    // Lọc bỏ tiêu đề chương bị trùng nếu đầu nội dung body đã có sẵn tiêu đề
    const norm = s => (s||'').toLowerCase().replace(/[\s\-_:.,!?'"“”‘’]+/g,'').trim();
    const chNorm = norm(ch.title);
    if(chNorm){
      const headNodes = [...body.querySelectorAll('h1,h2,h3,h4,p,div')].slice(0, 5);
      for(const el of headNodes){
        const txtNorm = norm(el.textContent);
        if(txtNorm && (txtNorm === chNorm || chNorm.includes(txtNorm) || txtNorm.includes(chNorm))){
          el.remove();
          break;
        }
      }
    }
    box.append(...[...doc.importNode(body,true).childNodes]);
    if(!box.textContent.trim() && !box.querySelector('img')) box.innerHTML='<p style="color:var(--muted)">(Chương trống)</p>';
  }catch(e){
    box.innerHTML=`<p style="color:#e07a7a">Không đọc được chương này: ${esc(e.message)}</p>`;
  }
  requestAnimationFrame(()=>{ sc.scrollTop=scroll; updProgress(); saveProgress(true); });
  $('selText').textContent=ch.title;
  $('prev').disabled=i===0; $('next').disabled=i===R.chapters.length-1;
  $('pch').textContent=`Chương ${fmtNum(i+1)} / ${fmtNum(R.chapters.length)}`;
}

function updProgress(){
  const sc=$('scroller'), max=sc.scrollHeight-sc.clientHeight;
  const p=max>0?Math.min(100,Math.round(sc.scrollTop/max*100)):0;
  $('pbar').style.width=p+'%'; $('ppct').textContent=p+'%';
}
const saveProgress=(now)=>{ if(!R) return;
  R.meta.chapter=R.idx; R.meta.scroll=$('scroller').scrollTop; R.meta.opened=Date.now();
  if(!R.meta.cover && coverRefs[R.meta.id]) R.meta.cover = coverRefs[R.meta.id];
  return dbPutMeta(R.meta).catch(()=>{});
};
const saveLater=debounce(saveProgress,500);
$('scroller').addEventListener('scroll',()=>{ updProgress(); saveLater(); },{passive:true});
addEventListener('pagehide',()=>saveProgress());
document.addEventListener('visibilitychange',()=>{ if(document.hidden) saveProgress(); });

$('back').onclick=async()=>{
  stopTTS(); await saveProgress(); R=null; imgUrls.forEach(URL.revokeObjectURL);
  $('reader').classList.add('hidden'); $('lib').classList.remove('hidden'); closeDD(); $('menu').classList.add('hidden'); refresh();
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

// Dropdown chương (lọc theo từ khóa, ✓ ở chương hiện tại)
function openDD(){
  const kw=$('cq').value.trim().toLowerCase(), dd=$('dd');
  const items=[]; R.chapters.forEach((c,i)=>{ const t=c.title; if(!kw||t.toLowerCase().includes(kw)) items.push([i,t]); });
  dd.innerHTML=items.length?items.map(([i,t])=>`<div class="it${i===R.idx?' cur':''}" data-i="${i}"><span class="ck">${i===R.idx?ic('check'):''}</span><span>${esc(t)}</span></div>`).join(''):'<div class="none">Không có chương phù hợp</div>';
  dd.classList.remove('hidden');
  const cur=dd.querySelector('.cur'); if(cur&&!kw) dd.scrollTop=cur.offsetTop-dd.clientHeight/3;
}
const closeDD=()=>$('dd').classList.add('hidden');
$('sel').onclick=e=>{ e.stopPropagation(); $('dd').classList.contains('hidden')?openDD():closeDD(); $('menu').classList.add('hidden'); };
$('cq').addEventListener('input',debounce(openDD,150));
$('cPaste').onclick=async()=>{ try{ $('cq').value=await navigator.clipboard.readText(); openDD(); }catch(e){ toast('Không đọc được clipboard'); } };
$('dd').addEventListener('click',e=>{
  const it=e.target.closest('.it'); if(!it) return;
  closeDD(); showChapter(+it.dataset.i);
});
document.addEventListener('click',e=>{
  if(!e.target.closest('#dd,#menu,#more,#mdd')){ closeDD(); $('menu').classList.add('hidden'); $('mdd').classList.add('hidden'); }
});

// Menu ba chấm: cỡ chữ, giãn dòng, font, giọng đọc
let mddKind='';
function openMenuDD(kind){
  const mdd=$('mdd');
  if(!mdd.classList.contains('hidden') && mddKind===kind){ mdd.classList.add('hidden'); return; }
  mddKind=kind;
  const items=kind==='ff'?FONTS:VOICES;
  const curVal=kind==='ff'?(S.ff||FONTS[0].v):(S.voice||'');
  mdd.innerHTML=items.map((it,i)=>{
    const cur=it.v===curVal;
    return `<div class="it${cur?' cur':''}" data-i="${i}"><span class="ck">${cur?ic('check'):''}</span><span>${esc(it.t)}</span></div>`;
  }).join('');
  mdd.classList.remove('hidden');
  const curEl=mdd.querySelector('.cur'); if(curEl) mdd.scrollTop=curEl.offsetTop-mdd.clientHeight/3;
}
$('more').onclick=e=>{ e.stopPropagation(); closeDD(); $('mdd').classList.add('hidden'); $('menu').classList.toggle('hidden'); };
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
  const it=e.target.closest('.it'); if(!it) return;
  const picked=(mddKind==='ff'?FONTS:VOICES)[+it.dataset.i]; if(!picked) return;
  if(mddKind==='ff'){ S.ff=picked.v; applySet(); }
  else { S.voice=picked.v; applySet(); if(speaking){ stopTTS(); startTTS(); } }
  $('mdd').classList.add('hidden');
});
$('trans').onclick=()=>toast('Tính năng dịch sẽ bổ sung sau');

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
