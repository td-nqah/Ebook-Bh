/* ============ Firebase Auth + Shared Firestore & Storage Sync ============ */
const firebaseConfig = {
  apiKey: "AIzaSyC3EInQpNcpubr-TrR6IveX1lJN-Lk7rYg",
  authDomain: "ebookbyheu.firebaseapp.com",
  projectId: "ebookbyheu",
  storageBucket: "ebookbyheu.firebasestorage.app",
  messagingSenderId: "739544850469",
  appId: "1:739544850469:web:da466df4888f05e6791fcc",
  measurementId: "G-HSL93164YK"
};

firebase.initializeApp(firebaseConfig);
const fbAuth = firebase.auth();
const fbDb = firebase.firestore();
const fbStorage = firebase.storage ? firebase.storage() : null;

let currentUser = null;

function sharedBooksRef(){
  return fbDb.collection('books');
}

async function fbSignIn(){
  const provider = new firebase.auth.GoogleAuthProvider();
  try{
    await fbAuth.signInWithPopup(provider);
  }catch(e){
    if(typeof toast === 'function') toast('Lỗi đăng nhập: ' + e.message);
  }
}

async function fbSignOut(){
  await fbAuth.signOut();
  if(typeof toast === 'function') toast('Đã đăng xuất');
}

async function cloudSaveMeta(meta){
  if(!meta || !meta.id) return;
  try{
    await sharedBooksRef().doc(meta.id).set(meta, { merge: true });
  }catch(e){
    console.warn('Firestore save meta error:', e);
  }
}

async function cloudDeleteBook(id){
  if(!id) return;
  try{
    await sharedBooksRef().doc(id).delete();
    if(fbStorage){
      await fbStorage.ref(`files/${id}.epub`).delete().catch(()=>{});
    }
  }catch(e){
    console.warn('Cloud delete error:', e);
  }
}

async function cloudSaveFile(id, blob){
  if(!fbStorage || !id || !blob) return;
  try{
    await fbStorage.ref(`files/${id}.epub`).put(blob);
  }catch(e){
    console.warn('Storage upload error:', e);
  }
}

async function cloudGetFile(id){
  if(!fbStorage || !id) return null;
  try{
    const url = await fbStorage.ref(`files/${id}.epub`).getDownloadURL();
    const res = await fetch(url);
    if(!res.ok) return null;
    return await res.blob();
  }catch(e){
    return null;
  }
}

/* Đồng bộ 2 chiều với kho sách chung trên Cloud */
async function syncWithCloud(){
  try{
    const snap = await sharedBooksRef().get();
    const cloudBooks = {};
    snap.forEach(doc => { cloudBooks[doc.id] = doc.data(); });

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
    console.warn('Sync error:', e);
  }
}

fbAuth.onAuthStateChanged(user => {
  currentUser = user;
  const btn = document.getElementById('authBtn');
  if(btn){
    if(user){
      btn.textContent = user.displayName ? user.displayName.split(' ').pop() : 'Tài khoản';
      btn.title = `Đang đăng nhập: ${user.email} (Bấm để đăng xuất)`;
      btn.classList.add('on');
    }else{
      btn.textContent = 'Đăng nhập';
      btn.title = 'Đăng nhập Google';
      btn.classList.remove('on');
    }
  }
});

// Tự động đồng bộ kho sách chung ngay khi mở web
syncWithCloud();
