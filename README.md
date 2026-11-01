# E-BookByHeu - Website Đọc Truyện Chữ Trực Tuyến

> **Dự án Website Đọc Truyện Chữ Hiện Đại phong cách luottruyen21.com**  
> Xây dựng với **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, và **Supabase (PostgreSQL, Auth, RLS)**.

---

## 🚀 Giới Thiệu Tổng Quan
**E-BookByHeu** là nền tảng đọc tiểu thuyết, truyện chữ trực tuyến với giao diện tối (Dark Theme) tương tự các website truyện hàng đầu, điểm nhấn màu xanh neon và cam hổ phách. Nền tảng được tối ưu hóa hiển thị trên di động lẫn máy tính, trang bị hệ thống phân quyền 3 lớp (Frontend - Middleware - Database RLS), công cụ đọc truyện tùy biến sâu (phông chữ, cỡ chữ, giãn dòng, màu nền), trình quản trị Admin toàn diện với tính năng nhập văn bản hàng loạt bằng file `.txt`.

---

## 🔑 Tài Khoản Demo

| Vai Trò | Email Đăng Nhập | Mật Khẩu | Quyền Hạn |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@demo.com` | `Admin@123` | Toàn quyền quản trị tại `/admin`: Quản lý truyện, chapters, thể loại, user, bình luận |
| **Độc giả (User)** | `user@demo.com` | `User@123` | Đọc truyện, theo dõi truyện, lưu lịch sử, đánh giá sao, bình luận |
| **Khách (Guest)** | *(Không cần đăng nhập)* | *(Trống)* | Đọc truyện, tra cứu, tìm kiếm (Bị chặn theo dõi, bình luận, chấm sao) |

> 💡 *Trang đăng nhập `/auth/login` có sẵn nút **"Admin Demo"** và **"User Demo"** để điền nhanh thông tin trong 1 click.*

---

## 🛠️ Công Nghệ Sử Dụng
- **Frontend / Full-stack**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide Icons.
- **Backend / Database**: Supabase (PostgreSQL, Row Level Security RLS, Triggers, Functions).
- **Phân Quyền & Bảo Mật**: Next.js Middleware route protection + Session cookies + Supabase Auth / Local Storage Hybrid Layer + Chống tấn công XSS.
- **Triển Khai (Deployment)**: Vercel (Edge Network, Serverless SSR).

---

## 📋 Danh Sách Chức Năng Đã Hoàn Thành (100%)

### 1. Phân Quyền & Bảo Mật
- [x] Phân quyền chặt chẽ 3 lớp: Frontend (ẩn nút/chuyển hướng), Backend (Next.js Middleware bảo vệ `/admin/*`, `/tai-khoan/*`, `/theo-doi/*`), Database (Row Level Security - RLS).
- [x] Chống tấn công XSS ở toàn bộ nội dung bình luận và đầu vào người dùng.

### 2. Trải Nghiệm Độc Giả (User & Guest)
- [x] **Trang chủ**:
  - Lưới truyện gồm ảnh bìa, tên truyện, rating sao, lượt xem, nhãn "ĐỘC QUYỀN", danh sách 3 chapter mới nhất kèm thời gian tương đối ("x phút trước").
  - 2 Tab chuyển đổi: "Truyện mới cập nhật" và "Đọc truyện chọn lọc".
  - Thanh phân trang chuyển trang linh hoạt.
  - Banner Hero nổi bật tôn vinh các tác phẩm độc quyền tuyển chọn.
- [x] **Menu điều hướng**: Trang chủ, Theo dõi, Lịch sử, Thể loại (dropdown), Xếp hạng (dropdown: Ngày/Tuần/Tháng), Tìm kiếm nâng cao, thanh tìm nhanh có popup gợi ý trực tiếp.
- [x] **Sidebar**:
  - "Truyện theo dõi" (hiển thị danh sách truyện user đang theo dõi hoặc thông báo "Không có dữ liệu").
  - Bảng xếp hạng Top Tháng / Top Tuần / Top Ngày với tab chuyển đổi mượt mà.
  - "Bình luận mới": cập nhật avatar, tên, chương truyện, thời gian tương đối và nội dung trích dẫn.
  - Thể loại phổ biến.
- [x] **Trang chi tiết truyện (`/truyen/[slug]`)**:
  - Bìa sắc nét, tiêu đề, tác giả, thể loại, tình trạng, số lượt xem, đánh giá trung bình.
  - Nút "Đọc từ đầu" (vào chương 1), nút "Đọc tiếp" (tự nhận diện chương đọc dở trong lịch sử).
  - Nút "Theo dõi" / "Bỏ theo dõi" tương tác tức thì.
  - Nút "Đánh giá" (mở hộp thoại chấm sao 1-5 sao, mỗi user chỉ đánh giá 1 lần/truyện).
  - Khung tóm tắt truyện có nút xem thêm / thu gọn.
  - Danh sách toàn bộ chapter có ô tìm kiếm chapter và nút đảo thứ tự (Cũ nhất / Mới nhất).
  - Khu vực bình luận truyện.
- [x] **Trang đọc Chapter (`/truyen/[slug]/chuong-[số]`)**:
  - Giao diện đọc truyện chữ thanh lịch, tối ưu thị giác.
  - Nút chuyển chương trước / chương sau tiện lợi.
  - Modal danh mục chọn nhanh chương truyện bất kỳ.
  - Thanh công cụ tùy chỉnh đọc (Reader Toolbar): Cỡ chữ (14-30px), Phông chữ (Không chân, Có chân, Máy tính), Giãn dòng (1.5, 1.8, 2.2), Màu nền (Tối, OLED Đen Tuyệt Đối, Vàng Giấy Sepia, Sáng).
  - Tự động lưu cấu hình cài đặt vào `localStorage`.
  - Tự động ghi nhớ tiến độ và lưu lịch sử đọc của người dùng.
  - Khung bình luận riêng cho từng chapter.
- [x] **Tài khoản & Cá nhân hóa**:
  - Đăng ký, Đăng nhập, Đăng xuất an toàn.
  - Trang hồ sơ cá nhân (`/tai-khoan`): đổi họ tên, đổi ảnh đại diện (chọn từ preset hoặc nhập URL), đổi mật khẩu.
  - Tủ truyện theo dõi (`/theo-doi`).
  - Lịch sử đọc (`/lich-su`): xem lại các chương đã đọc, nút đọc tiếp, nút xóa từng mục hoặc xóa sạch lịch sử.
- [x] **Tìm kiếm nâng cao (`/tim-kiem`)**: Lọc kết hợp từ khóa, thể loại, tình trạng (Đang ra / Hoàn thành), sắp xếp (Mới cập nhật, Lượt xem nhiều, Rating cao).
- [x] **Bảng xếp hạng (`/xep-hang`)**: Bảng xếp hạng Top Ngày, Top Tuần, Top Tháng.

### 3. Trang Quản Trị Admin (`/admin`)
- [x] **Dashboard tổng quan**: 4 thẻ thống kê (Tổng truyện, Tổng user, Tổng chapter, Lượt xem hôm nay), phím tắt thao tác nhanh, danh sách truyện mới nhất và user mới nhất.
- [x] **Quản lý truyện (`/admin/truyen`)**:
  - Danh sách bảng truyện đầy đủ thông tin.
  - Thêm truyện mới / Sửa thông tin truyện.
  - Upload hoặc chọn ảnh bìa mẫu.
  - Bật / tắt nhãn "Độc quyền", gắn nhiều thể loại, chọn tác giả, tình trạng.
  - Nút ẩn / hiện truyện ra trang chủ.
  - Xóa truyện vĩnh viễn (xóa kèm các chapter).
- [x] **Quản lý Chapter (`/admin/truyen/[id]/chapters`)**:
  - Thêm chapter đơn lẻ với ô soạn thảo văn bản lớn.
  - Sửa / Xóa chapter.
  - **Đăng nhiều chapter cùng lúc (Batch Import)**: tải file `.txt` hoặc dán văn bản thô, hệ thống tự động bóc tách thành nhiều chapter theo tiêu đề `=== Chương X: Tiêu đề ===`.
- [x] **Quản lý Thể loại & Tác giả (`/admin/the-loai`)**: Thêm mới thể loại, sửa, xóa thể loại.
- [x] **Quản lý Người dùng (`/admin/users`)**: Xem danh sách thành viên, khóa / mở khóa tài khoản, chuyển đổi quyền hạn giữa User và Admin.
- [x] **Quản lý Bình luận (`/admin/binh-luan`)**: Xem toàn bộ bình luận trên website, liên kết trực tiếp đến truyện/chương, xóa bình luận vi phạm quy chuẩn cộng đồng.

---

## 🗄️ Cấu Trúc Cơ Sở Dữ Liệu & RLS (Supabase)

File migration và seed được đặt tại:
- `supabase/migrations/20261101_init_schema.sql` (Chứa định nghĩa toàn bộ bảng, khóa ngoại, index, triggers cập nhật rating, và các policies Row Level Security).
- `supabase/seed.sql` (Chứa dữ liệu khởi tạo mẫu gồm thể loại, 12 bộ truyện, chapter, bình luận và cấu hình tài khoản).

### Các bảng dữ liệu chính:
1. `profiles`: id (UUID, liên kết auth.users), email, full_name, avatar_url, role ('admin' | 'user'), is_banned, created_at.
2. `stories`: id, title, slug, cover_image, author, description, status ('ongoing' | 'completed'), is_exclusive, views, rating_avg, rating_count, is_hidden.
3. `chapters`: id, story_id, chapter_number, title, content (TEXT lớn), views, created_at.
4. `genres`: id, name, slug, description.
5. `story_genres`: story_id, genre_id.
6. `follows`: id, user_id, story_id, created_at.
7. `reading_history`: id, user_id, story_id, chapter_id, chapter_number, updated_at.
8. `comments`: id, user_id, story_id, chapter_id (optional), content, created_at.
9. `ratings`: id, user_id, story_id, score (1-5), review, created_at (UNIQUE per user & story).
10. `story_views`: id, story_id, viewed_at (phục vụ tính Top Ngày, Tuần, Tháng).

---

## 💻 Hướng Dẫn Cài Đặt & Chạy Cục Bộ (Local)

### 1. Yêu cầu môi trường
- Node.js version 18 trở lên (khuyên dùng Node 20 hoặc 24).
- Trình quản lý gói npm hoặc yarn / pnpm.

### 2. Cài đặt các gói phụ thuộc
```bash
git clone <repo-url>
cd ebook-by-heu
npm install
```

### 3. Cấu hình biến môi trường
Sao chép file `.env.example` thành `.env.local`:
```bash
cp .env.example .env.local
```
Điền các giá trị của bạn nếu kết nối Supabase thật:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key-here
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```
*(Nếu chưa cấu hình Supabase, hệ thống tự động chạy ở chế độ High-Fidelity Demo Data Layer với đầy đủ 12 truyện, 60+ chapter, tài khoản demo và lưu dữ liệu cục bộ mà không gặp bất kỳ lỗi nào!)*

### 4. Chạy chế độ phát triển (Development)
```bash
npm run dev
```
Truy cập trình duyệt tại: `http://localhost:3000`

### 5. Build kiểm tra sản phẩm (Production Build)
```bash
npm run build
npm run start
```

---

## ☁️ Hướng Dẫn Triển Khai Lên Vercel (Deploy)

### Cách 1: Triển khai qua GitHub (Khuyên dùng)
1. Tạo một repository mới trên tài khoản GitHub của bạn (ví dụ `ebook-by-heu`).
2. Push mã nguồn lên GitHub:
   ```bash
   git remote add origin https://github.com/<your-username>/ebook-by-heu.git
   git branch -M main
   git push -u origin main
   ```
3. Truy cập [Vercel Dashboard](https://vercel.com/dashboard) -> Chọn **"Add New"** -> **"Project"**.
4. Chọn repository `ebook-by-heu`.
5. Trong mục **Environment Variables**, thêm các biến nếu muốn dùng Supabase (hoặc để trống để dùng demo mode).
6. Bấm **"Deploy"**. Vercel sẽ tự động build và cấp domain demo dạng `https://ebook-by-heu.vercel.app`.

### Cách 2: Triển khai bằng Vercel CLI
```bash
npm i -g vercel
vercel login
vercel --prod
```

---

## 📦 File Mã Nguồn Đóng Gói
Toàn bộ mã nguồn đã được đóng gói thành file zip sạch tại:
`ebook-by-heu-source.zip`
(Có thể giải nén và chạy ngay lập tức bằng `npm install && npm run dev`).
