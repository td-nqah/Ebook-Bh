/* ============ Supabase Shared Cloud Sync ============ */
const SUPABASE_URL = 'https://ylqrqgmeehbwfaticdyl.supabase.co';
const SUPABASE_KEY = 'sb_publishable_tIa-8qUDYfz-YcbT53Acgg_6mjEvvmQ';

const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

// URL CDN ảnh bìa trực tiếp từ Supabase Storage (kèm ?t= để phá cache khi đổi bìa)
function getCloudCoverUrl(id, v){
  return `${SUPABASE_URL}/storage/v1/object/public/epubs/covers/${id}.jpg${v ? `?t=${v}` : ''}`;
}

async function cloudSaveCover(id, blob){
  if(!sb || !id || !blob) return null;
  try{
    let uploadBlob = blob;
    if(blob instanceof Blob && blob.size > 250000){
      const comp = await compressCover(blob);
      if(comp) uploadBlob = await dataUrlToBlob(comp);
    }
    const { error } = await sb.storage.from('epubs').upload(`covers/${id}.jpg`, uploadBlob, {
      upsert: true,
      contentType: uploadBlob.type || 'image/jpeg'
    });
    if(!error) return getCloudCoverUrl(id);
    console.warn('Supabase upload cover error:', error);
  }catch(e){
    console.warn('Supabase upload cover error:', e);
  }
  return null;
}

function compressCover(blob){
  return new Promise(res => {
    if(!(blob instanceof Blob)) return res(null);
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      try{
        const maxW = 320;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        res(c.toDataURL('image/jpeg', 0.82));
      }catch(e){
        URL.revokeObjectURL(url);
        blobToDataUrl(blob).then(res);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      blobToDataUrl(blob).then(res);
    };
    img.src = url;
  });
}

function blobToDataUrl(blob){
  return new Promise(res => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = () => res(null);
    r.readAsDataURL(blob);
  });
}

function dataUrlToBlob(url){
  try{
    const [hdr, b64] = url.split(',');
    const mime = (hdr.match(/:(.*?);/) || [])[1] || 'image/jpeg';
    const bin = atob(b64);
    const u8 = new Uint8Array(bin.length);
    for(let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return Promise.resolve(new Blob([u8], { type: mime }));
  }catch(e){ return Promise.resolve(null); }
}

async function cloudSaveMeta(meta){
  if(!sb || !meta || !meta.id) return;
  try{
    const clean = { ...meta };
    // Nếu cover là Blob, tải ngầm lên Supabase Storage CDN và lưu đường link CDN
    if(clean.cover instanceof Blob){
      try{
        if(typeof idbPutCoverLocal === 'function') await idbPutCoverLocal(clean.id, clean.cover);
      }catch(e){}
      const cdnUrl = await cloudSaveCover(clean.id, clean.cover);
      clean.cover = getCloudCoverUrl(clean.id, clean.coverUpdatedAt);
    }else if(typeof clean.cover === 'string' && clean.cover.startsWith('data:')){
      // Nếu là dataURL, cố gắng đẩy lên CDN để siêu nhẹ
      const blob = await dataUrlToBlob(clean.cover);
      if(blob){
        try{
          if(typeof idbPutCoverLocal === 'function') await idbPutCoverLocal(clean.id, blob);
        }catch(e){}
        const cdnUrl = await cloudSaveCover(clean.id, blob);
        if(cdnUrl) clean.cover = getCloudCoverUrl(clean.id, clean.coverUpdatedAt);
      }
    }
    // Không ghi đè cover null lên Cloud nếu Cloud đang có ảnh bìa
    if(!clean.cover){
      try{
        const { data: cur } = await sb.from('books').select('data').eq('id', clean.id).single();
        if(cur?.data?.cover) clean.cover = cur.data.cover;
        else clean.cover = getCloudCoverUrl(clean.id);
      }catch(e){}
    }
    const updated_at = clean.updatedAt || Date.now();
    clean.updatedAt = updated_at;
    const { error } = await sb.from('books').upsert({ id: clean.id, data: clean, updated_at });
    if(error) console.warn('Supabase save meta error:', error);
  }catch(e){
    console.warn('Supabase save meta error:', e);
  }
}

async function cloudDeleteBook(id){
  if(!sb || !id) return;
  try{
    const deletedAt = Date.now();
    await sb.storage.from('epubs').remove([`${id}.epub`, `covers/${id}.jpg`]);
    const { error } = await sb.from('books').upsert({
      id,
      data: { id, deleted: true, updatedAt: deletedAt },
      updated_at: deletedAt
    });
    if(error) console.warn('Supabase delete tombstone error:', error);
  }catch(e){
    console.warn('Supabase delete error:', e);
  }
}

async function cloudSaveFile(id, blob){
  if(!sb || !id || !blob) return;
  try{
    const uploadData = (blob instanceof ArrayBuffer || ArrayBuffer.isView(blob))
      ? new Blob([blob], { type: 'application/epub+zip' })
      : blob;
    const { error } = await sb.storage.from('epubs').upload(`${id}.epub`, uploadData, {
      upsert: true,
      contentType: 'application/epub+zip'
    });
    if(error) console.warn('Supabase upload error:', error);
  }catch(e){
    console.warn('Supabase upload error:', e);
  }
}

async function cloudGetFile(id){
  if(!navigator.onLine) return { data: null, status: 'offline' };
  if(!sb || !id) return { data: null, status: 'no_client' };
  try{
    const { data, error } = await sb.storage.from('epubs').download(`${id}.epub`);
    if(error){
      const is404 = error.status === 404 || error.statusCode === '404' || /not found/i.test(error.message || '');
      return { data: null, status: is404 ? 'not_found' : 'network_error', error };
    }
    if(!data) return { data: null, status: 'not_found' };
    return { data, status: 'ok' };
  }catch(e){
    return { data: null, status: 'network_error', error: e };
  }
}

// Lưu tiến độ đọc riêng biệt (KHÔNG upload EPUB, KHÔNG upload bìa)
async function cloudSaveProgress(id, chapter, scroll, progressUpdatedAt){
  if(!sb || !id) return;
  try{
    const { data: cur } = await sb.from('books').select('data').eq('id', id).single();
    if(cur?.data){
      const data = { ...cur.data, chapter, scroll, progressUpdatedAt, opened: progressUpdatedAt, updatedAt: progressUpdatedAt };
      await sb.from('books').upsert({ id, data, updated_at: progressUpdatedAt });
    }
  }catch(e){
    console.warn('Supabase save progress error:', e);
  }
}

let syncing = false;
let lastSyncAt = 0;
let cloudCatalog = [];
let cloudLoaded = false;
try {
  const cachedCat = JSON.parse(localStorage.getItem('ebh_cloud_catalog') || '[]');
  if (Array.isArray(cachedCat)) cloudCatalog = cachedCat;
} catch (e) {}

function saveCloudCatalogCache() {
  try {
    const slim = cloudCatalog.map(b => ({
      id: b.id, name: b.name, size: b.size, total: b.total,
      added: b.added, updatedAt: b.updatedAt, opened: b.opened,
      chapter: b.chapter, scroll: b.scroll, completed: b.completed,
      cover: getCloudCoverUrl(b.id)
    }));
    localStorage.setItem('ebh_cloud_catalog', JSON.stringify(slim));
  } catch (e) {}
}

/* Đồng bộ 2 chiều với kho sách chung trên Supabase (chỉ đồng bộ tiến độ sách đã tải offline, không tự tải file nền) */
async function syncWithCloud(){
  if(!sb || syncing) return;
  syncing = true;
  try{
    const { data: rows, error } = await sb.from('books').select('*');
    if(error) throw error;

    const cloudBooks = {};
    const nextCatalog = [];
    for(const r of (rows || [])){
      if(r?.data){
        const item = { ...r.data, updatedAt: r.data.updatedAt || r.updated_at || 0 };
        cloudBooks[r.id] = item;
        if(!item.deleted){
          nextCatalog.push({
            ...item,
            cover: (typeof item.cover === 'string' && item.cover.startsWith('http')) ? item.cover : getCloudCoverUrl(r.id)
          });
        }
      }
    }
    cloudCatalog = nextCatalog;
    cloudLoaded = true;
    saveCloudCatalogCache();

    const localBooks = await dbAll();
    const localMap = {};
    for(const b of localBooks) localMap[b.id] = b;

    // Lấy toàn bộ danh sách key file có sẵn bằng 1 câu truy vấn getAllKeys() duy nhất
    const localFileKeySet = new Set(typeof dbGetFileKeys === 'function' ? await dbGetFileKeys() : []);
    let metaChanged = false;

    // 1. Đồng bộ metadata/tiến độ từ Cloud về CHỈ cho những sách đã tải file offline trên máy
    for(const id of Object.keys(cloudBooks)){
      const cb = cloudBooks[id];
      const lb = localMap[id];
      const hasLocalFile = localFileKeySet.has(id);
      if(cb.deleted){
        const reAdded = lb && hasLocalFile && (lb.added || 0) > (cb.updatedAt || 0);
        if(lb && (!reAdded || (cb.updatedAt || 0) >= (lb.updatedAt || 0))){
          await idbDelLocal(id);
          delete localMap[id];
          metaChanged = true;
        }
        continue;
      }
      if(!hasLocalFile) continue;
      // Hòa giải xung đột Whispersync: ưu tiên chương đọc xa hơn, timestamp/lượt mở/ảnh bìa mới hơn, và giữ ngày thêm gốc
      const cloudFurther = (cb.chapter || 0) > (lb?.chapter || 0);
      const cloudNewer = (cb.updatedAt || 0) > (lb?.updatedAt || 0);
      const cloudOpenedNewer = (cb.opened || 0) > (lb?.opened || 0);
      const cloudCoverNewer = (cb.coverUpdatedAt || 0) > (lb?.coverUpdatedAt || 0);
      const cloudEarlierAdded = !!(cb.added && lb?.added && cb.added < lb.added);
      if(!lb || cloudFurther || cloudNewer || cloudOpenedNewer || cloudCoverNewer || cloudEarlierAdded){
        metaChanged = true;
        const merged = { ...(lb || {}), ...cb };
        if(lb && !cloudFurther && !cloudNewer){
          merged.chapter = lb.chapter;
          merged.scroll = lb.scroll;
          merged.pinned = lb.pinned;
          merged.archived = lb.archived;
          merged.updatedAt = Math.max(lb.updatedAt || 0, cb.updatedAt || 0);
        }
        merged.opened = Math.max(lb?.opened || 0, cb.opened || 0);
        if(lb?.added && cb.added) merged.added = Math.min(lb.added, cb.added);
        if(cloudCoverNewer){
          merged.coverUpdatedAt = cb.coverUpdatedAt;
          merged.cover = getCloudCoverUrl(id, cb.coverUpdatedAt);
          try{ await idb('covers', 'readwrite', s => s.delete(id)); }catch(e){}
          if(typeof coverRefs !== 'undefined') delete coverRefs[id];
          if(typeof coverUrls !== 'undefined') delete coverUrls[id];
        } else if(typeof merged.cover === 'string' && merged.cover.startsWith('data:')){
          const blob = await dataUrlToBlob(merged.cover);
          if(blob && typeof idbPutCoverLocal === 'function') await idbPutCoverLocal(id, blob);
          merged.cover = blob || merged.cover;
        }else if(typeof merged.cover === 'string' && merged.cover.startsWith('http')){
          merged.cover = getCloudCoverUrl(id, merged.coverUpdatedAt);
        }else if(!(merged.cover instanceof Blob)){
          merged.cover = null;
        }
        if(!merged.cover && (lb?.cover || coverRefs[id])) merged.cover = lb?.cover || coverRefs[id];
        if(!merged.cover) merged.cover = getCloudCoverUrl(id, merged.coverUpdatedAt);
        await idbPutMetaLocal(merged);
        localMap[id] = merged;
      }
    }

    // Làm mới giao diện
    if(metaChanged && typeof refresh === 'function') await refresh();
    else if(typeof renderLib === 'function') renderLib();

    // 2. Đẩy metadata/tiến độ local lên Cloud nếu Cloud chưa có hoặc local mới hơn (không upload ruột .epub nặng)
    let catalogDirty = false;
    for(const lb of localBooks){
      if(!localMap[lb.id]) continue;
      const cb = cloudBooks[lb.id];
      if(cb?.deleted){
        const reAdded = localFileKeySet.has(lb.id) && (lb.added || 0) > (cb.updatedAt || 0);
        if(!reAdded) continue;
      }
      const curLocal = localMap[lb.id];
      const needMetaUpload = !cb || ((curLocal.updatedAt || 0) > (cb.updatedAt || 0)) || ((curLocal.chapter || 0) > (cb.chapter || 0)) || ((curLocal.opened || 0) > (cb.opened || 0)) || ((curLocal.coverUpdatedAt || 0) > (cb.coverUpdatedAt || 0)) || (curLocal.added && cb.added && curLocal.added < cb.added);
      if(needMetaUpload){
        await cloudSaveMeta(curLocal);
        const idx = cloudCatalog.findIndex(x => x.id === curLocal.id);
        const catItem = { ...curLocal, cover: getCloudCoverUrl(curLocal.id) };
        if(idx >= 0) cloudCatalog[idx] = catItem;
        else cloudCatalog.push(catItem);
        catalogDirty = true;
      }
    }
    if(catalogDirty){
      saveCloudCatalogCache();
      if(typeof renderLib === 'function') renderLib();
    }

    lastSyncAt = Date.now();
  }catch(e){
    console.warn('Supabase sync error:', e);
  }finally{
    syncing = false;
  }
}

/* ============ Supabase Realtime Multi-device Sync ============ */
let rtChannel = null;
function initRealtimeSync(){
  if(!sb || !sb.channel || rtChannel) return;
  try{
    rtChannel = sb.channel('public:books')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'books' }, async (payload) => {
        handleRealtimeChange(payload);
      })
      .subscribe();
  }catch(e){
    console.warn('Realtime init error:', e);
  }
}

async function handleRealtimeChange(payload){
  try{
    const { eventType, new: newRow, old: oldRow } = payload;
    if(eventType === 'DELETE'){
      const id = oldRow?.id;
      if(id){
        cloudCatalog = cloudCatalog.filter(x => x.id !== id);
        saveCloudCatalogCache();
        await idbDelLocal(id);
        if(typeof refresh === 'function') refresh();
      }
      return;
    }
    const remote = newRow?.data;
    if(!remote || !remote.id) return;
    if(remote.deleted){
      cloudCatalog = cloudCatalog.filter(x => x.id !== remote.id);
      saveCloudCatalogCache();
      await idbDelLocal(remote.id);
      if(typeof refresh === 'function') refresh();
      return;
    }

    // Cập nhật danh mục Thư viện Cloud
    const catIdx = cloudCatalog.findIndex(x => x.id === remote.id);
    const catItem = { ...remote, cover: getCloudCoverUrl(remote.id) };
    if(catIdx >= 0) cloudCatalog[catIdx] = catItem;
    else cloudCatalog.push(catItem);
    saveCloudCatalogCache();

    // Xử lý Whispersync khi đang mở đọc truyện này
    if(typeof R !== 'undefined' && R && R.meta && R.meta.id === remote.id){
      const remoteCh = remote.chapter || 0;
      const remoteScroll = remote.scroll || 0;
      const remoteTime = remote.updatedAt || 0;
      const localTime = R.meta.opened || 0;
      if(remoteCh > R.idx || (remoteCh === R.idx && remoteTime > localTime && Math.abs(remoteScroll - (typeof getReadScroll === 'function' ? getReadScroll() : 0)) > 200)){
        if(typeof toast === 'function') toast(`Đồng bộ từ thiết bị khác: Chương ${remoteCh + 1}`, 2200);
        R.meta.chapter = remoteCh;
        R.meta.scroll = remoteScroll;
        await idbPutMetaLocal(remote);
        if(typeof showChapter === 'function') showChapter(remoteCh, remoteScroll, true);
        return;
      }
    }

    // Chỉ cập nhật metadata local nếu sách đã được tải offline trên máy
    const hasLocalFile = !!(await dbGetFile(remote.id));
    if(hasLocalFile){
      const localBooks = await dbAll();
      const local = localBooks.find(b => b.id === remote.id);
      if(!local || (remote.updatedAt || 0) > (local.updatedAt || 0) || (remote.chapter || 0) > (local.chapter || 0)){
        if(typeof remote.cover === 'string' && remote.cover.startsWith('data:')){
          const blob = await dataUrlToBlob(remote.cover);
          if(blob && typeof idbPutCoverLocal === 'function') await idbPutCoverLocal(remote.id, blob);
          remote.cover = blob || remote.cover;
        }
        if(!remote.cover && (local?.cover || coverRefs[remote.id])) remote.cover = local?.cover || coverRefs[remote.id];
        if(!remote.cover) remote.cover = getCloudCoverUrl(remote.id);
        await idbPutMetaLocal(remote);
        if(typeof refresh === 'function') refresh();
      }
    } else if(typeof renderLib === 'function'){
      renderLib();
    }
  }catch(e){
    console.warn('Realtime change error:', e);
  }
}

const SUPABASE_STORAGE_LIMIT = 1024 * 1024 * 1024; // 1 GB Free Tier
let cloudStorageStats = null;
let scanningStorage = false;
try {
  const cachedSt = JSON.parse(localStorage.getItem('ebh_cloud_storage') || 'null');
  if (cachedSt && typeof cachedSt.usedBytes === 'number') cloudStorageStats = cachedSt;
} catch (e) {}

async function getCloudStorageUsage() {
  if (!sb || scanningStorage) return cloudStorageStats;
  scanningStorage = true;
  try {
    const listAll = async (prefix) => {
      const { data, error } = await sb.storage.from('epubs').list(prefix, { limit: 1000 });
      if (error) throw error;
      return data || [];
    };
    const [rootFiles, coverFiles] = await Promise.all([listAll(''), listAll('covers')]);
    let epubBytes = 0, coverBytes = 0, fileCount = 0;
    for (const f of rootFiles) {
      if (f?.metadata && typeof f.metadata.size === 'number') {
        epubBytes += f.metadata.size;
        fileCount++;
      }
    }
    for (const f of coverFiles) {
      if (f?.metadata && typeof f.metadata.size === 'number') {
        coverBytes += f.metadata.size;
        fileCount++;
      }
    }
    cloudStorageStats = {
      usedBytes: epubBytes + coverBytes,
      epubBytes,
      coverBytes,
      fileCount,
      limitBytes: SUPABASE_STORAGE_LIMIT,
      updatedAt: Date.now()
    };
    try { localStorage.setItem('ebh_cloud_storage', JSON.stringify(cloudStorageStats)); } catch (e) {}
  } catch (e) {
    console.warn('Supabase storage scan error:', e);
  } finally {
    scanningStorage = false;
    if (typeof renderLib === 'function' && typeof tab !== 'undefined' && tab === 'settings') renderLib();
  }
  return cloudStorageStats;
}

async function cloudCleanupEpubs() {
  if (!sb) return 0;
  let removed = 0;
  try {
    const { data: rootFiles, error } = await sb.storage.from('epubs').list('', { limit: 1000 });
    if (error) throw error;
    const epubNames = (rootFiles || []).filter(f => f?.name && f.name.endsWith('.epub')).map(f => f.name);
    if (epubNames.length) {
      const { error: delErr } = await sb.storage.from('epubs').remove(epubNames);
      if (delErr) throw delErr;
      removed = epubNames.length;
    }
    await getCloudStorageUsage();
  } catch (e) {
    console.warn('Cleanup epubs error:', e);
    throw e;
  }
  return removed;
}

syncWithCloud();
getCloudStorageUsage();
initRealtimeSync();
addEventListener('online', () => { syncWithCloud(); initRealtimeSync(); });
addEventListener('focus', () => {
  if(Date.now() - lastSyncAt > 3000) syncWithCloud();
});
document.addEventListener('visibilitychange', () => {
  if(!document.hidden && Date.now() - lastSyncAt > 3000) syncWithCloud();
});
// shortcut: dùng polling 45s làm heartbeat dự phòng vì đã có Supabase Realtime
setInterval(() => {
  if(!document.hidden) syncWithCloud();
}, 45000);
