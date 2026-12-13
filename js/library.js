/* ============ TỦ SÁCH ============ */
let books=[], tab='shelf', selectMode=false, currentSort=localStorage.getItem('ebh_sort') || 'default';
const selectedIds = new Set();
const coverUrls = {};
const coverRefs = {};
const coverFixing = new Set();
const coverRecovered = new Set();
let downloadedIds = new Set();
const downloadingIds = new Set();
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
        coverRefs[id] = storable;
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

async function ensureCover(b){
  if(isValidCover(b.cover)) return b.cover;
  try{
    const raw = await dbGetFile(b.id);
    const blob = typeof toZipBuffer === 'function' ? await toZipBuffer(raw) : raw;
    if(!blob) return null;
    const info = typeof parseEpubFast === 'function' ? await parseEpubFast(blob) : await parseEpub(await JSZip.loadAsync(blob));
    if(info.cover){
      const storable = await toStorableCover(info.cover);
      b.cover = storable || info.cover;
      await dbPutMeta(b).catch(()=>{});
      return b.cover;
    }
  }catch(e){}
  return null;
}

async function backfillMissingCovers(){
  for(const b of books){
    if(isValidCover(b.cover) || coverFixing.has(b.id)) continue;
    coverFixing.add(b.id);
    let hasFile = false;
    try{
      if(typeof dbGetCover === 'function'){
        const localCov = await dbGetCover(b.id);
        if(isValidCover(localCov)){
          const storable = await toStorableCover(localCov);
          b.cover = storable || localCov;
          coverRefs[b.id] = b.cover;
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
        coverRefs[b.id] = b.cover;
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
    if(currentSort === 'name'){
      return (a.name||'').localeCompare(b.name||'', 'vi', { sensitivity: 'base' });
    }
    if(currentSort === 'date'){
      return (b.added || 0) - (a.added || 0);
    }
    // 'default': tự sắp xếp theo lượt đọc gần đây nhất hoặc mới thêm
    return (b.opened || b.added || 0) - (a.opened || a.added || 0);
  });
}

async function refresh(){
  if(!localStorage.getItem('ebh_cleanup_bulk_v2')){
    try{
      const preAll = await dbAll();
      const validIds = new Set();
      for(const b of preAll){
        if(b && b.added >= 1797163880000 && b.added <= 1797163950000 && !b.opened && !b.localDownloaded){
          await idbDelLocal(b.id);
        } else if(b?.id){
          validIds.add(b.id);
        }
      }
      if(typeof dbGetFileKeys === 'function'){
        const fKeys = await dbGetFileKeys();
        for(const fk of fKeys){
          if(!validIds.has(fk)) await idbDelLocal(fk);
        }
      }
      localStorage.setItem('ebh_cleanup_bulk_v2', '1');
    }catch(e){}
  }
  const fileKeys = typeof dbGetFileKeys === 'function' ? await dbGetFileKeys() : [];
  downloadedIds = new Set(fileKeys);
  const all = await dbAll();
  const valid = [];
  for(const b of all){
    if(!downloadedIds.has(b.id)) continue;
    // Luôn ưu tiên nạp ảnh bìa gốc từ store 'covers' (chỉ chấp nhận dataURL hoặc Blob > 0 byte)
    if(!isValidCover(b.cover)){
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
    if(!b.cover && typeof getCloudCoverUrl === 'function'){
      b.cover = getCloudCoverUrl(b.id);
    }
    valid.push(b);
  }
  books = sortBooks(valid);
  renderLib();
  backfillMissingCovers();
  const pendingToast = sessionStorage.getItem('ebh_pending_toast');
  if(pendingToast){
    sessionStorage.removeItem('ebh_pending_toast');
    toast(pendingToast, 2200);
  }
}

async function downloadFromCloud(id){
  if(!id || downloadingIds.has(id)) return;
  const catalog = typeof cloudCatalog !== 'undefined' && Array.isArray(cloudCatalog) ? cloudCatalog : [];
  const cb = catalog.find(x => x.id === id);
  if(!cb) return;
  downloadingIds.add(id);
  renderLib();
  try{
    if(typeof cloudGetFile !== 'function') throw new Error('Không có kết nối Cloud');
    const fileRes = await cloudGetFile(id);
    const buf = typeof toZipBuffer === 'function' ? await toZipBuffer(fileRes?.data) : fileRes?.data;
    if(!buf) throw new Error('Không tải được file EPUB từ Cloud');
    await idbPutFileLocal(id, buf);
    let info = null;
    try{
      info = typeof parseEpubFast === 'function' ? await parseEpubFast(buf) : await parseEpub(await JSZip.loadAsync(buf));
    }catch(e){}
    let storableCover = null;
    if(info?.cover){
      storableCover = await toStorableCover(info.cover);
      if(storableCover && typeof idbPutCoverLocal === 'function') await idbPutCoverLocal(id, storableCover);
    }
    if(info?.chapters?.length && typeof idbPutTocLocal === 'function'){
      await idbPutTocLocal(id, info.chapters);
    }
    const now = Date.now();
    const meta = {
      ...cb,
      cover: storableCover || (typeof getCloudCoverUrl === 'function' ? getCloudCoverUrl(id) : cb.cover),
      total: info?.chapters?.length || cb.total || 0,
      size: buf.byteLength || cb.size || 0,
      added: cb.added || now,
      updatedAt: cb.updatedAt || now,
      localDownloaded: true
    };
    await idbPutMetaLocal(meta);
    toast(`Đã tải "${meta.name || 'sách'}" về Tủ sách offline!`, 2200);
  }catch(e){
    toast(e.message || 'Tải sách thất bại', 3000);
  }finally{
    downloadingIds.delete(id);
    await refresh();
  }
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

function updateShelfStatText(){
  const statText = $('shelfStatText');
  if(!statText) return;
  const kw=$('q').value.trim().toLowerCase();
  const totalBooks = books.length;
  if(!totalBooks){
    statText.innerHTML = `Chưa có sách nào trong tủ`;
  }else if(kw){
    const arr=books.filter(b=>(b.name||'').toLowerCase().includes(kw));
    statText.innerHTML = `Tìm thấy <b>${arr.length}</b> / <b>${totalBooks}</b> cuốn sách`;
  }else{
    const doneCount = books.filter(b => /(?:^|[\[( -_])(full|hoàn|trọn bộ|toàn tập)(?:$|[\]) -_])/i.test(b.name||'')).length;
    statText.innerHTML = `Tổng số <b>${totalBooks}</b> cuốn sách (${doneCount} hoàn thành)`;
  }
}

function renderLib(){
  const list=$('list');
  const totalBooks = books.length;
  const catalog = typeof cloudCatalog !== 'undefined' && Array.isArray(cloudCatalog) ? cloudCatalog : [];
  if($('shelfCount')) $('shelfCount').textContent = totalBooks;
  if($('storeCount')) $('storeCount').textContent = catalog.length;
  const statEl = $('shelfStat');

  if(tab==='notes'){
    if(selectMode) exitSelectMode();
    if(statEl) statEl.classList.add('hidden');
    list.innerHTML=`<div class="empty">${ic('file')}<div><b style="color:var(--text)">Ghi chú</b><br>Tính năng sẽ được bổ sung sau.</div></div>`;
    return;
  }

  if(tab==='store'){
    if(selectMode) exitSelectMode();
    updateSelBar([]);
    if(statEl) statEl.classList.remove('hidden');
    const kw=$('q').value.trim().toLowerCase();
    const sorted = sortBooks(catalog);
    const arr = sorted.filter(b=>(b.name||'').toLowerCase().includes(kw));
    const statText = $('shelfStatText');
    if(statText){
      const dlCount = catalog.filter(b => downloadedIds.has(b.id)).length;
      if(!navigator.onLine && !catalog.length){
        statText.innerHTML = 'Đang ngoại tuyến — không tải được Thư viện Cloud';
      }else if(!catalog.length && (typeof cloudLoaded === 'undefined' || !cloudLoaded)){
        statText.innerHTML = 'Đang tải Thư viện Cloud...';
      }else if(kw){
        statText.innerHTML = `Tìm thấy <b>${arr.length}</b> / <b>${catalog.length}</b> cuốn trong Thư viện`;
      }else{
        statText.innerHTML = `Thư viện Cloud: <b>${catalog.length}</b> cuốn (<b>${dlCount}</b> đã tải về máy)`;
      }
    }
    if(!arr.length){
      let msg = 'Thư viện Cloud trống.<br>Thêm file EPUB từ máy để đồng bộ lên Cloud.';
      if(!navigator.onLine && !catalog.length) msg = 'Đang ngoại tuyến.<br>Kết nối mạng để xem sách trên Thư viện Cloud.';
      else if(!catalog.length && (typeof cloudLoaded === 'undefined' || !cloudLoaded)) msg = 'Đang tải danh sách sách từ Cloud...';
      else if(kw) msg = 'Không tìm thấy sách nào trong Thư viện.';
      list.innerHTML=`<div class="empty">${ic('lib')}<div>${msg}</div></div>`;
      return;
    }
    list.innerHTML = arr.map(b=>{
      const name = b.name || 'Không tên';
      const covSrc = typeof getCloudCoverUrl === 'function' ? getCloudCoverUrl(b.id) : (b.cover || '');
      const cv = covSrc ?
        `<img class="lazy-cov" data-bid="${b.id}" data-src="${covSrc}" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3C/svg%3E" alt="">`
        : esc([...name][0]?.toUpperCase()||'?');
      const isDone = /(?:^|[\[( -_])(full|hoàn|trọn bộ|toàn tập)(?:$|[\]) -_])/i.test(name);
      const isDl = downloadedIds.has(b.id);
      const isLoading = downloadingIds.has(b.id);
      const btnHtml = isLoading
        ? `<button class="dl-btn loading" disabled>Đang tải...</button>`
        : isDl
          ? `<button class="dl-btn done" data-act="open">${ic('check', 13)}<span>Đã tải</span></button>`
          : `<button class="dl-btn" data-act="dl">${ic('download', 13)}<span>Tải về</span></button>`;
      const ch = b.chapter || 0;
      const pct = b.total ? Math.round((ch+1)/b.total*100) : 0;
      const progHtml = ch > 0
        ? `<div class="prog"><div class="bar"><i style="width:${pct}%"></i></div><span>Ch.${ch+1} / ${b.total||0}</span></div>`
        : `<div class="prog"><span>${b.total||0} chương</span></div>`;
      return `<div class="book" data-id="${b.id}" data-store="1">
        <div class="cover">${cv}</div>
        <div class="binfo">
          <div class="bname-row">
            <div class="bname">${esc(name)}</div>
            ${btnHtml}
          </div>
          <div class="meta"><span class="badge ${isDone?'done':'doing'}">${isDone?'Đã hoàn thành':'Chưa hoàn thành'}</span><span>${ago(b.added||Date.now())} · ${fmtSize(b.size||0)}</span></div>
          ${progHtml}
        </div>
        <div class="swipe-actions">
          <button class="swipe-btn del" data-act="cloud-del" aria-label="Xóa Cloud">${ic('x')}<span>Xóa Cloud</span></button>
        </div>
      </div>`;
    }).join('');
    initCoverObserver();
    return;
  }

  if(statEl) statEl.classList.remove('hidden');

  const kw=$('q').value.trim().toLowerCase();
  const arr=books.filter(b=>(b.name||'').toLowerCase().includes(kw));
  updateShelfStatText();

  if(!arr.length){
    if(selectMode && !books.length) exitSelectMode();
    updateSelBar(arr);
    list.innerHTML=`<div class="empty">${ic('book')}<div>${kw?'Không tìm thấy sách nào.':'Tủ sách trống.<br>Nhấn nút thêm file để nhập EPUB.'}</div></div>`; return;
  }
  updateSelBar(arr);
  const activeArr = kw ? arr : arr.filter(b => !b.archived);
  const archivedArr = kw ? [] : arr.filter(b => b.archived);
  const renderShelfCard = b => {
    if(coverRefs[b.id] !== b.cover){
      const oldUrl = coverUrls[b.id];
      if(oldUrl?.startsWith('blob:')) setTimeout(() => URL.revokeObjectURL(oldUrl), 1500);
      delete coverUrls[b.id];
      coverRefs[b.id] = b.cover;
      if(b.cover instanceof Blob && b.cover.size > 0) coverUrls[b.id]=URL.createObjectURL(b.cover);
      else if(typeof b.cover==='string' && (b.cover.startsWith('data:') || b.cover.startsWith('http'))) coverUrls[b.id]=b.cover;
    }
    const name = b.name || 'Không tên';
    const ch = b.chapter || 0;
    const cv = coverUrls[b.id] ?
      `<img class="lazy-cov" data-bid="${b.id}" data-src="${coverUrls[b.id]}" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3C/svg%3E" alt="">`
      : esc([...name][0]?.toUpperCase()||'?');
    const pct = b.total ? Math.round((ch+1)/b.total*100) : 0;
    const isDone = /(?:^|[\[( -_])(full|hoàn|trọn bộ|toàn tập)(?:$|[\]) -_])/i.test(name);
    const isSel = selectMode && selectedIds.has(b.id);
    const chk = selectMode ? `<div class="chk">${isSel?ic('check'):''}</div>` : '';
    const isPinned = !!b.pinned;
    const pinTag = isPinned ? `<span class="pin-tag" title="Đã ghim">${ic('pinFill', 12)}</span>` : '';
    return `<div class="book${isSel?' selected':''}${isPinned?' pinned':''}" data-id="${b.id}">
      ${chk}
      <div class="cover">${cv}</div>
      <div class="binfo">
        <div class="bname-row">
          <div class="bname">${pinTag}${esc(name)}</div>
          <button class="more-btn" data-act="menu" title="Tùy chọn" aria-label="Tùy chọn">${ic('dots', 16)}</button>
        </div>
        <div class="meta"><span class="badge ${isDone?'done':'doing'}">${isDone?'Đã hoàn thành':'Chưa hoàn thành'}</span><span>${ago(b.added||Date.now())} · ${fmtSize(b.size||0)}</span></div>
        <div class="prog"><div class="bar"><i style="width:${pct}%"></i></div><span>Ch.${ch+1} / ${b.total||0}</span></div>
      </div>
      <div class="swipe-actions">
        <button class="swipe-btn pin" data-act="pin" aria-label="${isPinned?'Bỏ ghim':'Ghim'}">${ic(isPinned?'pinFill':'pin')}<span>${isPinned?'Bỏ ghim':'Ghim'}</span></button>
        <button class="swipe-btn del" data-act="del" aria-label="Xóa">${ic('x')}<span>Xóa</span></button>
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

// Vuốt trái trên sách để hiển thị nút xóa (Swipe to delete)
let swipeRow = null, swipeX = 0, swipeY = 0, activeSwiped = null;

$('list').addEventListener('touchstart', e => {
  if(selectMode) return;
  const row = e.target.closest('.book');
  if(!row || e.target.closest('button, .badge')) return;
  if(activeSwiped && activeSwiped !== row){
    activeSwiped.style.transform = '';
    activeSwiped.classList.remove('swiped');
    activeSwiped = null;
  }
  swipeRow = row;
  swipeX = e.touches[0].clientX;
  swipeY = e.touches[0].clientY;
}, { passive: true });

$('list').addEventListener('touchmove', e => {
  if(!swipeRow) return;
  const dx = e.touches[0].clientX - swipeX;
  const dy = e.touches[0].clientY - swipeY;
  if(Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10){
    swipeRow = null;
    return;
  }
  if(dx < 0 && dx > -160){
    swipeRow.style.transform = `translateX(${dx}px)`;
  }
}, { passive: true });

$('list').addEventListener('touchend', e => {
  if(!swipeRow) return;
  const row = swipeRow;
  swipeRow = null;
  const dx = e.changedTouches[0].clientX - swipeX;
  if(dx < -55){
    row.style.transform = 'translateX(-140px)';
    row.classList.add('swiped');
    activeSwiped = row;
  } else {
    row.style.transform = '';
    row.classList.remove('swiped');
    if(activeSwiped === row) activeSwiped = null;
  }
}, { passive: true });

$('list').addEventListener('click', async e=>{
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
  if(activeSwiped && activeSwiped === row && !act){
    activeSwiped.style.transform = '';
    activeSwiped.classList.remove('swiped');
    activeSwiped = null;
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
    const kw=$('q').value.trim().toLowerCase();
    const arr=books.filter(b=>(b.name||'').toLowerCase().includes(kw));
    updateSelBar(arr);
    return;
  }
  if(act==='pin'){
    e.stopPropagation();
    const b=books.find(x=>x.id===id);
    if(b){
      b.pinned = !b.pinned;
      await dbPutMeta(b);
      books = sortBooks(books);
      renderLib();
      toast(b.pinned ? 'Đã ghim lên đầu' : 'Đã bỏ ghim', 1400);
    }
    return;
  }
  if(act==='dl'){
    e.stopPropagation();
    downloadFromCloud(id);
    return;
  }
  if(act==='open'){
    e.stopPropagation();
    openBook(id, false);
    return;
  }
  if(act==='cloud-del'){
    e.stopPropagation();
    const b = (typeof cloudCatalog !== 'undefined' ? cloudCatalog.find(x=>x.id===id) : null) || books.find(x=>x.id===id);
    if(confirm(`Xóa vĩnh viễn "${b?.name||'sách này'}" khỏi Thư viện Cloud?`)){
      busy(true, 'Đang xóa khỏi Cloud...');
      await dbDel(id);
      if(typeof cloudCatalog !== 'undefined' && Array.isArray(cloudCatalog)){
        cloudCatalog = cloudCatalog.filter(x => x.id !== id);
        if(typeof saveCloudCatalogCache === 'function') saveCloudCatalogCache();
      }
      if(coverUrls[id]?.startsWith('blob:')) URL.revokeObjectURL(coverUrls[id]);
      delete coverUrls[id];
      busy(false);
      toast(`Đã xóa "${b?.name||'sách'}" khỏi Cloud`, 2000);
      await refresh();
    }
    return;
  }
  if(row.dataset.store === '1'){
    if(downloadedIds.has(id)) openBook(id, false);
    else downloadFromCloud(id);
    return;
  }
  if(act==='del'){
    const b=books.find(x=>x.id===id);
    if(confirm(`Gỡ "${b?.name||'sách này'}" khỏi Tủ sách offline?\n(Sách vẫn còn trên Thư viện để tải lại sau.)`)){
      await idbDelLocal(id);
      if(coverUrls[id]?.startsWith('blob:')) URL.revokeObjectURL(coverUrls[id]);
      delete coverUrls[id];
      toast(`Đã gỡ "${b?.name||'sách'}" khỏi Tủ sách offline`, 2000);
      await refresh();
    }
  } else openBook(id, act==='tts');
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
    if(confirm(`Gỡ "${b.name||'sách này'}" khỏi Tủ sách offline?\n(Sách vẫn còn trên Thư viện để tải lại sau.)`)){
      await idbDelLocal(id);
      if(coverUrls[id]?.startsWith('blob:')) URL.revokeObjectURL(coverUrls[id]);
      delete coverUrls[id];
      toast(`Đã gỡ "${b.name||'sách'}" khỏi Tủ sách offline`, 2000);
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
  if(!confirm(`Gỡ ${ids.length} sách đã chọn khỏi Tủ sách offline?\n(Sách vẫn còn trên Thư viện để tải lại sau.)`)) return;
  busy(true, `Đang gỡ ${ids.length} sách...`);
  for(const id of ids){
    await idbDelLocal(id);
    if(coverUrls[id]?.startsWith('blob:')) URL.revokeObjectURL(coverUrls[id]);
    delete coverUrls[id];
  }
  exitSelectMode();
  busy(false);
  toast(`Đã gỡ ${ids.length} sách khỏi Tủ sách offline`, 2000);
  await refresh();
};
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
$('q').addEventListener('input', renderLib);
$('qPaste').onclick = async e => {
  e.stopPropagation();
  openSearch();
  try{ $('q').value=await navigator.clipboard.readText(); renderLib(); }catch(err){ toast('Không đọc được clipboard'); }
};
document.querySelectorAll('[data-tab]').forEach(t=>t.onclick=()=>{
  tab=t.dataset.tab; document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('on',x===t)); renderLib();
  if(tab==='store' && typeof syncWithCloud === 'function') syncWithCloud();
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
  let info;
  try{
    info = typeof parseEpubFast === 'function' ? await parseEpubFast(blob) : await parseEpub(await JSZip.loadAsync(blob));
  }
  catch(e){ throw new Error(`"${fname}" không phải EPUB hợp lệ (${e.message})`); }
  const name = info.title || fname.replace(/\.epub$/i,'');
  const existing = (await dbAll()).find(b => b.name === name && b.size === blob.size);
  const id = existing ? existing.id : await deterministicBookId(name, blob.size);
  const total = info.chapters.length;
  const isFullKw = /(?:^|[\[( -_])(full|hoàn|trọn bộ|toàn tập)(?:$|[\]) -_])/i.test(name);
  const now = Date.now();
  const cdnCover = typeof getCloudCoverUrl === 'function' ? getCloudCoverUrl(id) : null;
  const storableCover = info.cover ? await toStorableCover(info.cover) : null;
  const meta = {
    id, name, size: blob.size,
    added: prog.added || existing?.added || now,
    opened: prog.opened ?? existing?.opened,
    cover: storableCover || cdnCover,
    total,
    chapter: Math.min(prog.chapter ?? existing?.chapter ?? 0, total-1),
    scroll: prog.scroll ?? existing?.scroll ?? 0,
    completed: prog.completed ?? existing?.completed ?? (isFullKw ? true : false),
    fileUpdatedAt: now,
    coverUpdatedAt: storableCover ? now : 0,
    progressUpdatedAt: prog.progressUpdatedAt || now,
    updatedAt: now,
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

  // Background Cloud Sync không chặn UI
  (async () => {
    try{
      if(info.cover && typeof cloudSaveCover === 'function') await cloudSaveCover(id, info.cover);
      if(typeof cloudSaveFile === 'function') await cloudSaveFile(id, blob);
      if(typeof cloudSaveMeta === 'function') await cloudSaveMeta(meta);
      if(typeof cloudCatalog !== 'undefined' && Array.isArray(cloudCatalog)){
        const idx = cloudCatalog.findIndex(x => x.id === id);
        const catItem = { ...meta, cover: cdnCover || meta.cover };
        if(idx >= 0) cloudCatalog[idx] = catItem;
        else cloudCatalog.push(catItem);
        if(typeof saveCloudCatalogCache === 'function') saveCloudCatalogCache();
      }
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
  if(added){
    sessionStorage.setItem('ebh_pending_toast', `Đã thêm ${added} cuốn sách vào tủ!`);
    location.reload();
  } else {
    await refresh();
  }
}
$('addFile').onclick=()=>$('file').click();
$('file').onchange=e=>{ addFiles([...e.target.files]); e.target.value=''; };
// Bộ lọc sắp xếp (Mặc định, Tên, Ngày thêm)
function updateSortMenuUI(){
  const menu = $('sortFilterMenu');
  if(!menu) return;
  menu.querySelectorAll('button[data-sort]').forEach(btn => {
    const isCur = btn.dataset.sort === currentSort;
    btn.classList.toggle('cur', isCur);
    const ck = btn.querySelector('.pop-ck');
    if(ck) ck.innerHTML = isCur ? ic('check') : '';
  });
}
$('sortFilterBtn').onclick = e => {
  e.stopPropagation();
  updateSortMenuUI();
  $('sortFilterMenu').classList.toggle('hidden');
};
$('sortFilterMenu').addEventListener('click', e => {
  const btn = e.target.closest('button[data-sort]');
  if(!btn) return;
  const sort = btn.dataset.sort;
  currentSort = sort;
  localStorage.setItem('ebh_sort', sort);
  updateSortMenuUI();
  $('sortFilterMenu').classList.add('hidden');
  books = sortBooks(books);
  renderLib();
  const sortNames = { default: 'Mặc định (Đọc gần đây)', name: 'Tên sách (A → Z)', date: 'Ngày thêm mới nhất' };
  toast(`Sắp xếp: ${sortNames[sort] || sort}`, 1400);
});
document.addEventListener('click', e => {
  if(!e.target.closest('#sortFilterMenu, #sortFilterBtn')){
    $('sortFilterMenu')?.classList.add('hidden');
  }
});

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

