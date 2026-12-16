/* ============ PWA + bền vững dữ liệu + sao lưu/khôi phục ============ */

// 1. Đăng ký service worker (cần https hoặc localhost) và xin lưu trữ bền vững
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  navigator.serviceWorker.register('sw.js').catch(e => console.warn('SW lỗi', e));
}

// 2. Cài lên màn hình chính
let installEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
async function installApp() {
  if (isStandalone()) return toast('Đã cài rồi, bạn đang dùng bản app');
  if (installEvt) { installEvt.prompt(); installEvt = null; return; }
  alert(/iphone|ipad|ipod/i.test(navigator.userAgent)
    ? 'Trên Safari: bấm nút Chia sẻ (hình vuông có mũi tên) → "Thêm vào Màn hình chính".\nDữ liệu của app sẽ không bị xóa khi bạn xóa lịch sử Safari.'
    : 'Mở menu trình duyệt → "Cài đặt ứng dụng" / "Thêm vào màn hình chính".');
}

// 3. Xuất file (ưu tiên share sheet trên điện thoại, nếu không thì tải về)
async function outFile(blob, name) {
  const f = new File([blob], name, { type: blob.type });
  if (navigator.canShare?.({ files: [f] })) {
    try { await navigator.share({ files: [f], title: name }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
const stamp = () => {
  const d = new Date();
  return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
};
const progOf = b => ({ name: b.name, size: b.size, added: b.added, opened: b.opened, chapter: b.chapter, scroll: b.scroll, total: b.total, completed: b.completed, pinned: b.pinned, archived: b.archived });

// Sao lưu nhẹ: chỉ tiến độ đọc (JSON)
async function exportProgress() {
  if (!books.length) return toast('Chưa có sách để sao lưu');
  const data = JSON.stringify({ app: 'EBH', v: 1, books: books.map(progOf) });
  await outFile(new Blob([data], { type: 'application/json' }), `EBH-tiendo-${stamp()}.json`);
}
// Sao lưu đầy đủ: tiến độ + file EPUB (zip, không nén)
async function exportAll() {
  if (!books.length) return toast('Chưa có sách để sao lưu');
  busy(true, 'Đang tạo bản sao lưu...');
  try {
    await loadJSZip();
    const z = new JSZip();
    z.file('meta.json', JSON.stringify({ app: 'EBH', v: 1, books: books.map(progOf) }));
    for (let i = 0; i < books.length; i++) {
      let b = await dbGetFile(books[i].id);
      if (!b && typeof cloudGetFile === 'function') {
        const res = await cloudGetFile(books[i].id);
        b = res?.data;
      }
      const buf = typeof toZipBuffer === 'function' ? await toZipBuffer(b) : b;
      if (buf) z.file(`books/${i}.epub`, buf);
    }
    const blob = await z.generateAsync({ type: 'blob', compression: 'STORE' });
    busy(false);
    await outFile(blob, `EBH-backup-${stamp()}.zip`);
  } catch (e) { busy(false); toast('Sao lưu lỗi: ' + e.message, 4000); }
}

// Khôi phục từ .json (chỉ tiến độ, khớp theo tên + dung lượng) hoặc .zip (cả sách)
async function applyProg(b, p) {
  const now = Date.now();
  Object.assign(b, {
    chapter: Math.max(0, Math.min(p.chapter || 0, Math.max(0, (b.total || 1) - 1))),
    scroll: p.scroll || 0,
    opened: p.opened ?? b.opened,
    completed: p.completed ?? b.completed,
    pinned: p.pinned ?? b.pinned,
    archived: p.archived !== undefined ? !!p.archived : !!b.archived,
    progressUpdatedAt: now,
    updatedAt: now
  });
  await dbPutMeta(b);
}
async function restoreFile(file) {
  busy(true, 'Đang khôi phục...');
  let ok = 0, miss = 0;
  try {
    let meta, zip = null;
    if (/\.json$/i.test(file.name)) meta = JSON.parse(await file.text());
    else {
      await loadJSZip(); zip = await JSZip.loadAsync(file);
      const mf = zip.file('meta.json');
      if (!mf) throw new Error('Không tìm thấy meta.json trong file sao lưu');
      meta = JSON.parse(await mf.async('string'));
    }
    if (!meta || (meta.app !== 'EBH' && meta.app !== 'EbookByHeu') || !Array.isArray(meta.books)) throw new Error('Không phải file sao lưu của EbookByHeu');
    for (let i = 0; i < meta.books.length; i++) {
      const p = meta.books[i], pKey = canonicalBookKey(p.name);
      const cur = books.find(b => canonicalBookKey(b.name) === pKey);
      if (cur) { await applyProg(cur, p); ok++; }
      else if (zip && zip.file(`books/${i}.epub`)) {
        try { await addBlob(await zip.file(`books/${i}.epub`).async('blob'), p.name + '.epub', p); ok++; }
        catch (e) { miss++; }
      } else miss++;
    }
    toast(`Đã khôi phục ${ok} sách` + (miss ? `, bỏ qua ${miss} (chưa có file EPUB)` : ''), 4500);
  } catch (e) { toast('Khôi phục lỗi: ' + e.message, 4500); }
  busy(false); await refresh();
}

// 4. Menu ở nút cài đặt góc phải header
const menuEl = document.createElement('div');
menuEl.className = 'pop hidden';
menuEl.innerHTML = `
  <div class="theme-block">
    <div class="theme-label">Màu nền</div>
    <div class="theme-swatches">
      <button type="button" class="swatch" data-theme-opt="dark" title="Tối" aria-label="Màu tối"></button>
      <button type="button" class="swatch" data-theme-opt="white" title="Trắng" aria-label="Màu trắng"></button>
      <button type="button" class="swatch" data-theme-opt="gray" title="Xám rất nhạt" aria-label="Màu xám rất nhạt"></button>
      <button type="button" class="swatch" data-theme-opt="beige" title="Be" aria-label="Màu be"></button>
      <button type="button" class="swatch" data-theme-opt="sand" title="Vàng cát" aria-label="Màu vàng cát"></button>
      <button type="button" class="swatch" data-theme-opt="eink" title="E-ink" aria-label="Màu E-ink"></button>
    </div>
  </div>
  <div class="pop-sep"></div>
  <button data-a="install">${ic('home', 15)}<span>Cài PWA</span></button>
  <button data-a="reload">${ic('reload', 15)}<span>Tải lại trang</span></button>
  <button data-a="restore">${ic('filePlus', 15)}<span>Khôi phục từ file</span></button>
  <button data-a="prog">${ic('download', 15)}<span>Sao lưu tiến độ (.json)</span></button>
  <button data-a="all">${ic('archive', 15)}<span>Sao lưu cả sách (.zip)</span></button>
  <button data-a="tabs">${ic('eye', 15)}<span>Ẩn thanh tab</span></button>
  <input type="file" id="restoreFile" accept=".json,.zip,application/json,application/zip" hidden>`;
document.body.appendChild(menuEl);
function syncTabsLabel() {
  const sp = menuEl.querySelector('button[data-a="tabs"] span');
  if (sp) sp.textContent = document.querySelector('.nav-row')?.classList.contains('hidden') ? 'Hiện thanh tab' : 'Ẩn thanh tab';
}
$('hdrBtn').onclick = e => {
  e.stopPropagation();
  if (typeof closeBookMenu === 'function') closeBookMenu();
  syncTabsLabel();
  menuEl.classList.toggle('hidden');
};
document.addEventListener('click', e => { if (!e.target.closest('.pop')) menuEl.classList.add('hidden'); });
menuEl.addEventListener('click', e => {
  const a = e.target.closest('button[data-a]')?.dataset.a; if (!a) return;
  menuEl.classList.add('hidden');
  if (a === 'reload') {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then(regs => Promise.all(regs.map(r => r.update()))).catch(()=>{}).finally(() => location.reload());
    } else {
      location.reload();
    }
  }
  else if (a === 'prog') exportProgress();
  else if (a === 'all') exportAll();
  else if (a === 'restore') $('restoreFile').click();
  else if (a === 'install') installApp();
  else if (a === 'tabs') { document.querySelector('.nav-row')?.classList.toggle('hidden'); syncTabsLabel(); }
});
$('restoreFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) restoreFile(f); };
