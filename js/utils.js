/* ============ Icon (Lucide, SVG inline) ============ */
const P = {
  book:'<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
  chevD:'<path d="m6 9 6 6 6-6"/>', chevU:'<path d="m18 15-6-6-6 6"/>',
  chevL:'<path d="m15 18-6-6 6-6"/>', chevR:'<path d="m9 18 6-6-6-6"/>',
  updown:'<path d="m7 15 5 5 5-5M7 9l5-5 5 5"/>',
  search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  clip:'<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
  filePlus:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
  filter:'<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
  pin:'<path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 1 1 0 0 0 1-1V4a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1 1 1 0 0 1 1 1z"/>',
  pinFill:'<path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 1 1 0 0 0 1-1V4a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1 1 1 0 0 1 1 1z" fill="currentColor"/>',
  head:'<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
  x:'<path d="M18 6 6 18M6 6l12 12"/>',
  back:'<path d="m12 19-7-7 7-7M19 12H5"/>',
  dots:'<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>',
  check:'<path d="M20 6 9 17l-5-5"/>',
  lib:'<path d="m16 6 4 14M12 6v14M8 8v12M4 4v16"/>',
  file:'<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  checkSq:'<path d="M12 3H7a4 4 0 0 0-4 4v10a4 4 0 0 0 4 4h10a4 4 0 0 0 4-4v-4"/><path d="m9 11.5 3 3L21 4.5"/>',
  download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  archive:'<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
  settings:'<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  home:'<path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M10 21v-5a2 2 0 0 1 4 0v5"/>',
  reload:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  eye:'<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  bookshelf:'<rect x="2" y="5" width="4.5" height="16" rx="0.5"/><rect x="6.5" y="2" width="5" height="19" rx="0.5"/><rect x="11.5" y="9" width="6" height="12" rx="0.5"/><rect x="17.5" y="3" width="4.5" height="18" rx="0.5"/><path d="M2 16h4.5M6.5 6h5M6.5 17h5M13.5 12h2v2h-2zM17.5 15h4.5M17.5 18h4.5"/>',
};
const EBH_CLIENT_ID = (typeof crypto !== 'undefined' && crypto.randomUUID)
  ? crypto.randomUUID()
  : (Date.now().toString(36) + Math.random().toString(36).slice(2));
const COMPLETED_TITLE_RE = /(?:^|[\[\(\s\-_])(?:full|hoàn|trọn bộ|toàn tập)(?=$|[\]\)\s\-_])/iu;

const ic = (n,s) => `<svg class="i" viewBox="0 0 24 24"${s?` style="width:${s}px;height:${s}px"`:''}>${P[n] || ''}</svg>`;
document.querySelectorAll('[data-i]').forEach(e => {
  e.outerHTML = ic(e.dataset.i);
});
const $ = id => document.getElementById(id);

/* ============ Tiện ích ============ */
function toast(msg, ms=2600){
  const t = document.createElement('div'); t.className='toast'; t.setAttribute('role','status'); t.setAttribute('aria-live','polite'); t.textContent=msg; document.body.appendChild(t);
  setTimeout(()=>t.remove(), ms);
}
let spinEl;
const busy = (on,txt='Đang xử lý...') => { spinEl?.remove(); if(on){ spinEl=document.createElement('div'); spinEl.className='spin'; spinEl.setAttribute('role','status'); spinEl.setAttribute('aria-live','assertive'); spinEl.textContent=txt; document.body.appendChild(spinEl);} };
const fmtNum = n => (Number(n) || 0).toLocaleString('vi-VN');
const fmtSize = b => { const n = Number(b) || 0; if(n <= 0) return '0 MB'; return n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1048576).toFixed(1) + ' MB'; };
function ago(t){
  if(!t || !Number.isFinite(t)) return '—';
  const s=Math.max(0,(Date.now()-t)/1000);
  if(s<60) return 'Vừa xong';
  if(s<3600) return Math.floor(s/60)+' phút trước';
  if(s<86400) return Math.floor(s/3600)+' giờ trước';
  return Math.floor(s/86400)+' ngày trước';
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const canonicalBookKey = name => String(name || '').normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');
const debounce = (f,ms) => { let t; const fn = (...a)=>{ clearTimeout(t); t=setTimeout(()=>f(...a),ms); }; fn.cancel = () => clearTimeout(t); return fn; };

function cleanChapterTitle(t){
  if(!t) return '';
  t = t.trim().replace(/^[\s\r\n]+|[\s\r\n]+$/g, '');
  if(t.includes('\n')) t = t.split('\n')[0].trim();

  // Tự động làm sạch tiền tố số thứ tự file/cào thừa (VD: '713. Chương 673...' -> 'Chương 673...')
  t = t.replace(/^(?:\[?\d+\]?[\s.:\-_]+)(?=(?:Chương|Hồi|Quyển|Tiết|Tập|Chapter|Chap|Phần|Ngoại truyện|Phiên ngoại|Thông báo|Lời tác giả)\b)/iu, '').trim();

  // Giữ nguyên 100% các tiêu đề tự thêm (như 'Chương ? : "..."', 'Chương 1: "..."') và mọi tiêu đề hợp lệ <= 100 ký tự
  if(t.length <= 100) return t;

  // Chỉ can thiệp khi tiêu đề bị cào dính cả đoạn văn bất thường (> 100 ký tự)
  // 1. Số bị dính chữ hoa (VD: 'Chương 1369: Phần Viêm Cốc 2Bình tĩnh...')
  const mNum = t.match(/^(.*?\b(?:Chương|Hồi|Quyển|Tiết|Tập|Chapter|Chap)\s+\d+[^0-9]*?\d+)(?=[A-ZÀ-Ỹ][a-zà-ỹ])/u);
  if(mNum && mNum[1].length <= 80) return mNum[1].trim();

  // 2. Dính lời thoại mở đầu dài (> 40 ký tự) sau dấu hai chấm
  const mQuote = t.match(/^(.*?[^:.\s]+)\s*[:.]\s*[“"'](.{40,})[”"']?$/);
  if(mQuote && mQuote[1].length <= 80 && mQuote[1].length >= 3) return mQuote[1].trim();

  // 3. Có khoảng trắng kép hoặc tab phân cách với đoạn văn
  const mSpace = t.match(/^(.*?)\s{2,}/);
  if(mSpace && mSpace[1].length <= 80) return mSpace[1].trim();

  // 4. Có dấu chấm câu phân cách
  const mDot = t.match(/^(.*?\b(?:Chương|Hồi|Quyển|Tiết|Tập|Chapter)\s+\d+[^.]*?)\.\s+/u);
  if(mDot && mDot[1].length <= 80) return mDot[1].trim();

  // 5. Cắt ngắn an toàn nếu quá dài
  return t.slice(0, 80).trim() + '...';
}

/* ============ Giao diện màu (Themes) ============ */
const THEMES = {
  dark: { name: 'Tối', bar: '#131518' },
  white: { name: 'Trắng', bar: '#fafafa' },
  gray: { name: 'Xám rất nhạt', bar: '#eceef1' },
  beige: { name: 'Màu be', bar: '#ede5d8' },
  sand: { name: 'Vàng cát', bar: '#e0ceb7' },
  eink: { name: 'E-ink', bar: '#e3e2dc' }
};

function applyTheme(id, { notify = false, fromSync = false } = {}) {
  const key = THEMES[id] ? id : 'dark';
  document.documentElement.dataset.theme = key;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEMES[key].bar);
  try { localStorage.setItem('ebh_theme', key); } catch (e) {}
  document.querySelectorAll('[data-theme-opt]').forEach(btn => {
    const active = btn.dataset.themeOpt === key;
    btn.classList.toggle('on', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  if (notify) toast('Giao diện: ' + THEMES[key].name, 1400);
  if (!fromSync && notify && typeof cloudSaveSettings === 'function') cloudSaveSettings();
}

document.addEventListener('click', e => {
  const btn = e.target.closest('[data-theme-opt]');
  if (!btn) return;
  e.stopPropagation();
  applyTheme(btn.dataset.themeOpt, { notify: true });
});

applyTheme((() => { try { return localStorage.getItem('ebh_theme'); } catch (e) { return null; } })() || 'dark', { fromSync: true });


