/* ============ TỦ SÁCH ============ */
let books=[], tab='shelf', selectMode=false;
const selectedIds = new Set();
const coverUrls = {};
const coverRefs = {};
const coverFixing = new Set();
const coverRecovered = new Set();
let downloadedIds = new Set();
let showArchived = false;
let menuBookId = null;

const bookMenuEl = document.createElement('div');
bookMenuEl.id = 'bookMenu';
bookMenuEl.className = 'pop book-menu hidden';
bookMenuEl.innerHTML = `
  <button type="button" data-bact="pin">${ic('pin', 14)}<span>Ghim</span></button>
  <button type="button" data-bact="archive">${ic('archive', 14)}<span>Lưu trữ</span></button>
  <button type="button" class="danger" data-bact="del">${ic('x', 14)}<span>Xóa</span></button>`;
document.body.appendChild(bookMenuEl);

function closeBookMenu(){
  menuBookId = null;
  bookMenuEl.classList.add('hidden');
}

function openBookMenu(id, btn){
  const b = books.find(x => x.id === id);
  if(!b) return;
  if(menuBookId === id && !bookMenuEl.classList.contains('hidden')){
    closeBookMenu();
    return;
  }
  if(typeof menuEl !== 'undefined') menuEl.classList.add('hidden');
  menuBookId = id;
  const pinSpan = bookMenuEl.querySelector('[data-bact="pin"] span');
  const archSpan = bookMenuEl.querySelector('[data-bact="archive"] span');
  if(pinSpan) pinSpan.textContent = b.pinned ? 'Bỏ ghim' : 'Ghim';
  if(archSpan) archSpan.textContent = b.archived ? 'Bỏ lưu trữ' : 'Lưu trữ';
  bookMenuEl.classList.remove('hidden');
  const r = btn.getBoundingClientRect();
  const mw = bookMenuEl.offsetWidth || 160;
  const mh = bookMenuEl.offsetHeight || 130;
  const left = Math.max(8, Math.min(r.right - mw, window.innerWidth - mw - 8));
  const top = (r.bottom + 6 + mh > window.innerHeight - 8) ? Math.max(8, r.top - mh - 6) : r.bottom + 6;
  bookMenuEl.style.left = left + 'px';
  bookMenuEl.style.top = top + 'px';
}

function isValidCover(c){
  if(typeof c === 'string') return c.startsWith('data:image/');
  return (c instanceof Blob) && c.size > 0;
}

async function toStorableCover(blob){
  if(typeof blob === 'string' && blob.startsWith('data:image/')) return blob;
  if(!(blob instanceof Blob) || blob.size === 0) return null;
  if(typeof compressCover === 'function'){
    const dataUrl = await compressCover(blob);
    if(dataUrl && dataUrl.startsWith('data:image/')) return dataUrl;
  }
  if(typeof blobToDataUrl === 'function'){
    const dataUrl = await blobToDataUrl(blob);
    if(dataUrl && dataUrl.startsWith('data:image/')) return dataUrl;
  }
  return blob;
}

async function recoverBookCover(id){
  if(!id || coverRecovered.has(id)) return;
  coverRecovered.add(id);
  const b = books.find(x => x.id === id);
  if(!b) return;
  try{
    const rawLocal = await dbGetFile(id);
    let blob = typeof toZipBuffer === 'function' ? await toZipBuffer(rawLocal) : rawLocal;
    if(!blob) return;
    const info = typeof parseEpubFast === 'function' ? await parseEpubFast(blob) : await parseEpub(await JSZip.loadAsync(blob));
    let dirty = false;
    if(info.cover){
      const storable = await toStorableCover(info.cover);
      if(storable){
        b.cover = storable;
        delete coverUrls[id];
        delete coverRefs[id];
        dirty = true;
        if(typeof idbPutCoverLocal === 'function') await idbPutCoverLocal(id, storable);
        if(typeof cloudSaveCover === 'function') cloudSaveCover(id, info.cover).catch(()=>{});
      }
    }
    if(info.chapters.length && b.total !== info.chapters.length){
      b.total = info.chapters.length;
      if((b.chapter||0) >= b.total) b.chapter = Math.max(0, b.total-1);
      dirty = true;
    }
    if(dirty){
      await idbPutMetaLocal(b);
      renderLib();
    }
  }catch(e){}
}

async function backfillMissingCovers(){
  for(const b of books){
    if(!downloadedIds.has(b.id)) continue;
    if(isValidCover(b.cover) || (typeof b.cover === 'string' && b.cover.startsWith('http')) || coverFixing.has(b.id)) continue;
    coverFixing.add(b.id);
    let hasFile = false;
    try{
      if(typeof dbGetCover === 'function'){
        const localCov = await dbGetCover(b.id);
        if(isValidCover(localCov)){
          const storable = await toStorableCover(localCov);
          b.cover = storable || localCov;
          delete coverUrls[b.id];
          delete coverRefs[b.id];
          if(storable && storable !== localCov && typeof idbPutCoverLocal === 'function'){
            idbPutCoverLocal(b.id, storable).catch(()=>{});
          }
          renderLib();
          continue;
        }
      }
      const rawLocal = await dbGetFile(b.id);
      let blob = typeof toZipBuffer === 'function' ? await toZipBuffer(rawLocal) : rawLocal;
      if(!blob) continue;
      hasFile = true;
      const info = typeof parseEpubFast === 'function' ? await parseEpubFast(blob) : await parseEpub(await JSZip.loadAsync(blob));
      let dirty = false;
      if(info.cover){
        const storable = await toStorableCover(info.cover);
        b.cover = storable || info.cover;
        delete coverUrls[b.id];
        delete coverRefs[b.id];
        dirty = true;
        if(typeof idbPutCoverLocal === 'function') await idbPutCoverLocal(b.id, b.cover);
      }
      if(info.chapters.length && b.total !== info.chapters.length){
        b.total = info.chapters.length;
        if((b.chapter||0) >= b.total) b.chapter = Math.max(0, b.total-1);
        dirty = true;
      }
      if(dirty){ await dbPutMeta(b); renderLib(); }
    }catch(e){
    }finally{
      if(!hasFile) coverFixing.delete(b.id);
    }
  }
}
function sortBooks(list){
  return [...list].sort((a,b)=>{
    const pA = a.pinned ? 1 : 0;
    const pB = b.pinned ? 1 : 0;
    if(pA !== pB) return pB - pA;
    // Tự sắp xếp theo lượt đọc gần đây nhất hoặc mới thêm
    return (b.opened || b.added || 0) - (a.opened || a.added || 0);
  });
}

let refreshSeq = 0;
async function refresh(){
  const seq = ++refreshSeq;
  const fileKeys = typeof dbGetFileKeys === 'function' ? await dbGetFileKeys() : [];
  if(seq !== refreshSeq) return;
  downloadedIds = new Set(fileKeys);
  const all = await dbAll();
  if(seq !== refreshSeq) return;
  const valid = [];
  for(const b of all){
    if(!b || !b.id || b.deleted || b.isSettings || (typeof SETTINGS_ID !== 'undefined' && b.id === SETTINGS_ID)) continue;
    // Ưu tiên giữ URL ảnh bìa Cloud mới cập nhật; chỉ nạp từ store 'covers' khi chưa có cover hợp lệ
    const hasHttpCover = typeof b.cover === 'string' && b.cover.startsWith('http');
    if(!isValidCover(b.cover) && !hasHttpCover){
      if(isValidCover(coverRefs[b.id])){
        b.cover = coverRefs[b.id];
      } else if(typeof dbGetCover === 'function'){
        const localCov = await dbGetCover(b.id);
        if(isValidCover(localCov)){
          b.cover = localCov;
          coverRefs[b.id] = localCov;
        } else {
          b.cover = null;
        }
      }
    }
    if(b.cover instanceof Blob){
      const d = await toStorableCover(b.cover);
      if(typeof d === 'string' && d.startsWith('data:image/')){
        b.cover = d;
        coverRefs[b.id] = d;
        if(typeof idbPutCoverLocal === 'function') idbPutCoverLocal(b.id, d).catch(()=>{});
        idbPutMetaLocal(b).catch(()=>{});
      }
    }
    if(!b.cover && typeof getCloudCoverUrl === 'function'){
      b.cover = getCloudCoverUrl(b.id);
    }
    valid.push(b);
  }
  if (seq !== refreshSeq) return;
  books = sortBooks(valid);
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

let localQuotaInfo = null;
let localQuotaFetching = false;
function fetchLocalQuota(){
  if(localQuotaFetching || !navigator.storage?.estimate) return;
  localQuotaFetching = true;
  navigator.storage.estimate().then(est => {
    localQuotaInfo = est;
    if(tab === 'settings') renderLib();
  }).catch(() => {}).finally(() => { localQuotaFetching = false; });
}

function sanitizeCoverUrl(u){
  if(typeof u !== 'string') return '';
  if(/^blob:/i.test(u)) return u;
  if(/^data:image\/(jpeg|png|webp|gif);base64,/i.test(u)) return u;
  if(/^https?:\/\//i.test(u)) return u;
  return '';
}

function renderLib(){
  const list=$('list');
  const totalBooks = books.length;
  if($('shelfCount')) $('shelfCount').textContent = totalBooks;
  $('tools')?.classList.toggle('hidden', tab === 'settings');

  if(tab==='settings'){
    if(selectMode) exitSelectMode();
    updateSelBar([]);
    fetchLocalQuota();
    const st = typeof cloudStorageStats !== 'undefined' ? cloudStorageStats : null;
    const isScan = typeof scanningStorage !== 'undefined' && scanningStorage;
    const limit = st?.limitBytes || (1024 * 1024 * 1024);
    const used = st?.usedBytes || 0;
    const pct = Math.min(100, (used / limit) * 100);
    const barCls = pct >= 90 ? ' danger' : pct >= 75 ? ' warn' : '';
    const fmtGB = b => (b / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
    const offlineBooks = books.filter(b => downloadedIds.has(b.id));
    const localBytes = offlineBooks.reduce((s, b) => s + (b.size || 0), 0);
    list.innerHTML = `
      <div class="set-card">
        <div class="set-head">
          <div>
            <div class="set-title">Dung lượng Supabase Storage</div>
            <div class="set-sub">${st ? `Cập nhật: ${ago(st.updatedAt)} · ${st.fileCount} file` : 'Chưa có dữ liệu quét'}</div>
          </div>
          <button type="button" class="scan-btn" data-act="scan-storage" ${isScan ? 'disabled' : ''}>${isScan ? 'Đang quét...' : 'Quét lại'}</button>
        </div>
        <div class="set-nums">
          <span>${fmtSize(used)} / ${fmtGB(limit)}</span>
          <span>${pct.toFixed(1)}%</span>
        </div>
        <div class="set-bar${barCls}"><i style="width:${pct.toFixed(2)}%"></i></div>
        ${st ? `<div class="set-sub">EPUB: ${fmtSize(st.epubBytes)} · Ảnh bìa: ${fmtSize(st.coverBytes)}</div>` : ''}
        ${st ? `<button type="button" class="scan-btn" data-act="cleanup-orphans">Dọn rác Cloud (file mồ côi)</button>` : ''}
      </div>
      <div class="set-card">
        <div class="set-head">
          <div>
            <div class="set-title">Bộ nhớ Offline trên máy</div>
            <div class="set-sub">${offlineBooks.length} / ${books.length} cuốn đã lưu offline trên máy này${localQuotaInfo && typeof localQuotaInfo.usage === 'number' ? ` · Tổng trình duyệt: ${fmtSize(localQuotaInfo.usage)}` : ''}</div>
          </div>
          <span class="set-title">${fmtSize(localBytes)}</span>
        </div>
      </div>`;
    return;
  }

  const kw=$('q').value.normalize('NFC').trim().toLowerCase();
  const arr=books.filter(b=>(b.name||'').normalize('NFC').toLowerCase().includes(kw));

  if(!arr.length){
    if(selectMode && !books.length) exitSelectMode();
    updateSelBar(arr);
    list.innerHTML=`<div class="empty">${ic('book')}<div>${kw?'Không tìm thấy sách nào.':'Tủ sách trống.<br>Nhấn nút thêm file để nhập EPUB.'}</div></div>`; return;
  }
  updateSelBar(arr);
  const activeArr = kw ? arr : arr.filter(b => !b.archived);
  const archivedArr = kw ? [] : arr.filter(b => b.archived);
  const renderShelfCard = b => {
    if(coverRefs[b.id] !== b.cover || !coverUrls[b.id]){
      const oldUrl = coverUrls[b.id];
      if(oldUrl?.startsWith('blob:')) setTimeout(() => URL.revokeObjectURL(oldUrl), 1500);
      delete coverUrls[b.id];
      coverRefs[b.id] = b.cover;
      if(b.cover instanceof Blob && b.cover.size > 0) coverUrls[b.id]=URL.createObjectURL(b.cover);
      else if(typeof b.cover==='string' && (b.cover.startsWith('data:') || b.cover.startsWith('http'))) coverUrls[b.id]=b.cover;
      else if(typeof getCloudCoverUrl === 'function' && navigator.onLine) coverUrls[b.id]=getCloudCoverUrl(b.id, b.coverUpdatedAt);
    }
    const name = b.name || 'Không tên';
    const ch = b.chapter || 0;
    const safeSrc = sanitizeCoverUrl(coverUrls[b.id]);
    const cv = safeSrc ?
      `<img class="lazy-cov" data-bid="${esc(b.id)}" data-src="${esc(safeSrc)}" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3C/svg%3E" alt="">`
      : esc([...name][0]?.toUpperCase()||'?');
    const pct = b.total ? Math.round((ch+1)/b.total*100) : 0;
    const isDone = COMPLETED_TITLE_RE.test(name);
    const isSel = selectMode && selectedIds.has(b.id);
    const chk = selectMode ? `<div class="chk">${isSel?ic('check'):''}</div>` : '';
    const isPinned = !!b.pinned;
    const pinTag = isPinned ? `<span class="pin-tag" title="Đã ghim">${ic('pinFill', 12)}</span>` : '';
    return `<div class="book${isSel?' selected':''}" data-id="${esc(b.id)}" tabindex="0" role="button">
      ${chk}
      <div class="cover">${cv}</div>
      <div class="binfo">
        <div class="bname-row">
          <div class="bname">${esc(name)}${pinTag}</div>
          <button class="more-btn" data-act="menu" title="Tùy chọn" aria-label="Tùy chọn">${ic('dots', 16)}</button>
        </div>
        <div class="meta"><span class="badge ${isDone?'done':'doing'}">${isDone?'Đã hoàn thành':'Chưa hoàn thành'}</span><span>${ago(b.added||Date.now())} · ${fmtSize(b.size||0)}</span></div>
        <div class="prog"><div class="bar"><i style="width:${pct}%"></i></div><span>Ch.${ch+1} / ${b.total||0}</span></div>
      </div>
    </div>`;
  };
  let html = activeArr.map(renderShelfCard).join('');
  if(archivedArr.length){
    html += `<button type="button" class="arch-toggle" data-act="toggle-arch">${ic('archive', 14)}<span>Đã lưu trữ (${archivedArr.length})</span>${ic(showArchived?'chevU':'chevD', 14)}</button>`;
    if(showArchived) html += archivedArr.map(renderShelfCard).join('');
  }
  list.innerHTML = html;
  initCoverObserver();
}

// Lazy loading bìa sách với IntersectionObserver
let coverObserver = null;
function initCoverObserver(){
  const applyImg = (img) => {
    if(!img.dataset.src) return;
    img.src = img.dataset.src;
    img.onload = () => img.classList.remove('lazy-cov');
    img.onerror = () => {
      // Nếu link ảnh hoặc Blob iOS lỗi, fallback chữ cái đầu và tự phục hồi từ file EPUB local
      const bookEl = img.closest('.book');
      const bid = img.dataset.bid || bookEl?.dataset.id;
      const bname = bookEl?.querySelector('.bname')?.textContent?.trim() || '?';
      const coverEl = img.closest('.cover');
      if(coverEl) coverEl.textContent = [...bname][0]?.toUpperCase() || '?';
      if(bid && downloadedIds.has(bid)) recoverBookCover(bid);
    };
  };

  if(!('IntersectionObserver' in window)){
    document.querySelectorAll('img.lazy-cov').forEach(applyImg);
    return;
  }
  if(coverObserver) coverObserver.disconnect();
  coverObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        const img = entry.target;
        applyImg(img);
        coverObserver.unobserve(img);
      }
    });
  }, { rootMargin: '200px 0px' });
  document.querySelectorAll('img.lazy-cov').forEach(img => coverObserver.observe(img));
}

$('list').addEventListener('click', async e=>{
  const scanBtn = e.target.closest('[data-act="scan-storage"]');
  if(scanBtn){
    if(typeof getCloudStorageUsage === 'function'){
      scanBtn.disabled = true;
      scanBtn.textContent = 'Đang quét...';
      const st = await getCloudStorageUsage();
      renderLib();
      toast(st ? `Đã quét xong: ${fmtSize(st.usedBytes)} (${st.fileCount} file)` : 'Không thể quét dung lượng Cloud', 2200);
    }
    return;
  }
  const cleanBtn = e.target.closest('[data-act="cleanup-orphans"]');
  if(cleanBtn){
    if(typeof cloudCleanupOrphans === 'function' && confirm('Dọn các file rác / ảnh bìa mồ côi trên Supabase Storage?\n(Các sách đang có trong Tủ sách được giữ nguyên 100%.)')){
      busy(true, 'Đang dọn rác Cloud...');
      try{
        const n = await cloudCleanupOrphans();
        toast(n ? `Đã dọn ${n} file rác trên Cloud!` : 'Cloud đã sạch sẽ, không có file rác.', 2400);
      }catch(err){
        toast('Lỗi dọn Cloud: ' + err.message, 3000);
      }
      busy(false);
      renderLib();
    }
    return;
  }
  const toggleBtn = e.target.closest('[data-act="toggle-arch"]');
  if(toggleBtn){
    showArchived = !showArchived;
    renderLib();
    return;
  }
  const row=e.target.closest('.book'); if(!row) return;
  const id=row.dataset.id, actBtn=e.target.closest('[data-act]'), act=actBtn?.dataset.act;
  if(act==='menu'){
    e.stopPropagation();
    openBookMenu(id, actBtn);
    return;
  }
  if(selectMode){
    if(selectedIds.has(id)){
      selectedIds.delete(id);
      row.classList.remove('selected');
      const chk = row.querySelector('.chk');
      if(chk) chk.innerHTML = '';
    } else {
      selectedIds.add(id);
      row.classList.add('selected');
      const chk = row.querySelector('.chk');
      if(chk) chk.innerHTML = ic('check');
    }
    const kw=$('q').value.normalize('NFC').trim().toLowerCase();
    const arr=books.filter(b=>(b.name||'').normalize('NFC').toLowerCase().includes(kw));
    updateSelBar(arr);
    return;
  }
  openBook(id, false);
});
document.addEventListener('click', e => {
  if(!e.target.closest('#bookMenu, [data-act="menu"]')) closeBookMenu();
});
window.addEventListener('scroll', closeBookMenu, { passive: true });
bookMenuEl.addEventListener('click', async e => {
  const btn = e.target.closest('button[data-bact]');
  if(!btn || !menuBookId) return;
  const act = btn.dataset.bact;
  const id = menuBookId;
  closeBookMenu();
  const b = books.find(x => x.id === id);
  if(!b) return;
  if(act === 'pin'){
    b.pinned = !b.pinned;
    await dbPutMeta(b);
    books = sortBooks(books);
    renderLib();
    toast(b.pinned ? 'Đã ghim lên đầu' : 'Đã bỏ ghim', 1400);
  } else if(act === 'archive'){
    b.archived = !b.archived;
    await dbPutMeta(b);
    renderLib();
    toast(b.archived ? 'Đã chuyển vào Lưu trữ' : 'Đã bỏ lưu trữ', 1400);
  } else if(act === 'del'){
    if(confirm(`Xóa "${b.name||'sách này'}" trên tất cả thiết bị?`)){
      await dbDel(id);
      if(coverUrls[id]?.startsWith('blob:')) URL.revokeObjectURL(coverUrls[id]);
      delete coverUrls[id];
      toast(`Đã xóa "${b.name||'sách'}"`, 2000);
      await refresh();
    }
  }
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
  const kw=$('q').value.normalize('NFC').trim().toLowerCase();
  const arr=books.filter(b=>(b.name||'').normalize('NFC').toLowerCase().includes(kw));
  const allSel = arr.length>0 && arr.every(b=>selectedIds.has(b.id));
  if(allSel) arr.forEach(b=>selectedIds.delete(b.id));
  else arr.forEach(b=>selectedIds.add(b.id));
  renderLib();
};
$('selDel').onclick = async () => {
  const ids = [...selectedIds];
  if(!ids.length) return;
  if(!confirm(`Xóa ${ids.length} sách đã chọn trên tất cả thiết bị?`)) return;
  busy(true, `Đang xóa ${ids.length} sách...`);
  try{
    for(const id of ids){
      await dbDel(id);
      if(coverUrls[id]?.startsWith('blob:')) URL.revokeObjectURL(coverUrls[id]);
      delete coverUrls[id];
    }
    exitSelectMode();
    toast(`Đã xóa ${ids.length} sách`, 2000);
  }finally{
    busy(false);
  }
  await refresh();
};
$('list').addEventListener('keydown', e => {
  if(e.key !== 'Enter' && e.key !== ' ') return;
  const card = e.target.closest('.book');
  if(!card || e.target.closest('button')) return;
  e.preventDefault();
  card.click();
});
const searchField = $('q').closest('.field');
function openSearch(){
  if(!searchField) return;
  searchField.classList.add('open');
  $('q').focus();
}
function maybeCloseSearch(){
  if(!searchField) return;
  setTimeout(() => {
    if(!$('q').value.trim() && document.activeElement !== $('q')){
      searchField.classList.remove('open');
    }
  }, 120);
}
if(searchField){
  searchField.addEventListener('click', e => {
    if(!searchField.classList.contains('open')){
      openSearch();
    }
  });
  $('q').addEventListener('focus', () => searchField.classList.add('open'));
  $('q').addEventListener('blur', maybeCloseSearch);
  $('q').addEventListener('keydown', e => {
    if(e.key === 'Escape'){
      $('q').value = '';
      renderLib();
      $('q').blur();
      searchField.classList.remove('open');
    }
  });
}
$('q').addEventListener('input', debounce(renderLib, 120));
$('qPaste').onclick = async e => {
  e.stopPropagation();
  openSearch();
  try{ $('q').value=await navigator.clipboard.readText(); renderLib(); }catch(err){ toast('Không đọc được clipboard'); }
};
document.querySelectorAll('[data-tab]').forEach(t=>t.onclick=()=>{
  tab=t.dataset.tab;
  document.querySelectorAll('[data-tab]').forEach(x=>{
    const on = x===t;
    x.classList.toggle('on', on);
    x.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  renderLib();
});

// Tạo UUID cố định theo tên + dung lượng để tránh trùng lặp giữa các thiết bị
async function deterministicBookId(name, size){
  const normName = String(name || '').normalize('NFC').trim();
  const raw = `${normName}|${size}`;
  if(crypto.subtle){
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
    const b = new Uint8Array(buf);
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    const h = [...b.slice(0,16)].map(x=>x.toString(16).padStart(2,'0')).join('');
    return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20,32)}`;
  }
  let h1 = 0x811c9dc5, h2 = 0x9e3779b9, h3 = 0x85ebca6b, h4 = 0xc2b2ae35;
  for(let i = 0; i < raw.length; i++){
    const c = raw.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
    h3 = Math.imul(h3 ^ (c << 3), 0xc2b2ae35) >>> 0;
    h4 = Math.imul(h4 ^ (c ^ 0x5a), 0x27d4eb2f) >>> 0;
  }
  const hex = [h1, h2, h3, h4].map(n => n.toString(16).padStart(8, '0')).join('');
  return `${hex.slice(0,8)}-${hex.slice(8,12)}-4${hex.slice(13,16)}-8${hex.slice(17,20)}-${hex.slice(20,32)}`;
}

// Thêm sách
async function addBlob(blob, fname, prog={}){
  let info;
  try{
    info = typeof parseEpubFast === 'function' ? await parseEpubFast(blob) : await parseEpub(await JSZip.loadAsync(blob));
  }
  catch(e){ throw new Error(`"${fname}" không phải EPUB hợp lệ (${e.message})`); }
  const cleanFname = fname.replace(/\.epub$/i,'').replace(/\s*\(\d+\)$/, '').trim();
  const name = (info.title || cleanFname).normalize('NFC').trim();
  const normKey = canonicalBookKey(name);
  const allLocal = await dbAll();
  const existing = allLocal.find(b => canonicalBookKey(b.name) === normKey);
  const cloudExisting = typeof cloudCatalog !== 'undefined' && Array.isArray(cloudCatalog)
    ? cloudCatalog.find(x => !x.deleted && canonicalBookKey(x.name) === normKey)
    : null;
  const id = existing?.id || cloudExisting?.id || await deterministicBookId(name, blob.size);
  const total = info.chapters.length;
  const isFullKw = COMPLETED_TITLE_RE.test(name);
  const now = Date.now();
  const cdnCover = typeof getCloudCoverUrl === 'function' ? getCloudCoverUrl(id, now) : null;
  const storableCover = info.cover ? await toStorableCover(info.cover) : null;
  const baseChapter = Math.max(prog.chapter ?? existing?.chapter ?? 0, cloudExisting?.chapter ?? 0);
  const useCloudScroll = cloudExisting && (cloudExisting.chapter || 0) >= baseChapter;
  const baseScroll = useCloudScroll ? (cloudExisting.scroll || 0) : (prog.scroll ?? existing?.scroll ?? 0);
  const meta = {
    id, name, size: blob.size,
    added: prog.added || existing?.added || cloudExisting?.added || now,
    opened: Math.max(prog.opened || 0, existing?.opened || 0, cloudExisting?.opened || 0) || now,
    cover: storableCover || cdnCover,
    total,
    chapter: Math.max(0, Math.min(baseChapter, total - 1)),
    scroll: baseScroll,
    completed: prog.completed ?? existing?.completed ?? cloudExisting?.completed ?? (isFullKw ? true : false),
    pinned: prog.pinned ?? existing?.pinned ?? cloudExisting?.pinned ?? false,
    archived: prog.archived ?? existing?.archived ?? cloudExisting?.archived ?? false,
    fileUpdatedAt: now,
    coverUpdatedAt: storableCover ? now : (cloudExisting?.coverUpdatedAt || 0),
    progressUpdatedAt: Math.max(prog.progressUpdatedAt || 0, cloudExisting?.progressUpdatedAt || 0) || now,
    updatedAt: Math.max(now, cloudExisting?.updatedAt || 0),
    localDownloaded: true
  };
  await idbPutFileLocal(id, blob);
  if(storableCover && typeof idbPutCoverLocal === 'function'){
    await idbPutCoverLocal(id, storableCover);
  }
  if(info.chapters && typeof idbPutTocLocal === 'function'){
    await idbPutTocLocal(id, info.chapters);
  }
  await idbPutMetaLocal(meta);
  if(coverUrls[id]?.startsWith('blob:')) URL.revokeObjectURL(coverUrls[id]);
  delete coverUrls[id];
  delete coverRefs[id];

  // Background Cloud Sync không chặn UI (đẩy ảnh bìa + file EPUB + metadata để mọi thiết bị đều có)
  (async () => {
    try{
      let uploadedCover = null;
      if(info.cover && typeof cloudSaveCover === 'function') uploadedCover = await cloudSaveCover(id, info.cover);
      if(typeof cloudSaveFile === 'function') await cloudSaveFile(id, blob);
      const finalCover = info.cover ? (uploadedCover ? (cdnCover || uploadedCover) : meta.cover) : (cdnCover || meta.cover);
      const cloudMeta = { ...meta, cover: finalCover };
      if(typeof cloudSaveMeta === 'function') await cloudSaveMeta(cloudMeta);
      if(typeof cloudCatalog !== 'undefined' && Array.isArray(cloudCatalog)){
        const idx = cloudCatalog.findIndex(x => x.id === id);
        const catItem = { ...meta, cover: finalCover };
        if(idx >= 0) cloudCatalog[idx] = catItem;
        else cloudCatalog.push(catItem);
        if(typeof saveCloudCatalogCache === 'function') saveCloudCatalogCache();
      }
      if(typeof getCloudStorageUsage === 'function') getCloudStorageUsage();
    }catch(err){}
  })();

  return id;
}
async function addFiles(files){
  busy(true,'Đang nhập sách...');
  let added = 0;
  for(const f of files){
    try{
      await addBlob(f, f.name);
      added++;
    }catch(e){ toast(e.message, 4000); }
  }
  busy(false);
  await refresh();
  if(added) toast(`Đã thêm ${added} cuốn sách vào tủ!`, 2200);
}
$('addFile').onclick=()=>$('file').click();
$('file').onchange=e=>{ addFiles([...e.target.files]); e.target.value=''; };
// Trạng thái mạng thông minh (Network Status Pill)
function updateNetStatus(){
  const pill = $('netPill');
  if(!pill) return;
  if(!navigator.onLine){
    pill.textContent = 'Chế độ đọc Offline';
    pill.className = 'net-pill';
    pill.classList.remove('hidden');
  } else {
    pill.textContent = 'Đã kết nối lại';
    pill.className = 'net-pill online';
    pill.classList.remove('hidden');
    setTimeout(() => { if(navigator.onLine) pill.classList.add('hidden'); }, 2200);
  }
}
window.addEventListener('online', updateNetStatus);
window.addEventListener('offline', updateNetStatus);
if(!navigator.onLine) updateNetStatus();

