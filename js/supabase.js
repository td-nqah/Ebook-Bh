/* ============ Supabase Shared Cloud Sync (Unified Personal Sync) ============ */
const SUPABASE_URL = 'https://ylqrqgmeehbwfaticdyl.supabase.co';
const SUPABASE_KEY = 'sb_publishable_tIa-8qUDYfz-YcbT53Acgg_6mjEvvmQ';
const SETTINGS_ID = '00000000-0000-0000-0000-000000000001';

const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

// URL CDN ảnh bìa trực tiếp từ Supabase Storage (kèm ?t= để phá cache khi đổi bìa)
function getCloudCoverUrl(id, v){
  return `${SUPABASE_URL}/storage/v1/object/public/epubs/covers/${id}.jpg${v ? `?t=${v}` : ''}`;
}

async function fetchCloudCoverDataUrl(id, v){
  if(!navigator.onLine || !id) return null;
  try{
    const res = await fetch(getCloudCoverUrl(id, v || Date.now()), { cache: 'no-store' });
    if(!res.ok) return null;
    const blob = await res.blob();
    if(!blob || blob.size === 0) return null;
    if(typeof toStorableCover === 'function') return await toStorableCover(blob);
    return await blobToDataUrl(blob);
  }catch(e){
    return null;
  }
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
  if(!sb || !meta || !meta.id || meta.id === SETTINGS_ID) return;
  try{
    const clean = { ...meta };
    // Nếu cover là Blob hoặc dataURL, tải ngầm lên Supabase Storage CDN và lưu đường link CDN
    if(clean.cover instanceof Blob){
      const storable = typeof toStorableCover === 'function' ? await toStorableCover(clean.cover) : null;
      try{
        if(typeof idbPutCoverLocal === 'function') await idbPutCoverLocal(clean.id, storable || clean.cover);
      }catch(e){}
      await cloudSaveCover(clean.id, clean.cover);
      clean.cover = getCloudCoverUrl(clean.id, clean.coverUpdatedAt);
    }else if(typeof clean.cover === 'string' && clean.cover.startsWith('data:')){
      const blob = await dataUrlToBlob(clean.cover);
      if(blob){
        try{
          if(typeof idbPutCoverLocal === 'function') await idbPutCoverLocal(clean.id, clean.cover);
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
        else clean.cover = getCloudCoverUrl(clean.id, clean.coverUpdatedAt);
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
  if(!sb || !id || id === SETTINGS_ID) return;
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
  if(!sb || !id || !blob) return false;
  try{
    const uploadData = (blob instanceof ArrayBuffer || ArrayBuffer.isView(blob))
      ? new Blob([blob], { type: 'application/epub+zip' })
      : blob;
    if(uploadData.size > 50 * 1024 * 1024){
      if(typeof toast === 'function') toast('Sách vượt giới hạn 50 MB của Cloud, chỉ lưu cục bộ trên máy này', 3800);
      return false;
    }
    const { error } = await sb.storage.from('epubs').upload(`${id}.epub`, uploadData, {
      upsert: true,
      contentType: 'application/epub+zip'
    });
    if(error){
      if(/413|too large|payload/i.test(error.message || '') && typeof toast === 'function'){
        toast('Sách vượt giới hạn 50 MB của Cloud, chỉ lưu cục bộ trên máy này', 3800);
      }
      console.warn('Supabase upload error:', error);
      return false;
    }
    return true;
  }catch(e){
    console.warn('Supabase upload error:', e);
    return false;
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

async function listAllStorageFiles(prefix) {
  if (!sb) return [];
  const all = [];
  let offset = 0;
  const limit = 1000;
  while (true) {
    const { data, error } = await sb.storage.from('epubs').list(prefix, { limit, offset });
    if (error) throw error;
    const batch = data || [];
    all.push(...batch);
    if (batch.length < limit) break;
    offset += limit;
  }
  return all;
}

const progressSaveQueues = new Map();

// Lưu tiến độ đọc riêng biệt (KHÔNG upload EPUB, KHÔNG upload bìa)
async function cloudSaveProgress(id, chapter, scroll, progressUpdatedAt, clientId = ''){
  if(!sb || !id || id === SETTINGS_ID) return;
  const prev = progressSaveQueues.get(id) || Promise.resolve();
  const next = prev.catch(() => {}).then(async () => {
    try{
      const { data: cur } = await sb.from('books').select('data').eq('id', id).single();
      if(cur?.data && !cur.data.deleted){
        const remoteTs = cur.data.progressUpdatedAt || cur.data.updatedAt || 0;
        if(remoteTs > progressUpdatedAt) return;
        const data = {
          ...cur.data,
          chapter,
          scroll,
          progressUpdatedAt,
          opened: progressUpdatedAt,
          updatedAt: progressUpdatedAt,
          ...(clientId ? { lastClientId: clientId } : {})
        };
        const { error } = await sb.from('books').upsert({ id, data, updated_at: progressUpdatedAt });
        if(error) console.warn('Supabase save progress upsert error:', error);
      }
    }catch(e){
      console.warn('Supabase save progress error:', e);
    }
  });
  progressSaveQueues.set(id, next);
  next.finally(() => {
    if(progressSaveQueues.get(id) === next) progressSaveQueues.delete(id);
  });
  return next;
}

/* ============ Đồng bộ cài đặt giao diện & đọc truyện giữa mọi thiết bị ============ */
function collectLocalSettings(){
  let readerSet = {};
  try{ readerSet = JSON.parse(localStorage.getItem('xt-set') || '{}'); }catch(e){}
  return {
    id: SETTINGS_ID,
    isSettings: true,
    theme: localStorage.getItem('ebh_theme') || 'dark',
    fs: readerSet.fs ?? 17,
    lh: readerSet.lh ?? 1.6,
    ff: readerSet.ff ?? '',
    voice: readerSet.voice ?? 'edge:vi-VN-NamMinhNeural',
    indent: typeof readerSet.indent === 'boolean' ? readerSet.indent : true,
    minBar: !!localStorage.getItem('xt-min'),
    updatedAt: +(localStorage.getItem('ebh_settings_updated_at') || 0)
  };
}

function applyRemoteSettings(remote){
  if(!remote || !remote.isSettings) return;
  const localTs = +(localStorage.getItem('ebh_settings_updated_at') || 0);
  const remoteTs = remote.updatedAt || 0;
  if(remoteTs <= localTs) return;
  try{ localStorage.setItem('ebh_settings_updated_at', String(remoteTs)); }catch(e){}
  if(remote.theme && typeof applyTheme === 'function'){
    applyTheme(remote.theme, { fromSync: true });
  }
  if(typeof S === 'object' && S){
    if(typeof remote.fs === 'number') S.fs = remote.fs;
    if(typeof remote.lh === 'number') S.lh = remote.lh;
    if(typeof remote.ff === 'string') S.ff = remote.ff;
    if(typeof remote.voice === 'string') S.voice = remote.voice;
    if(typeof remote.indent === 'boolean') S.indent = remote.indent;
    if(typeof applySet === 'function') applySet({ fromSync: true });
  }
  if(typeof remote.minBar === 'boolean' && typeof setMin === 'function'){
    setMin(remote.minBar, { fromSync: true });
  }
}

let settingsSaveTimer = null;
function cloudSaveSettings(){
  if(!sb) return;
  const now = Date.now();
  try{ localStorage.setItem('ebh_settings_updated_at', String(now)); }catch(e){}
  clearTimeout(settingsSaveTimer);
  settingsSaveTimer = setTimeout(async () => {
    try{
      const payload = collectLocalSettings();
      payload.updatedAt = +(localStorage.getItem('ebh_settings_updated_at') || Date.now());
      await sb.from('books').upsert({ id: SETTINGS_ID, data: payload, updated_at: payload.updatedAt });
    }catch(e){
      console.warn('Supabase save settings error:', e);
    }
  }, 350);
}

/* ============ Chuyển ID sách local sang ID chuẩn trên Cloud khi cùng tên sách ============ */
async function migrateLocalBookId(oldId, newId, mergedMeta){
  if(!oldId || !newId || oldId === newId) return false;
  try{
    const fileData = await dbGetFile(oldId);
    if(!fileData) return false;
    await idbPutFileLocal(newId, fileData);
    try{
      const tocData = await dbGetToc(oldId);
      if(tocData) await idbPutTocLocal(newId, tocData);
    }catch(e){}
    try{
      const covData = await dbGetCover(oldId);
      if(covData) await idbPutCoverLocal(newId, covData);
    }catch(e){}
    await idbPutMetaLocal({ ...mergedMeta, id: newId });
    await idbDelLocal(oldId);
    if(typeof coverUrls !== 'undefined' && coverUrls[oldId]){
      if(coverUrls[oldId].startsWith('blob:')) URL.revokeObjectURL(coverUrls[oldId]);
      delete coverUrls[oldId];
    }
    if(typeof coverRefs !== 'undefined') delete coverRefs[oldId];
    return true;
  }catch(e){
    console.warn('Migrate book ID error:', e);
    return false;
  }
}

/* ============ Hàm hòa giải chuẩn duy nhất cho cả Polling & Realtime ============ */
async function mergeBookFromRemote(lb, cb){
  const id = cb.id;
  const localProgTs = lb ? (lb.progressUpdatedAt || lb.opened || lb.updatedAt || 0) : 0;
  const cloudProgTs = cb.progressUpdatedAt || cb.opened || cb.updatedAt || 0;
  const localUpd = lb?.updatedAt || 0;
  const cloudUpd = cb.updatedAt || 0;
  const localCovTs = lb?.coverUpdatedAt || 0;
  const cloudCovTs = cb.coverUpdatedAt || 0;

  const cloudProgNewer = !lb
    || cloudProgTs > localProgTs
    || ((lb.chapter || 0) === 0 && !lb.opened && (cb.chapter || 0) > 0);
  const cloudMetaNewer = !lb || cloudUpd > localUpd;
  const cloudOpenedNewer = (cb.opened || 0) > (lb?.opened || 0);
  const cloudCoverNewer = !lb || cloudCovTs > localCovTs;
  const cloudEarlierAdded = !!(cb.added && lb?.added && cb.added < lb.added);
  const localNeedsOfflineCover = typeof lb?.cover === 'string' && lb.cover.startsWith('http');

  if(!cloudProgNewer && !cloudMetaNewer && !cloudOpenedNewer && !cloudCoverNewer && !cloudEarlierAdded && !localNeedsOfflineCover){
    return { changed: false, merged: lb };
  }

  const merged = { ...(lb || {}), ...cb, id };

  // Tiến độ: ưu tiên mốc đọc mới hơn (hỗ trợ cả đọc lùi chương & cuộn trong chương)
  if(lb && !cloudProgNewer){
    merged.chapter = lb.chapter;
    merged.scroll = lb.scroll;
    merged.progressUpdatedAt = lb.progressUpdatedAt || localProgTs;
  } else {
    merged.chapter = cb.chapter || 0;
    merged.scroll = cb.scroll || 0;
    merged.progressUpdatedAt = cloudProgTs;
  }

  // Trạng thái ghim/lưu trữ: lấy từ bản cập nhật mới hơn
  if(lb && !cloudMetaNewer){
    merged.pinned = lb.pinned;
    merged.archived = lb.archived;
    merged.completed = lb.completed;
  }

  merged.updatedAt = Math.max(localUpd, cloudUpd, merged.progressUpdatedAt || 0);
  merged.opened = Math.max(lb?.opened || 0, cb.opened || 0);
  if(lb?.added && cb.added) merged.added = Math.min(lb.added, cb.added);
  else merged.added = lb?.added || cb.added || Date.now();

  // Ảnh bìa: nếu Cloud mới hơn hoặc local đang giữ link http -> tải về lưu thẳng dataURL offline vào IndexedDB
  if(cloudCoverNewer || localNeedsOfflineCover){
    const covTs = Math.max(localCovTs, cloudCovTs);
    merged.coverUpdatedAt = covTs;
    const fetchedDataUrl = await fetchCloudCoverDataUrl(id, covTs);
    if(fetchedDataUrl){
      merged.cover = fetchedDataUrl;
      try{ if(typeof idbPutCoverLocal === 'function') await idbPutCoverLocal(id, fetchedDataUrl); }catch(e){}
      if(typeof coverRefs !== 'undefined') delete coverRefs[id];
      if(typeof coverUrls !== 'undefined') delete coverUrls[id];
    } else {
      merged.cover = getCloudCoverUrl(id, covTs);
      if(cloudCoverNewer){
        try{ await idb('covers', 'readwrite', s => s.delete(id)); }catch(e){}
        if(typeof coverRefs !== 'undefined') delete coverRefs[id];
        if(typeof coverUrls !== 'undefined') delete coverUrls[id];
      }
    }
  } else if(lb && typeof lb.cover === 'string' && lb.cover.startsWith('data:image/')){
    merged.cover = lb.cover;
    merged.coverUpdatedAt = localCovTs;
  } else if(!merged.cover){
    merged.cover = getCloudCoverUrl(id, merged.coverUpdatedAt);
  }

  await idbPutMetaLocal(merged);
  return { changed: true, merged };
}

let syncing = false;
let syncQueued = false;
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
      coverUpdatedAt: b.coverUpdatedAt || 0,
      progressUpdatedAt: b.progressUpdatedAt || 0,
      chapter: b.chapter, scroll: b.scroll, completed: b.completed,
      pinned: !!b.pinned, archived: !!b.archived,
      cover: getCloudCoverUrl(b.id, b.coverUpdatedAt)
    }));
    localStorage.setItem('ebh_cloud_catalog', JSON.stringify(slim));
  } catch (e) {}
}

/* Đồng bộ 2 chiều toàn diện: Tủ sách + Ảnh bìa + Tiến độ + Xóa + Cài đặt cá nhân */
async function syncWithCloud(){
  if(!sb) return;
  if(syncing){ syncQueued = true; return; }
  syncing = true;
  syncQueued = false;
  try{
    const [dbRes, storageRes] = await Promise.all([
      sb.from('books').select('*'),
      listAllStorageFiles('').then(data => ({ data, error: false })).catch(() => ({ data: null, error: true }))
    ]);
    if(dbRes.error) throw dbRes.error;
    const rows = dbRes.data;
    const storageListOk = !storageRes?.error && Array.isArray(storageRes?.data);
    const cloudEpubIdSet = new Set(
      (storageRes?.data || []).filter(f => f?.name && f.name.endsWith('.epub')).map(f => f.name.replace(/\.epub$/i, ''))
    );

    const cloudBooks = {};
    const cloudByName = {};
    const nextCatalog = [];
    let cloudSettings = null;

    for(const r of (rows || [])){
      if(!r?.data) continue;
      if(r.id === SETTINGS_ID || r.data.isSettings){
        cloudSettings = { ...r.data, updatedAt: r.data.updatedAt || r.updated_at || 0 };
        continue;
      }
      const item = { ...r.data, id: r.id, updatedAt: r.data.updatedAt || r.updated_at || 0 };
      cloudBooks[r.id] = item;
      if(!item.deleted){
        const k = canonicalBookKey(item.name);
        if(k && (!cloudByName[k] || (item.updatedAt || 0) > (cloudByName[k].updatedAt || 0))){
          cloudByName[k] = item;
        }
        nextCatalog.push({
          ...item,
          cover: getCloudCoverUrl(r.id, item.coverUpdatedAt)
        });
      }
    }
    cloudCatalog = nextCatalog;
    cloudLoaded = true;
    saveCloudCatalogCache();

    // 0. Đồng bộ cài đặt giao diện & đọc truyện
    const localSettings = collectLocalSettings();
    if(cloudSettings && (cloudSettings.updatedAt || 0) > (localSettings.updatedAt || 0)){
      applyRemoteSettings(cloudSettings);
    } else if(!cloudSettings || (localSettings.updatedAt || 0) > (cloudSettings.updatedAt || 0)){
      if(localSettings.updatedAt > 0 || !cloudSettings){
        const ts = localSettings.updatedAt || Date.now();
        localSettings.updatedAt = ts;
        try{ localStorage.setItem('ebh_settings_updated_at', String(ts)); }catch(e){}
        await sb.from('books').upsert({ id: SETTINGS_ID, data: localSettings, updated_at: ts });
      }
    }

    const localBooks = await dbAll();
    const localMap = {};
    for(const b of localBooks) localMap[b.id] = b;
    const localFileKeySet = new Set(typeof dbGetFileKeys === 'function' ? await dbGetFileKeys() : []);
    let metaChanged = false;

    // 0.5. Tự động hợp nhất sách trùng tên nhưng lệch ID (VD: đổi ảnh bìa làm lệch dung lượng file vài KB)
    for(const lb of [...localBooks]){
      if(cloudBooks[lb.id] || !localFileKeySet.has(lb.id)) continue;
      const k = canonicalBookKey(lb.name);
      const targetCloud = k && cloudByName[k];
      if(targetCloud && targetCloud.id !== lb.id && !localFileKeySet.has(targetCloud.id)){
        const { merged } = await mergeBookFromRemote(lb, targetCloud);
        const ok = await migrateLocalBookId(lb.id, targetCloud.id, merged);
        if(ok){
          delete localMap[lb.id];
          localFileKeySet.delete(lb.id);
          localFileKeySet.add(targetCloud.id);
          localMap[targetCloud.id] = { ...merged, id: targetCloud.id };
          metaChanged = true;
        }
      }
    }

    // 1. Đồng bộ metadata/tiến độ/bìa/xóa từ Cloud về local (mọi sách trên Cloud đều hiện ở mọi máy)
    for(const id of Object.keys(cloudBooks)){
      const cb = cloudBooks[id];
      const lb = localMap[id];
      const hasLocalFile = localFileKeySet.has(id);
      if(cb.deleted){
        const reAdded = lb && hasLocalFile && Math.max(lb.fileUpdatedAt || 0, lb.added || 0) > (cb.updatedAt || 0);
        if(lb && (!reAdded || (cb.updatedAt || 0) >= (lb.updatedAt || 0))){
          await idbDelLocal(id);
          delete localMap[id];
          metaChanged = true;
        }
        continue;
      }
      const res = await mergeBookFromRemote(lb, cb);
      if(res.changed){
        metaChanged = true;
        localMap[id] = res.merged;
      }
    }

    if(metaChanged && typeof refresh === 'function') await refresh();
    else if(typeof renderLib === 'function') renderLib();

    // 2. Đẩy file EPUB (nếu chưa có trên Storage) + metadata/tiến độ/bìa local mới hơn lên Cloud
    let catalogDirty = false;
    for(const id of Object.keys(localMap)){
      if(!localFileKeySet.has(id)) continue;
      const curLocal = localMap[id];
      const cb = cloudBooks[id];
      if(cb?.deleted){
        const reAdded = Math.max(curLocal.fileUpdatedAt || 0, curLocal.added || 0) > (cb.updatedAt || 0);
        if(!reAdded) continue;
      }
      const needFileUpload = (storageListOk && !cloudEpubIdSet.has(id)) || ((curLocal.fileUpdatedAt || 0) > (cb?.fileUpdatedAt || 0));
      let uploadedFile = false;
      if(needFileUpload){
        const blob = await dbGetFile(id);
        if(blob) uploadedFile = await cloudSaveFile(id, blob);
      }
      const needMetaUpload = !cb
        || uploadedFile
        || ((curLocal.updatedAt || 0) > (cb.updatedAt || 0))
        || ((curLocal.progressUpdatedAt || 0) > (cb.progressUpdatedAt || 0))
        || ((curLocal.opened || 0) > (cb.opened || 0))
        || ((curLocal.coverUpdatedAt || 0) > (cb.coverUpdatedAt || 0))
        || (curLocal.added && cb.added && curLocal.added < cb.added);
      if(needMetaUpload){
        await cloudSaveMeta(curLocal);
        const idx = cloudCatalog.findIndex(x => x.id === curLocal.id);
        const catItem = { ...curLocal, cover: getCloudCoverUrl(curLocal.id, curLocal.coverUpdatedAt) };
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
    if(syncQueued){
      syncQueued = false;
      setTimeout(syncWithCloud, 200);
    }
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
      if(id && id !== SETTINGS_ID){
        cloudCatalog = cloudCatalog.filter(x => x.id !== id);
        saveCloudCatalogCache();
        await idbDelLocal(id);
        if(typeof refresh === 'function') refresh();
      }
      return;
    }
    const remote = newRow?.data;
    if(!remote || !remote.id) return;

    // Cài đặt giao diện/đọc truyện đồng bộ tức thì
    if(newRow.id === SETTINGS_ID || remote.isSettings){
      applyRemoteSettings({ ...remote, updatedAt: remote.updatedAt || newRow.updated_at || 0 });
      return;
    }

    if(remote.deleted){
      cloudCatalog = cloudCatalog.filter(x => x.id !== remote.id);
      saveCloudCatalogCache();
      await idbDelLocal(remote.id);
      if(typeof R !== 'undefined' && R && R.meta?.id === remote.id && typeof closeReader === 'function'){
        closeReader(false);
      }
      if(typeof refresh === 'function') refresh();
      return;
    }

    const catIdx = cloudCatalog.findIndex(x => x.id === remote.id);
    const catItem = { ...remote, cover: getCloudCoverUrl(remote.id, remote.coverUpdatedAt) };
    if(catIdx >= 0) cloudCatalog[catIdx] = catItem;
    else cloudCatalog.push(catItem);
    saveCloudCatalogCache();

    // Whispersync khi đang mở đọc truyện này
    if(typeof R !== 'undefined' && R && R.meta && R.meta.id === remote.id){
      if(remote.lastClientId && typeof EBH_CLIENT_ID !== 'undefined' && remote.lastClientId === EBH_CLIENT_ID) return;
      const remoteCh = remote.chapter || 0;
      const remoteScroll = remote.scroll || 0;
      const remoteProgTs = remote.progressUpdatedAt || remote.updatedAt || 0;
      const localProgTs = R.meta.progressUpdatedAt || R.meta.opened || 0;
      if(remoteProgTs > localProgTs && (remoteCh !== R.idx || Math.abs(remoteScroll - (typeof getReadScroll === 'function' ? getReadScroll() : 0)) > 200)){
        if(typeof toast === 'function') toast(`Đồng bộ từ thiết bị khác: Chương ${remoteCh + 1}`, 2200);
        R.meta.chapter = remoteCh;
        R.meta.scroll = remoteScroll;
        R.meta.progressUpdatedAt = remoteProgTs;
        R.meta.opened = Math.max(R.meta.opened || 0, remote.opened || remoteProgTs);
        await mergeBookFromRemote(R.meta, remote);
        if(typeof showChapter === 'function') showChapter(remoteCh, remoteScroll, true);
        return;
      }
    }

    const localBooks = await dbAll();
    const local = localBooks.find(b => b.id === remote.id);
    const res = await mergeBookFromRemote(local, remote);
    if(res.changed && typeof refresh === 'function') refresh();
    else if(typeof renderLib === 'function') renderLib();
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
    const [rootFiles, coverFiles] = await Promise.all([listAllStorageFiles(''), listAllStorageFiles('covers')]);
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

async function cloudCleanupOrphans() {
  if (!sb) return 0;
  let removed = 0;
  try {
    const [{ data: rows, error: dbErr }, rootFiles, coverFiles] = await Promise.all([
      sb.from('books').select('id,updated_at,data'),
      listAllStorageFiles(''),
      listAllStorageFiles('covers')
    ]);
    if (dbErr) throw dbErr;
    const activeIds = new Set();
    const oldTombstones = [];
    const retentionCutoff = Date.now() - 90 * 86400 * 1000;
    for (const r of (rows || [])) {
      if (!r?.data || r.id === SETTINGS_ID || r.data.isSettings) continue;
      if (!r.data.deleted) activeIds.add(r.id);
      else if ((r.data.updatedAt || r.updated_at || 0) < retentionCutoff) oldTombstones.push(r.id);
    }
    const delPaths = [];
    for (const f of (rootFiles || [])) {
      if (f?.name && f.name.endsWith('.epub') && !activeIds.has(f.name.replace(/\.epub$/i, ''))) {
        delPaths.push(f.name);
      }
    }
    for (const f of (coverFiles || [])) {
      if (f?.name && f.name.endsWith('.jpg') && !activeIds.has(f.name.replace(/\.jpg$/i, ''))) {
        delPaths.push(`covers/${f.name}`);
      }
    }
    if (delPaths.length) {
      const { error: delErr } = await sb.storage.from('epubs').remove(delPaths);
      if (delErr) throw delErr;
      removed += delPaths.length;
    }
    if (oldTombstones.length) {
      await sb.from('books').delete().in('id', oldTombstones);
    }
    await getCloudStorageUsage();
  } catch (e) {
    console.warn('Cleanup orphans error:', e);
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
