/* ============ Supabase Shared Cloud Sync ============ */
const SUPABASE_URL = 'https://ylqrqgmeehbwfaticdyl.supabase.co';
const SUPABASE_KEY = 'sb_publishable_tIa-8qUDYfz-YcbT53Acgg_6mjEvvmQ';

const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

async function cloudSaveMeta(meta){
  if(!sb || !meta || !meta.id) return;
  try{
    const updated_at = meta.updatedAt || Date.now();
    await sb.from('books').upsert({ id: meta.id, data: meta, updated_at });
  }catch(e){
    console.warn('Supabase save meta error:', e);
  }
}

async function cloudDeleteBook(id){
  if(!sb || !id) return;
  try{
    await sb.from('books').delete().eq('id', id);
    await sb.storage.from('epubs').remove([`${id}.epub`]);
  }catch(e){
    console.warn('Supabase delete error:', e);
  }
}

async function cloudSaveFile(id, blob){
  if(!sb || !id || !blob) return;
  try{
    await sb.storage.from('epubs').upload(`${id}.epub`, blob, {
      upsert: true,
      contentType: 'application/epub+zip'
    });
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

/* Đồng bộ 2 chiều với kho sách chung trên Supabase */
async function syncWithCloud(){
  if(!sb) return;
  try{
    const { data: rows, error } = await sb.from('books').select('*');
    if(error) throw error;

    const cloudBooks = {};
    for(const r of (rows || [])) cloudBooks[r.id] = r.data;

    const localBooks = await dbAll();
    const localMap = {};
    for(const b of localBooks) localMap[b.id] = b;

    // 1. Tải sách từ Cloud về nếu local chưa có hoặc Cloud mới hơn
    for(const id of Object.keys(cloudBooks)){
      const cb = cloudBooks[id];
      const lb = localMap[id];
      if(!lb || (cb.updatedAt || 0) > (lb.updatedAt || 0)){
        await idb('books','readwrite',s=>s.put(cb));
        const hasFile = await dbGetFile(id);
        if(!hasFile){
          const blob = await cloudGetFile(id);
          if(blob) await idb('files','readwrite',s=>s.put(blob,id));
        }
      }
    }

    // 2. Đẩy sách local lên Cloud nếu Cloud chưa có hoặc local mới hơn
    for(const lb of localBooks){
      const cb = cloudBooks[lb.id];
      if(!cb || (lb.updatedAt || 0) > (cb.updatedAt || 0)){
        await cloudSaveMeta(lb);
        const blob = await dbGetFile(lb.id);
        if(blob) await cloudSaveFile(lb.id, blob);
      }
    }

    if(typeof refresh === 'function') await refresh();
  }catch(e){
    console.warn('Supabase sync error:', e);
  }
}

syncWithCloud();
