/* ============ OFFLINE PIPER TTS (WASM + ONNX Runtime Web) ============ */
(function(){
  const DB_NAME = 'ebh-tts-models';
  const STORE = 'models';
  const RUNTIME_CACHE = 'ebh-tts-runtime';

  const ORT_BASE = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/';
  const PIPER_BASE = 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize';

  const RUNTIME_URLS = [
    ORT_BASE + 'ort.min.js',
    ORT_BASE + 'ort-wasm-simd.wasm',
    ORT_BASE + 'ort-wasm.wasm',
    PIPER_BASE + '.js',
    PIPER_BASE + '.wasm',
    PIPER_BASE + '.data'
  ];

  const MODELS = {
    quanghuy: {
      id: 'quanghuy',
      name: 'Quang Huy (Nam trầm - Offline AI)',
      sizeLabel: '77 MB',
      speakerId: 2,
      onnxUrl: 'https://huggingface.co/CakeByVPBank/piper-pgl-v4-vi_VN-version39_epoch39/resolve/main/vi_VN-csa-voice-piper-v3-medium.onnx',
      jsonUrl: 'https://huggingface.co/CakeByVPBank/piper-pgl-v4-vi_VN-version39_epoch39/resolve/main/vi_VN-csa-voice-piper-v3-medium.onnx.json'
    }
  };

  let dbPromise = null;
  function openModelDB(){
    if(dbPromise) return dbPromise;
    dbPromise = new Promise((res, rej) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if(!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
      };
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    });
    return dbPromise;
  }

  async function idbGet(id){
    const db = await openModelDB();
    return new Promise((res, rej) => {
      const tx = db.transaction(STORE, 'readonly');
      const r = tx.objectStore(STORE).get(id);
      r.onsuccess = () => res(r.result || null);
      r.onerror = () => rej(r.error);
    });
  }

  async function idbPut(rec){
    const db = await openModelDB();
    return new Promise((res, rej) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(rec);
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
  }

  async function idbDel(id){
    const db = await openModelDB();
    return new Promise((res, rej) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(id);
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
  }

  async function idbKeys(){
    const db = await openModelDB();
    return new Promise((res, rej) => {
      const tx = db.transaction(STORE, 'readonly');
      const r = tx.objectStore(STORE).getAllKeys();
      r.onsuccess = () => res(r.result || []);
      r.onerror = () => rej(r.error);
    });
  }

  const downloadedSet = new Set();
  const downloadingSet = new Set();
  let sessionCache = { id: null, session: null, config: null };
  let runtimeLoaded = false;
  let synthQueue = Promise.resolve();

  async function refreshDownloaded(){
    try{
      const keys = await idbKeys();
      downloadedSet.clear();
      for(const k of keys){
        if(MODELS[k]) downloadedSet.add(k);
        else idbDel(k).catch(() => {});
      }
    }catch(e){}
    return downloadedSet;
  }

  function loadScript(src){
    return new Promise((res, rej) => {
      if([...document.scripts].some(s => s.src === src)) return res();
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => res();
      s.onerror = () => rej(new Error('Không tải được ' + src));
      document.head.appendChild(s);
    });
  }

  async function ensureRuntimeCached(){
    if(!('caches' in window)) return;
    try{
      const cache = await caches.open(RUNTIME_CACHE);
      await Promise.all(RUNTIME_URLS.map(async u => {
        if(!(await cache.match(u))){
          const resp = await fetch(u);
          if(resp.ok) await cache.put(u, resp);
        }
      }));
    }catch(e){
      console.warn('Cache runtime offline warning:', e);
    }
  }

  async function ensureRuntimeLoaded(){
    if(runtimeLoaded && window.ort && window.createPiperPhonemize) return;
    await loadScript(ORT_BASE + 'ort.min.js');
    await loadScript(PIPER_BASE + '.js');
    if(!window.ort || !window.createPiperPhonemize){
      throw new Error('Không khởi tạo được ONNX / Piper WASM');
    }
    window.ort.env.allowLocalModels = false;
    window.ort.env.wasm.wasmPaths = ORT_BASE;
    window.ort.env.wasm.numThreads = 1; // Bắt buộc = 1 để chạy ổn định trên iOS Safari & không cần COOP/COEP
    runtimeLoaded = true;
  }

  async function fetchWithProgress(url, onProgress){
    const res = await fetch(url);
    if(!res.ok) throw new Error('HTTP ' + res.status);
    const total = +(res.headers.get('Content-Length') || 0);
    if(!res.body || !res.body.getReader){
      const buf = await res.arrayBuffer();
      if(onProgress) onProgress(100);
      return buf;
    }
    const reader = res.body.getReader();
    const chunks = [];
    let loaded = 0;
    while(true){
      const { done, value } = await reader.read();
      if(done) break;
      chunks.push(value);
      loaded += value.length;
      if(onProgress && total > 0){
        onProgress(Math.min(99, Math.round(loaded * 100 / total)));
      }
    }
    const out = new Uint8Array(loaded);
    let offset = 0;
    for(const c of chunks){ out.set(c, offset); offset += c.length; }
    if(onProgress) onProgress(100);
    return out.buffer;
  }

  async function downloadModel(id, onProgress){
    const m = MODELS[id];
    if(!m) throw new Error('Model không tồn tại');
    if(downloadingSet.has(id)) return;
    downloadingSet.add(id);
    try{
      if(onProgress) onProgress(1, 'Đang tải bộ chạy AI...');
      await ensureRuntimeCached();
      if(onProgress) onProgress(5, 'Đang tải cấu hình giọng...');
      const cfgRes = await fetch(m.jsonUrl);
      if(!cfgRes.ok) throw new Error('Lỗi tải config model');
      const config = await cfgRes.json();

      if(onProgress) onProgress(8, `Đang tải ${m.name}...`);
      const onnx = await fetchWithProgress(m.onnxUrl, pct => {
        if(onProgress) onProgress(Math.max(8, pct), `Đang tải model (${pct}%)...`);
      });

      await idbPut({ id, onnx, config, size: onnx.byteLength, downloadedAt: Date.now() });
      downloadedSet.add(id);
      if(onProgress) onProgress(100, 'Hoàn tất');
    } finally {
      downloadingSet.delete(id);
    }
  }

  async function removeModel(id){
    await idbDel(id);
    downloadedSet.delete(id);
    if(sessionCache.id === id){
      try{ sessionCache.session?.release?.(); }catch(e){}
      sessionCache = { id: null, session: null, config: null };
    }
  }

  function encodeWav(samples, sampleRate){
    const len = samples.length;
    const buf = new ArrayBuffer(44 + len * 2);
    const v = new DataView(buf);
    const writeStr = (o, s) => { for(let i=0;i<s.length;i++) v.setUint8(o+i, s.charCodeAt(i)); };
    writeStr(0, 'RIFF');
    v.setUint32(4, 36 + len * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, sampleRate, true);
    v.setUint32(28, sampleRate * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    writeStr(36, 'data');
    v.setUint32(40, len * 2, true);
    let offset = 44;
    for(let i = 0; i < len; i++){
      const s = samples[i];
      v.setInt16(offset, s >= 1 ? 32767 : s <= -1 ? -32768 : (s * 32768) | 0, true);
      offset += 2;
    }
    return new Blob([buf], { type: 'audio/wav' });
  }

  let phWorker = null;
  let phWorkerUrl = null;
  let phWorkerCalls = 0;
  let phWorkerTimer = null;
  let phReqSeq = 0;
  const phPending = new Map();

  function terminatePhWorker(){
    clearTimeout(phWorkerTimer);
    phWorkerTimer = null;
    if(phWorker){
      try{ phWorker.terminate(); }catch(e){}
      phWorker = null;
    }
    if(phWorkerUrl){
      try{ URL.revokeObjectURL(phWorkerUrl); }catch(e){}
      phWorkerUrl = null;
    }
    phWorkerCalls = 0;
    for(const cb of phPending.values()){
      try{ cb.rej(new Error('Phonemizer worker terminated')); }catch(e){}
    }
    phPending.clear();
  }

  function ensurePhWorker(){
    if(phWorker) return phWorker;
    if(typeof Worker === 'undefined' || typeof Blob === 'undefined') return null;
    const code = `
      const PIPER_BASE = ${JSON.stringify(PIPER_BASE)};
      let loaded = false;
      self.onmessage = async (e) => {
        const { reqId, text, espeakVoice } = e.data;
        try {
          if (!loaded) {
            importScripts(PIPER_BASE + '.js');
            loaded = true;
          }
          let resolved = false;
          const mod = await self.createPiperPhonemize({
            print: (line) => {
              if (resolved) return;
              try {
                const parsed = JSON.parse(line);
                if (parsed && parsed.phoneme_ids) {
                  resolved = true;
                  self.postMessage({ reqId, ok: true, ids: parsed.phoneme_ids });
                }
              } catch (err) {}
            },
            printErr: () => {},
            locateFile: (f) => {
              if (f.endsWith('.wasm')) return PIPER_BASE + '.wasm';
              if (f.endsWith('.data')) return PIPER_BASE + '.data';
              return f;
            }
          });
          mod.callMain(['-l', espeakVoice || 'vi', '--input', JSON.stringify([{ text: String(text || '').trim() }]), '--espeak_data', '/espeak-ng-data']);
          if (!resolved) self.postMessage({ reqId, ok: false, error: 'Không tách được âm vị tiếng Việt' });
        } catch (err) {
          self.postMessage({ reqId, ok: false, error: err && err.message ? err.message : 'Worker phonemize error' });
        }
      };
    `;
    phWorkerUrl = URL.createObjectURL(new Blob([code], { type: 'application/javascript' }));
    phWorker = new Worker(phWorkerUrl);
    phWorker.onmessage = (e) => {
      const { reqId, ok, ids, error } = e.data || {};
      const cb = phPending.get(reqId);
      if(!cb) return;
      phPending.delete(reqId);
      if(ok) cb.res(ids);
      else cb.rej(new Error(error || 'Phonemize error'));
    };
    phWorker.onerror = () => terminatePhWorker();
    return phWorker;
  }

  async function phonemizeMainThread(text, espeakVoice){
    const inputJson = JSON.stringify([{ text: text.trim() }]);
    return new Promise(async (resolve, reject) => {
      try{
        let resolved = false;
        const mod = await window.createPiperPhonemize({
          print: (line) => {
            if(resolved) return;
            try{
              const parsed = JSON.parse(line);
              if(parsed && parsed.phoneme_ids){
                resolved = true;
                resolve(parsed.phoneme_ids);
              }
            }catch(e){}
          },
          printErr: (err) => {
            if(!resolved && /error|fatal/i.test(String(err))) console.warn('Phonemizer:', err);
          },
          locateFile: (f) => {
            if(f.endsWith('.wasm')) return PIPER_BASE + '.wasm';
            if(f.endsWith('.data')) return PIPER_BASE + '.data';
            return f;
          }
        });
        mod.callMain(['-l', espeakVoice || 'vi', '--input', inputJson, '--espeak_data', '/espeak-ng-data']);
        if(!resolved) reject(new Error('Không tách được âm vị tiếng Việt'));
      }catch(err){
        reject(err);
      }
    });
  }

  async function phonemize(text, espeakVoice){
    try{
      const w = ensurePhWorker();
      if(w){
        clearTimeout(phWorkerTimer);
        const reqId = ++phReqSeq;
        const ids = await new Promise((res, rej) => {
          phPending.set(reqId, { res, rej });
          w.postMessage({ reqId, text, espeakVoice });
        });
        phWorkerCalls++;
        if(phWorkerCalls >= 12){
          terminatePhWorker();
        }else{
          phWorkerTimer = setTimeout(terminatePhWorker, 60000);
        }
        return ids;
      }
    }catch(e){
      terminatePhWorker();
    }
    return phonemizeMainThread(text, espeakVoice);
  }

  async function _synthesizeImpl(id, text, signal){
    if(signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    const m = MODELS[id];
    if(!m) throw new Error('Model không hợp lệ');
    await ensureRuntimeLoaded();
    if(signal?.aborted) throw new DOMException('Aborted', 'AbortError');

    if(sessionCache.id !== id || !sessionCache.session){
      const rec = await idbGet(id);
      if(!rec || !rec.onnx) throw new Error('Chưa tải model ' + m.name);
      if(sessionCache.session){
        try{ await sessionCache.session.release?.(); }catch(e){}
      }
      const session = await window.ort.InferenceSession.create(new Uint8Array(rec.onnx));
      sessionCache = { id, session, config: rec.config };
    }
    if(signal?.aborted) throw new DOMException('Aborted', 'AbortError');

    const { session, config } = sessionCache;
    const phonemeIds = await phonemize(text, config.espeak?.voice || 'vi');
    if(signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    if(!phonemeIds || !phonemeIds.length) throw new Error('Chuỗi âm vị rỗng');

    const ort = window.ort;
    const noiseScale = config.inference?.noise_scale ?? 0.667;
    const lengthScale = config.inference?.length_scale ?? 1.1;
    const noiseW = config.inference?.noise_w ?? 0.8;

    const feeds = {
      input: new ort.Tensor('int64', BigInt64Array.from(phonemeIds.map(BigInt)), [1, phonemeIds.length]),
      input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(phonemeIds.length)]), [1]),
      scales: new ort.Tensor('float32', Float32Array.from([noiseScale, lengthScale, noiseW]), [3])
    };
    if(config.speaker_id_map && Object.keys(config.speaker_id_map).length > 0){
      feeds.sid = new ort.Tensor('int64', BigInt64Array.from([BigInt(m.speakerId || 0)]), [1]);
    }

    const out = await session.run(feeds);
    const audioData = out.output.data;
    const sr = config.audio?.sample_rate || 22050;
    return encodeWav(audioData, sr);
  }

  function synthesize(id, text, signal){
    if(signal?.aborted) return Promise.reject(new DOMException('Aborted', 'AbortError'));
    const p = synthQueue.then(() => _synthesizeImpl(id, text, signal));
    synthQueue = p.catch(() => {});
    return p;
  }

  const readyPromise = refreshDownloaded();

  window.OfflineTTS = {
    MODELS,
    RUNTIME_URLS,
    ready: readyPromise,
    refreshDownloaded,
    hasModel: (id) => downloadedSet.has(id),
    isDownloading: (id) => downloadingSet.has(id),
    getDownloadedIds: () => [...downloadedSet],
    downloadModel,
    removeModel,
    synthesize
  };
})();
