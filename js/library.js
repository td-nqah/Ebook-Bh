/* ============ TỦ SÁCH ============ */
let books=[], tab='shelf', selectMode=false;
const selectedIds = new Set();
const coverUrls = {};
const coverRefs = {};
const coverFixing = new Set();

async function ensureCover(b){
  if(b.cover) return b.cover;
  try{
    const blob = await dbGetFile(b.id);
    if(!blob) return null;
    await loadJSZip();
    const info = await parseEpub(await JSZip.loadAsync(blob));
    if(info.cover){
      b.cover = info.cover;
      await dbPutMeta(b).catch(()=>{});
      return b.cover;
    }
  }catch(e){}
  return null;
}

async function backfillMissingCovers(){
  for(const b of books){
    if(b.cover || coverFixing.has(b.id)) continue;
    coverFixing.add(b.id);
    try{
      let blob = await dbGetFile(b.id);
      if(!blob && typeof cloudGetFile === 'function') {
        blob = await cloudGetFile(b.id);
        if(blob) await idbPutFileLocal(b.id, blob);
      }
      if(!blob) continue;
      await loadJSZip();
      const info = await parseEpub(await JSZip.loadAsync(blob));
      let dirty = false;
      if(info.cover){
        b.cover = info.cover;
        coverRefs[b.id] = info.cover;
        dirty = true;
        if(typeof idbPutCoverLocal === 'function') await idbPutCoverLocal(b.id, info.cover);
      }
      if(info.chapters.length && b.total !== info.chapters.length){
        b.total = info.chapters.length;
        if((b.chapter||0) >= b.total) b.chapter = Math.max(0, b.total-1);
        dirty = true;
      }
      if(dirty){ await dbPutMeta(b); renderLib(); }
    }catch(e){}
  }
}
async function refresh(){
  const all = await dbAll();
  const valid = [];
  for(const b of all){
    if(!b.cover){
      if(coverRefs[b.id]) b.cover = coverRefs[b.id];
      else if(typeof dbGetCover === 'function'){
        const localBlob = await dbGetCover(b.id);
        if(localBlob){ b.cover = localBlob; coverRefs[b.id] = localBlob; }
      }
      if(!b.cover && typeof getCloudCoverUrl === 'function'){
        b.cover = getCloudCoverUrl(b.id);
      }
    }
    valid.push(b);
  }
  books = valid.sort((a,b)=>(b.opened||b.added)-(a.opened||a.added));
  renderLib();
  backfillMissingCovers();
}

function exitSelectMode(){
  selectMode=false; selectedIds.clear();
  $('selModeBtn')?.classList.remove('on');
  $('selBar')?.classList.add('hidden');
}

function updateSelBar(visibleArr){
  const show = selectMode && tab==='shelf' && visibleArr.length>0;
  $('selBar').classList.toggle('hidden', !show);
  $('selModeBtn').classList.toggle('on', selectMode);
  if(!show) return;
  const n = selectedIds.size;
  $('selCount').textContent = `Đã chọn ${n}`;
  $('selDel').disabled = n===0;
  $('selDel').textContent = n ? `Xóa (${n})` : 'Xóa';
  const allSel = visibleArr.length>0 && visibleArr.every(b=>selectedIds.has(b.id));
  $('selAll').textContent = allSel ? 'Bỏ chọn' : 'Chọn tất cả';
}

function renderLib(){
  const list=$('list');
  const totalBooks = books.length;
  if($('shelfCount')) $('shelfCount').textContent = totalBooks;
  const statEl = $('shelfStat');
  const statText = $('shelfStatText');

  if(tab!=='shelf'){
    if(selectMode) exitSelectMode();
    if(statEl) statEl.classList.add('hidden');
    const n={create:['edit','Tạo EPUB'],store:['lib','Thư viện'],notes:['file','Ghi chú']}[tab];
    list.innerHTML=`<div class="empty">${ic(n[0])}<div><b style="color:var(--text)">${n[1]}</b><br>Tính năng sẽ được bổ sung sau.</div></div>`;
    return;
  }
  if(statEl) statEl.classList.remove('hidden');

  const kw=$('q').value.trim().toLowerCase();
  const arr=books.filter(b=>(b.name||'').toLowerCase().includes(kw));

  if(statText){
    if(!totalBooks){
      statText.innerHTML = `Chưa có sách nào trong tủ`;
    }else if(kw){
      statText.innerHTML = `Tìm thấy <b>${arr.length}</b> / <b>${totalBooks}</b> cuốn sách`;
    }else{
      const doneCount = books.filter(b => b.completed === true || (b.completed === undefined && /(?:^|[\[( -_])(full|hoàn|trọn bộ|toàn tập)(?:$|[\]) -_])/i.test(b.name||''))).length;
      statText.innerHTML = `Tổng số <b>${totalBooks}</b> cuốn sách (${doneCount} hoàn thành)`;
    }
  }

  if(!arr.length){
    if(selectMode && !books.length) exitSelectMode();
    updateSelBar(arr);
    list.innerHTML=`<div class="empty">${ic('book')}<div>${kw?'Không tìm thấy sách nào.':'Tủ sách trống.<br>Nhấn nút thêm file để nhập EPUB.'}</div></div>`; return;
  }
  updateSelBar(arr);
  list.innerHTML = arr.map(b=>{
    if(coverRefs[b.id] !== b.cover){
      if(coverUrls[b.id]?.startsWith('blob:')) URL.revokeObjectURL(coverUrls[b.id]);
      delete coverUrls[b.id];
      coverRefs[b.id] = b.cover;
      if(b.cover instanceof Blob) coverUrls[b.id]=URL.createObjectURL(b.cover);
      else if(typeof b.cover==='string' && (b.cover.startsWith('data:') || b.cover.startsWith('http'))) coverUrls[b.id]=b.cover;
    }
    const name = b.name || 'Không tên';
    const ch = b.chapter || 0;
    const cv = coverUrls[b.id] ? `<img src="${coverUrls[b.id]}" alt="">` : esc([...name][0]?.toUpperCase()||'?');
    const pct = b.total ? Math.round((ch+1)/b.total*100) : 0;
    const isDone = b.completed === true || (b.completed === undefined && /(?:^|[\[( -_])(full|hoàn|trọn bộ|toàn tập)(?:$|[\]) -_])/i.test(name));
    const isSel = selectMode && selectedIds.has(b.id);
    const chk = selectMode ? `<div class="chk">${isSel?ic('check'):''}</div>` : '';
    const delBtn = selectMode ? '' : `<button class="del" data-act="del" aria-label="Xóa">${ic('x')}</button>`;
    return `<div class="book${isSel?' selected':''}" data-id="${b.id}">
      ${chk}
      <div class="cover">${cv}</div>
      <div class="binfo">
        <div class="bname">${esc(name)}</div>
        <div class="meta"><span class="badge ${isDone?'done':'doing'}" data-act="toggle-status" title="Nhấn để đổi tình trạng sách">${isDone?'Đã hoàn thành':'Chưa hoàn thành'}</span><span>${ago(b.added||Date.now())} · ${fmtSize(b.size||0)}</span></div>
        <div class="prog"><div class="bar"><i style="width:${pct}%"></i></div><span>Ch.${ch+1} / ${b.total||0}</span></div>
      </div>
      ${delBtn}</div>`;
  }).join('');
}
$('list').addEventListener('click', async e=>{
  const row=e.target.closest('.book'); if(!row) return;
  const id=row.dataset.id, act=e.target.closest('[data-act]')?.dataset.act;
  if(selectMode){
    if(selectedIds.has(id)) selectedIds.delete(id); else selectedIds.add(id);
    renderLib();
    return;
  }
  if(act==='toggle-status'){
    e.stopPropagation();
    const b = books.find(x=>x.id===id);
    if(b){
      const current = b.completed === true || (b.completed === undefined && /(?:^|[\[( -_])(full|hoàn|trọn bộ|toàn tập)(?:$|[\]) -_])/i.test(b.name||''));
      b.completed = !current;
      await dbPutMeta(b);
      renderLib();
      toast(b.completed ? 'Tình trạng: Đã hoàn thành' : 'Tình trạng: Chưa hoàn thành', 1600);
    }
    return;
  }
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
$('selModeBtn').onclick = () => {
  if(tab!=='shelf') return;
  if(!books.length) return toast('Tủ sách trống');
  if(selectMode) exitSelectMode();
  else { selectMode=true; selectedIds.clear(); }
  renderLib();
};
$('selCancel').onclick = () => { exitSelectMode(); renderLib(); };
$('selAll').onclick = () => {
  const kw=$('q').value.trim().toLowerCase();
  const arr=books.filter(b=>(b.name||'').toLowerCase().includes(kw));
  const allSel = arr.length>0 && arr.every(b=>selectedIds.has(b.id));
  if(allSel) arr.forEach(b=>selectedIds.delete(b.id));
  else arr.forEach(b=>selectedIds.add(b.id));
  renderLib();
};
$('selDel').onclick = async () => {
  const ids = [...selectedIds];
  if(!ids.length) return;
  if(!confirm(`Xóa ${ids.length} sách đã chọn?`)) return;
  busy(true, `Đang xóa ${ids.length} sách...`);
  for(const id of ids){
    await dbDel(id);
    if(coverUrls[id]?.startsWith('blob:')) URL.revokeObjectURL(coverUrls[id]);
    delete coverUrls[id];
  }
  busy(false);
  exitSelectMode();
  await refresh();
  toast(`Đã xóa ${ids.length} sách`);
};
$('q').addEventListener('input', renderLib);
$('qPaste').onclick = async()=>{ try{ $('q').value=await navigator.clipboard.readText(); renderLib(); }catch(e){ toast('Không đọc được clipboard'); } };
document.querySelectorAll('[data-tab]').forEach(t=>t.onclick=()=>{
  tab=t.dataset.tab; document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('on',x===t)); renderLib();
});

// Tạo UUID cố định theo tên + dung lượng để tránh trùng lặp giữa các thiết bị
async function deterministicBookId(name, size){
  const raw = `${name}|${size}`;
  if(crypto.subtle){
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
    const b = new Uint8Array(buf);
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    const h = [...b.slice(0,16)].map(x=>x.toString(16).padStart(2,'0')).join('');
    return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20,32)}`;
  }
  return crypto.randomUUID ? crypto.randomUUID() : String(Date.now()+Math.random());
}

// Thêm sách
async function addBlob(blob, fname, prog={}){
  await loadJSZip();
  let zip, info;
  try{ zip = await JSZip.loadAsync(blob); info = await parseEpub(zip); }
  catch(e){ throw new Error(`"${fname}" không phải EPUB hợp lệ (${e.message})`); }
  const name = info.title || fname.replace(/\.epub$/i,'');
  const existing = (await dbAll()).find(b => b.name === name && b.size === blob.size);
  const id = existing ? existing.id : await deterministicBookId(name, blob.size);
  const total = info.chapters.length;
  const isFullKw = /(?:^|[\[( -_])(full|hoàn|trọn bộ|toàn tập)(?:$|[\]) -_])/i.test(name);
  const meta = {
    id, name, size: blob.size,
    added: prog.added || existing?.added || Date.now(),
    opened: prog.opened ?? existing?.opened,
    cover: info.cover,
    total,
    chapter: Math.min(prog.chapter ?? existing?.chapter ?? 0, total-1),
    scroll: prog.scroll ?? existing?.scroll ?? 0,
    completed: prog.completed ?? existing?.completed ?? (isFullKw ? true : false),
    updatedAt: Date.now()
  };
  await idbPutFileLocal(id, blob);
  if(info.cover && typeof idbPutCoverLocal === 'function'){
    await idbPutCoverLocal(id, info.cover);
  }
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

