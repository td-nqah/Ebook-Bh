/* ============ TỦ SÁCH ============ */
let books=[], tab='shelf';
const coverUrls = {};
async function refresh(){ books = (await dbAll()).sort((a,b)=>(b.opened||b.added)-(a.opened||a.added)); renderLib(); }

function renderLib(){
  const list=$('list');
  if(tab!=='shelf'){
    const n={create:['edit','Tạo EPUB'],store:['lib','Thư viện'],notes:['file','Ghi chú']}[tab];
    list.innerHTML=`<div class="empty">${ic(n[0])}<div><b style="color:var(--text)">${n[1]}</b><br>Tính năng sẽ được bổ sung sau.</div></div>`;
    return;
  }
  const kw=$('q').value.trim().toLowerCase();
  const arr=books.filter(b=>(b.name||'').toLowerCase().includes(kw));
  if(!arr.length){
    list.innerHTML=`<div class="empty">${ic('book')}<div>${kw?'Không tìm thấy sách nào.':'Tủ sách trống.<br>Nhấn nút thêm file để nhập EPUB.'}</div></div>`; return;
  }
  list.innerHTML = arr.map(b=>{
    if(!coverUrls[b.id]){
      if(b.cover instanceof Blob) coverUrls[b.id]=URL.createObjectURL(b.cover);
      else if(typeof b.cover==='string' && b.cover.startsWith('data:')) coverUrls[b.id]=b.cover;
    }
    const name = b.name || 'Không tên';
    const ch = b.chapter || 0;
    const cv = coverUrls[b.id] ? `<img src="${coverUrls[b.id]}" alt="">` : esc([...name][0]?.toUpperCase()||'?');
    const pct = b.total ? Math.round((ch+1)/b.total*100) : 0;
    return `<div class="book" data-id="${b.id}">
      <div class="cover">${cv}</div>
      <div class="binfo">
        <div class="bname">${esc(name)}</div>
        <div class="meta"><span>${ago(b.added||Date.now())} · ${fmtSize(b.size||0)}</span></div>
        <div class="prog"><div class="bar"><i style="width:${pct}%"></i></div><span>Ch.${ch+1} / ${b.total||0}</span></div>
      </div>
      <button class="del" data-act="del" aria-label="Xóa">${ic('x')}</button></div>`;
  }).join('');
}
$('list').addEventListener('click', async e=>{
  const row=e.target.closest('.book'); if(!row) return;
  const id=row.dataset.id, act=e.target.closest('[data-act]')?.dataset.act;
  if(act==='del'){
    const b=books.find(x=>x.id===id);
    if(confirm(`Xóa "${b?.name||'sách này'}"?`)){
      await dbDel(id);
      if(coverUrls[id]?.startsWith('blob:')) URL.revokeObjectURL(coverUrls[id]);
      delete coverUrls[id];
      refresh();
    }
  } else openBook(id, act==='tts');
});
$('q').addEventListener('input', renderLib);
$('qPaste').onclick = async()=>{ try{ $('q').value=await navigator.clipboard.readText(); renderLib(); }catch(e){ toast('Không đọc được clipboard'); } };
document.querySelectorAll('[data-tab]').forEach(t=>t.onclick=()=>{
  tab=t.dataset.tab; document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('on',x===t)); renderLib();
});

// Thêm sách
async function addBlob(blob, fname, prog={}){
  await loadJSZip();
  let zip, info;
  try{ zip = await JSZip.loadAsync(blob); info = await parseEpub(zip); }
  catch(e){ throw new Error(`"${fname}" không phải EPUB hợp lệ (${e.message})`); }
  const name = info.title || fname.replace(/\.epub$/i,'');
  const existing = (await dbAll()).find(b => b.name === name && b.size === blob.size);
  const id = existing ? existing.id : (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()+Math.random()));
  const total = info.chapters.length;
  const meta = {
    id, name, size: blob.size,
    added: prog.added || existing?.added || Date.now(),
    opened: prog.opened ?? existing?.opened,
    cover: info.cover,
    total,
    chapter: Math.min(prog.chapter ?? existing?.chapter ?? 0, total-1),
    scroll: prog.scroll ?? existing?.scroll ?? 0,
    updatedAt: Date.now()
  };
  await idbPutFileLocal(id, blob);
  await idbPutMetaLocal(meta);
  if(typeof cloudSaveFile === 'function') await cloudSaveFile(id, blob);
  if(typeof cloudSaveMeta === 'function') await cloudSaveMeta(meta);
  return id;
}
async function addFiles(files){
  busy(true,'Đang nhập sách...');
  for(const f of files){ try{ await addBlob(f,f.name); }catch(e){ toast(e.message,4000); } }
  busy(false); refresh();
}
$('addFile').onclick=()=>$('file').click();
$('file').onchange=e=>{ addFiles([...e.target.files]); e.target.value=''; };
async function addUrl(url,label){
  busy(true,'Đang tải...');
  try{
    const r=await fetch(url); if(!r.ok) throw new Error('HTTP '+r.status);
    const b=await r.blob(); await addBlob(b, decodeURIComponent(url.split('/').pop().split('?')[0])||label);
  }catch(e){ toast('Không tải được (có thể bị chặn CORS): '+e.message,4500); }
  busy(false); refresh();
}
$('addLink').onclick=()=>{ const u=prompt('Dán link file .epub'); if(u) addUrl(u.trim(),'book.epub'); };
$('addDrive').onclick=()=>{
  const u=prompt('Dán link chia sẻ Google Drive'); if(!u) return;
  const m=u.match(/\/d\/([\w-]+)|[?&]id=([\w-]+)/);
  if(!m) return toast('Link Drive không hợp lệ');
  addUrl('https://drive.google.com/uc?export=download&id='+(m[1]||m[2]),'drive.epub');
};

