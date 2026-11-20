/* ============ Supabase Shared Cloud Sync ============ */
const SUPABASE_URL = 'https://ylqrqgmeehbwfaticdyl.supabase.co';
const SUPABASE_KEY = 'sb_publishable_tIa-8qUDYfz-YcbT53Acgg_6mjEvvmQ';

const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

// URL CDN ảnh bìa trực tiếp từ Supabase Storage
function getCloudCoverUrl(id){
  return `${SUPABASE_URL}/storage/v1/object/public/epubs/covers/${id}.jpg`;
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
      clean.cover = cdnUrl || getCloudCoverUrl(clean.id);
    }else if(typeof clean.cover === 'string' && clean.cover.startsWith('data:')){
      // Nếu là dataURL, cố gắng đẩy lên CDN để siêu nhẹ
      const blob = await dataUrlToBlob(clean.cover);
      if(blob){
        try{
          if(typeof idbPutCoverLocal === 'function') await idbPutCoverLocal(clean.id, blob);
        }catch(e){}
        const cdnUrl = await cloudSaveCover(clean.id, blob);
        if(cdnUrl) clean.cover = cdnUrl;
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
    const { error } = await sb.storage.from('epubs').upload(`${id}.epub`, blob, {
      upsert: true,
      contentType: 'application/epub+zip'
    });
    if(error) console.warn('Supabase upload error:', error);
  }catch(e){
    console.warn('Supabase upload error:', e);
  }
}

async function cloudGetFile(id){
  if(!sb || !id) return null;
  try{
    const { data, error } = await sb.storage.from('epubs').download(`${id}.epub`);
    if(error || !data) return null;
    return data;
  }catch(e){
    return null;
  }
}

let syncing = false;
let lastSyncAt = 0;

/* Đồng bộ 2 chiều với kho sách chung trên Supabase (hiển thị ngay, tải file nền) */
async function syncWithCloud(){
  if(!sb || syncing) return;
  syncing = true;
  try{
    const { data: rows, error } = await sb.from('books').select('*');
    if(error) throw error;

    const cloudBooks = {};
    for(const r of (rows || [])){
      if(r?.data) cloudBooks[r.id] = { ...r.data, updatedAt: r.data.updatedAt || r.updated_at || 0 };
    }

    const localBooks = await dbAll();
    const localMap = {};
    for(const b of localBooks) localMap[b.id] = b;

    const missingFileIds = [];

    // 1. Tải metadata từ Cloud về nếu local chưa có hoặc Cloud mới hơn (kể cả lệnh xóa)
    for(const id of Object.keys(cloudBooks)){
      const cb = cloudBooks[id];
      const lb = localMap[id];
      const hasLocalFile = !!(await dbGetFile(id));
      if(cb.deleted){
        const reAdded = lb && hasLocalFile && (lb.added || 0) > (cb.updatedAt || 0);
        if(lb && (!reAdded || (cb.updatedAt || 0) >= (lb.updatedAt || 0))){
          await idbDelLocal(id);
          delete localMap[id];
        }
        continue;
      }
      // Hòa giải xung đột Whispersync: ưu tiên chương đọc xa hơn hoặc timestamp mới hơn
      const cloudFurther = (cb.chapter || 0) > (lb?.chapter || 0);
      const cloudNewer = (cb.updatedAt || 0) > (lb?.updatedAt || 0);
      if(!lb || cloudFurther || cloudNewer){
        if(typeof cb.cover === 'string' && cb.cover.startsWith('data:')){
          const blob = await dataUrlToBlob(cb.cover);
          if(blob && typeof idbPutCoverLocal === 'function') await idbPutCoverLocal(id, blob);
          cb.cover = blob || cb.cover;
        }else if(typeof cb.cover === 'string' && cb.cover.startsWith('http')){
          // Giữ nguyên CDN URL
        }else if(!(cb.cover instanceof Blob)){
          cb.cover = null;
        }
        // Giữ lại cover cũ nếu Cloud bị thiếu hoặc null
        if(!cb.cover && (lb?.cover || coverRefs[id])) cb.cover = lb?.cover || coverRefs[id];
        if(!cb.cover) cb.cover = getCloudCoverUrl(id);
        await idbPutMetaLocal(cb);
      }
      if(!hasLocalFile) missingFileIds.push(id);
    }

    // Hiển thị tủ sách ngay lập tức sau khi đồng bộ metadata
    if(typeof refresh === 'function') await refresh();

    // 2. Đẩy sách local lên Cloud nếu Cloud chưa có hoặc local mới hơn / đọc xa hơn
    for(const lb of localBooks){
      if(!localMap[lb.id]) continue;
      const cb = cloudBooks[lb.id];
      const blob = await dbGetFile(lb.id);
      if(cb?.deleted){
        const reAdded = blob && (lb.added || 0) > (cb.updatedAt || 0);
        if(!reAdded) continue;
      }
      const localFurther = (lb.chapter || 0) > (cb?.chapter || 0);
      const localNewer = (lb.updatedAt || 0) > (cb?.updatedAt || 0);
      if(!cb || localFurther || localNewer){
        if(blob) await cloudSaveFile(lb.id, blob);
        await cloudSaveMeta(lb);
      }
    }

    // 3. Tải ngầm file .epub còn thiếu để đọc offline (không chặn giao diện)
    for(const id of missingFileIds){
      if(await dbGetFile(id)) continue;
      const blob = await cloudGetFile(id);
      if(blob) await idbPutFileLocal(id, blob);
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
        await idbDelLocal(id);
        if(typeof refresh === 'function') refresh();
      }
      return;
    }
    const remote = newRow?.data;
    if(!remote || !remote.id) return;
    if(remote.deleted){
      await idbDelLocal(remote.id);
      if(typeof refresh === 'function') refresh();
      return;
    }

    const localBooks = await dbAll();
    const local = localBooks.find(b => b.id === remote.id);

    // Xử lý Whispersync khi đang mở đọc truyện này
    if(typeof R !== 'undefined' && R && R.meta && R.meta.id === remote.id){
      const remoteCh = remote.chapter || 0;
      const remoteScroll = remote.scroll || 0;
      const remoteTime = remote.updatedAt || 0;
      const localTime = R.meta.opened || 0;
      if(remoteCh > R.idx || (remoteCh === R.idx && remoteTime > localTime && Math.abs(remoteScroll - ($('scroller')?.scrollTop||0)) > 200)){
        if(typeof toast === 'function') toast(`Đồng bộ từ thiết bị khác: Chương ${remoteCh + 1}`, 2200);
        R.meta.chapter = remoteCh;
        R.meta.scroll = remoteScroll;
        await idbPutMetaLocal(remote);
        if(typeof showChapter === 'function') showChapter(remoteCh, remoteScroll);
        return;
      }
    }

    // Nếu remote mới hơn hoặc có tiến độ chương cao hơn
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
      if(!(await dbGetFile(remote.id))){
        const blob = await cloudGetFile(remote.id);
        if(blob) await idbPutFileLocal(remote.id, blob);
      }
    }
  }catch(e){
    console.warn('Realtime change error:', e);
  }
}

syncWithCloud();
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
