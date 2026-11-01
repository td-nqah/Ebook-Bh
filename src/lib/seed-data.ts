import { Genre, Story, Chapter, Comment, Profile } from '@/types';

export const DEMO_GENRES: Genre[] = [
  { id: 'g-1', name: 'Tiên Hiệp', slug: 'tien-hiep', description: 'Tu chân luyện khí, đắc đạo thành tiên, phi thăng thượng giới.' },
  { id: 'g-2', name: 'Huyền Huyễn', slug: 'huyen-huyen', description: 'Thế giới ma pháp, võ hồn thức tỉnh, sức mạnh vô song.' },
  { id: 'g-3', name: 'Khoa Huyễn', slug: 'khoa-huyen', description: 'Công nghệ tương lai, cơ giáp không gian, thám hiểm vũ trụ.' },
  { id: 'g-4', name: 'Đô Thị', slug: 'do-thi', description: 'Cuộc sống hiện đại, thương trường hào môn, cao thủ quy ẩn.' },
  { id: 'g-5', name: 'Hệ Thống', slug: 'he-thong', description: 'Nhận được hệ thống vô địch, làm nhiệm vụ thăng cấp thần tốc.' },
  { id: 'g-6', name: 'Trọng Sinh', slug: 'trong-sinh', description: 'Sống lại kiếp trước, nghịch chuyển càn khôn, bù đắp tiếc nuối.' },
  { id: 'g-7', name: 'Mạt Thế', slug: 'mat-the', description: 'Thảm họa tận thế, sinh tồn zombie, xây dựng căn cứ.' },
  { id: 'g-8', name: 'Võ Hiệp', slug: 'vo-hiep', description: 'Giang hồ ân oán, đao quang kiếm ảnh, hào sảng trượng nghĩa.' },
  { id: 'g-9', name: 'Dị Giới', slug: 'di-gioi', description: 'Xuyên không thế giới khác, khám phá lục địa huyền bí.' },
  { id: 'g-10', name: 'Lịch Sử', slug: 'lich-su', description: 'Triều đình phân tranh, mưu đồ định quốc, thống nhất thiên hạ.' },
];

export const DEMO_USERS: Profile[] = [
  {
    id: 'user-admin-1',
    email: 'admin@demo.com',
    full_name: 'Quản Trị Viên (Heu)',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    role: 'admin',
    is_banned: false,
    created_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'user-member-1',
    email: 'user@demo.com',
    full_name: 'Độc Giả Tiêu Biểu',
    avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    role: 'user',
    is_banned: false,
    created_at: '2026-01-10T08:30:00Z',
  },
  {
    id: 'user-member-2',
    email: 'linh.tieu@demo.com',
    full_name: 'Linh Tiêu Tán Nhân',
    avatar_url: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
    role: 'user',
    is_banned: false,
    created_at: '2026-01-15T12:00:00Z',
  },
  {
    id: 'user-member-3',
    email: 'bach.da@demo.com',
    full_name: 'Bách Dạ Mộng',
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    role: 'user',
    is_banned: false,
    created_at: '2026-01-20T14:45:00Z',
  }
];

export const DEMO_STORIES: Story[] = [
  {
    id: 'story-1',
    title: 'Vạn Cổ Đệ Nhất Thần Long',
    slug: 'van-co-de-nhat-than-long',
    cover_image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
    author: 'Cửu Tiêu Chân Nhân',
    description: 'Thiếu niên Lý Thiên Mệnh xuất thân từ hoàng tộc sa sút, linh mạch bị phế, chịu hết mọi lăng nhục. Giữa lúc tuyệt vọng nhất, hắn vô tình mở ra Thần Long Cổ Ấn phong ấn ức vạn năm. Mười vạn đầu Thái Cổ Thần Long trong cơ thể gầm thét, một giọt long huyết đúc lại kim thân vô địch! Từ đây, hắn đạp bằng thiên kiêu các vực, chém yêu ma, nghịch chuyển luân hồi vạn giới!',
    status: 'ongoing',
    is_exclusive: true,
    views: 458200,
    rating_avg: 4.9,
    rating_count: 1420,
    is_hidden: false,
    genres: [DEMO_GENRES[0], DEMO_GENRES[1]],
    created_at: '2026-02-01T08:00:00Z',
    updated_at: '2026-11-01T21:40:00Z',
    latest_chapters: [
      { id: 'ch-1-7', chapter_number: 7, title: 'Chương 7: Thần Long Xuất Uy, Chấn Kinh Toàn Tông', created_at: '2026-11-01T21:40:00Z' },
      { id: 'ch-1-6', chapter_number: 6, title: 'Chương 6: Khiêu Chiến Đệ Nhất Thiên Kiêu', created_at: '2026-11-01T15:20:00Z' },
      { id: 'ch-1-5', chapter_number: 5, title: 'Chương 5: Thái Cổ Luyện Khí Quyết', created_at: '2026-10-31T09:10:00Z' },
    ]
  },
  {
    id: 'story-2',
    title: 'Ta Tu Tiên Bằng Cơ Giáp Khoa Kỹ',
    slug: 'ta-tu-tien-bang-co-giap-khoa-ky',
    cover_image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=600&auto=format&fit=crop&q=80',
    author: 'Thiên Cơ Khách',
    description: 'Một viện sĩ khoa học vật lý lượng tử Địa Cầu ngoài ý muốn xuyên không đến Tu Chân Giới. Người ta tu luyện tụ khí đan điền, còn hắn dùng máy gia tốc hạt năng lượng cao để nạp linh khí; người ta dùng phi kiếm ngự không, hắn chế tạo cơ giáp Nano hạt nhân dẫn đường siêu thanh! Khi các lão tổ tu tiên mở ra đại trận hộ sơn, hắn chỉ mỉm cười gạt công tắc pháo phản vật chất...',
    status: 'ongoing',
    is_exclusive: true,
    views: 312500,
    rating_avg: 4.8,
    rating_count: 980,
    is_hidden: false,
    genres: [DEMO_GENRES[0], DEMO_GENRES[2], DEMO_GENRES[4]],
    created_at: '2026-02-05T10:00:00Z',
    updated_at: '2026-11-01T20:15:00Z',
    latest_chapters: [
      { id: 'ch-2-6', chapter_number: 6, title: 'Chương 6: Pháo Lượng Tử Bắn Hạ Kim Đan', created_at: '2026-11-01T20:15:00Z' },
      { id: 'ch-2-5', chapter_number: 5, title: 'Chương 5: Động Cơ Linh Thạch Phản Ứng Nhiệt Hạch', created_at: '2026-10-31T18:00:00Z' },
      { id: 'ch-2-4', chapter_number: 4, title: 'Chương 4: Thí Nghiệm Đan Dược Siêu Dẫn', created_at: '2026-10-30T11:30:00Z' },
    ]
  },
  {
    id: 'story-3',
    title: 'Quỷ Bí Vương Toạ: Chiêm Bặc Gia',
    slug: 'quy-bi-vuong-toa-chiem-bac-gia',
    cover_image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
    author: 'Vụ Đô Ẩn Sĩ',
    description: 'Trong làn sương mù dày đặc của thành phố hơi nước thế kỷ 19, máy móc hơi nước gầm rú đan xen với những tà thần cổ xưa ẩn náu trong bóng tối. Tỉnh lại từ một nghi thức tế lễ đẫm máu, Klein phát hiện bản thân có thể bước lên cung điện sương mù xám bí ẩn. Nắm giữ lá bài số phận, từng bước giải mã sự thật về thần linh và bản ngã của thế giới.',
    status: 'ongoing',
    is_exclusive: true,
    views: 520000,
    rating_avg: 5.0,
    rating_count: 2150,
    is_hidden: false,
    genres: [DEMO_GENRES[1], DEMO_GENRES[8]],
    created_at: '2026-01-20T09:00:00Z',
    updated_at: '2026-11-01T19:00:00Z',
    latest_chapters: [
      { id: 'ch-3-6', chapter_number: 6, title: 'Chương 6: Tụ Hội Bên Trên Sương Mù', created_at: '2026-11-01T19:00:00Z' },
      { id: 'ch-3-5', chapter_number: 5, title: 'Chương 5: Ma Dược Chiêm Bặc Gia', created_at: '2026-10-31T14:00:00Z' },
      { id: 'ch-3-4', chapter_number: 4, title: 'Chương 4: Tiểu Đội Kẻ Trừng Phạt Nighthawk', created_at: '2026-10-29T22:15:00Z' },
    ]
  },
  {
    id: 'story-4',
    title: 'Đại Phụng Thần Bộ: Phá Án Định Giang Sơn',
    slug: 'dai-phung-than-bo-pha-an-dinh-giang-son',
    cover_image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
    author: 'Hứa Lãng',
    description: 'Tốt nghiệp cảnh sát hình sự hiện đại, ngoài ý muốn xuyên thành một tiểu khoái sai tại Đại Phụng vương triều phong kiến. Ở đây có nho đạo hạo nhiên chính khí, yêu ma hoành hành, thuật sĩ mưu đồ quỷ quyệt. Bắt đầu từ vụ án ngân lượng thuế biến mất ly kỳ, hắn dùng tư duy trinh thám hình sự hiện đại bóc trần từng tầng âm mưu thâm cung!',
    status: 'completed',
    is_exclusive: false,
    views: 389000,
    rating_avg: 4.7,
    rating_count: 890,
    is_hidden: false,
    genres: [DEMO_GENRES[1], DEMO_GENRES[9], DEMO_GENRES[7]],
    created_at: '2026-01-10T08:00:00Z',
    updated_at: '2026-10-28T16:00:00Z',
    latest_chapters: [
      { id: 'ch-4-6', chapter_number: 6, title: 'Chương 6: Phù Đổng Chấn Nộ, Chém Giặc Quan Trường', created_at: '2026-10-28T16:00:00Z' },
      { id: 'ch-4-5', chapter_number: 5, title: 'Chương 5: Phá Án Trong Vòng Ba Khắc', created_at: '2026-10-27T10:00:00Z' },
      { id: 'ch-4-4', chapter_number: 4, title: 'Chương 4: Thuật Luyện Kim Của Tư Thiên Giám', created_at: '2026-10-25T14:30:00Z' },
    ]
  },
  {
    id: 'story-5',
    title: 'Toàn Cầu Băng Phong: Ta Chế Tạo Hầm Trú Ẩn Tận Thế',
    slug: 'toan-cau-bang-phong-ta-che-tao-ham-tru-an-tan-the',
    cover_image: 'https://images.unsplash.com/photo-1548263594-a71ea65a8598?w=600&auto=format&fit=crop&q=80',
    author: 'Hắc Ám Hỏa Thiêu',
    description: 'Thế giới rơi vào kỷ băng hà cực đoan, nhiệt độ hạ xuống âm 70 độ C, 95% nhân loại diệt vong trong giá lạnh và đói rét. Kiếp trước Trần Dực bị bạn gái và hàng xóm phản bội đến chết. May mắn trọng sinh về trước tận thế 1 tháng, hắn kích hoạt không gian dị năng tích trữ vật tư trị giá trăm tỷ, chế tạo pháo đài trú ẩn an toàn nhất hành tinh!',
    status: 'ongoing',
    is_exclusive: true,
    views: 410800,
    rating_avg: 4.8,
    rating_count: 1250,
    is_hidden: false,
    genres: [DEMO_GENRES[6], DEMO_GENRES[5], DEMO_GENRES[4]],
    created_at: '2026-02-10T11:00:00Z',
    updated_at: '2026-11-01T17:30:00Z',
    latest_chapters: [
      { id: 'ch-5-6', chapter_number: 6, title: 'Chương 6: Bão Tuyết Hạ Xuống Âm 60 Độ', created_at: '2026-11-01T17:30:00Z' },
      { id: 'ch-5-5', chapter_number: 5, title: 'Chương 5: Thu Gom Toàn Bộ Kho Lương Thực', created_at: '2026-10-31T20:00:00Z' },
      { id: 'ch-5-4', chapter_number: 4, title: 'Chương 4: Gia Cố Pháo Đài Hợp Kim Titan', created_at: '2026-10-30T15:20:00Z' },
    ]
  },
  {
    id: 'story-6',
    title: 'Kiếm Đạo Độc Tôn: Nhất Kiếm Phá Vạn Pháp',
    slug: 'kiem-dao-doc-ton-nhat-kiem-pha-van-phap',
    cover_image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80',
    author: 'Thương Hải Nhất Diệp',
    description: 'Kiếm giả, thẳng thắn dũng mãnh, ninh chiết bất loan! Giang Phàm sinh ra với tàn kiếm phế thể, nhưng sở hữu kiếm tâm thông minh tuyệt đỉnh vạn năm khó gặp. Một thanh thiết kiếm rỉ sét, một bầu rượu cay nồng, độc bộ giang hồ. Ta có một kiếm, có thể dời non, lấp biển, trảm thần, khai thiên môn!',
    status: 'ongoing',
    is_exclusive: false,
    views: 298400,
    rating_avg: 4.6,
    rating_count: 730,
    is_hidden: false,
    genres: [DEMO_GENRES[7], DEMO_GENRES[0]],
    created_at: '2026-01-25T14:00:00Z',
    updated_at: '2026-11-01T14:10:00Z',
    latest_chapters: [
      { id: 'ch-6-6', chapter_number: 6, title: 'Chương 6: Kiếm Khí Trùng Tiêu Chém Yêu Vương', created_at: '2026-11-01T14:10:00Z' },
      { id: 'ch-6-5', chapter_number: 5, title: 'Chương 5: Bách Bộ Phi Kiếm', created_at: '2026-10-30T16:00:00Z' },
      { id: 'ch-6-4', chapter_number: 4, title: 'Chương 4: Luận Kiếm Trên Đỉnh Thái Sơn', created_at: '2026-10-28T19:40:00Z' },
    ]
  },
  {
    id: 'story-7',
    title: 'Ta Thật Không Phải Khí Vận Chi Tử',
    slug: 'ta-that-khong-phai-khi-van-chi-tu',
    cover_image: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
    author: 'Vô Địch Tiểu Điềm Điềm',
    description: 'Trầm Thiên xuyên không vào thánh địa tu tiên, phát hiện mình có thể nhìn thấy vòng hào quang cơ duyên của người khác! Hắn cẩn thận từng li từng tí kết giao với các nhân vật chính khí vận nghịch thiên, ăn ké cơ duyên, nhưng không ngờ lại bị toàn bộ tu chân giới ngộ nhận hắn là Thiên Đạo Chi Tử tái thế giáng trần!',
    status: 'ongoing',
    is_exclusive: false,
    views: 345000,
    rating_avg: 4.7,
    rating_count: 850,
    is_hidden: false,
    genres: [DEMO_GENRES[0], DEMO_GENRES[4]],
    created_at: '2026-02-12T10:00:00Z',
    updated_at: '2026-11-01T11:20:00Z',
    latest_chapters: [
      { id: 'ch-7-5', chapter_number: 5, title: 'Chương 5: Thánh Chủ Cũng Phải Quỳ Bái', created_at: '2026-11-01T11:20:00Z' },
      { id: 'ch-7-4', chapter_number: 4, title: 'Chương 4: Cơ Duyên Màu Tím Của Sư Huynh', created_at: '2026-10-30T10:00:00Z' },
      { id: 'ch-7-3', chapter_number: 3, title: 'Chương 3: Hào Quang Trùng Thiên', created_at: '2026-10-28T12:00:00Z' },
    ]
  },
  {
    id: 'story-8',
    title: 'Đô Thị Thần Hào: Điểm Danh Mỗi Ngày Thưởng Vạn Tỷ',
    slug: 'do-thi-than-hao-diem-danh-moi-ngay-thuong-van-ty',
    cover_image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&auto=format&fit=crop&q=80',
    author: 'Ngân Hà Chi Thần',
    description: 'Chàng sinh viên làm thêm Lâm Tiêu vừa bị phú nhị đại cướp mất tình đầu, ngay khoảnh khắc tuyệt vọng nhất thì hệ thống Thần Hào thức tỉnh. Ngày đầu tiên điểm danh: Tặng tòa nhà Landmark 81 tầng. Ngày thứ hai: Tặng 100 chiếc siêu xe Pagani giới hạn. Ngày thứ ba: Nắm giữ 51% cổ phần tập đoàn công nghệ lớn nhất thế giới!',
    status: 'ongoing',
    is_exclusive: true,
    views: 265000,
    rating_avg: 4.5,
    rating_count: 620,
    is_hidden: false,
    genres: [DEMO_GENRES[3], DEMO_GENRES[4]],
    created_at: '2026-02-15T15:00:00Z',
    updated_at: '2026-11-01T08:45:00Z',
    latest_chapters: [
      { id: 'ch-8-5', chapter_number: 5, title: 'Chương 5: Mua Đứt Cả Tuyến Phố Thương Mại', created_at: '2026-11-01T08:45:00Z' },
      { id: 'ch-8-4', chapter_number: 4, title: 'Chương 4: Dạ Tiệc Của Giới Siêu Giàu', created_at: '2026-10-31T09:30:00Z' },
      { id: 'ch-8-3', chapter_number: 3, title: 'Chương 3: Siêu Xe Xuống Phố Chấn Động', created_at: '2026-10-29T17:15:00Z' },
    ]
  },
  {
    id: 'story-9',
    title: 'Mục Thần Truyền Kỳ: Thần Ma Loạn Vũ',
    slug: 'muc-than-truyen-ky-than-ma-loan-vu',
    cover_image: 'https://images.unsplash.com/photo-1514539079130-25950c84af65?w=600&auto=format&fit=crop&q=80',
    author: 'Đế Bá Khách',
    description: 'Đại Khư chi địa, vô cùng nguy hiểm, ban đêm bóng tối nuốt chửng vạn vật. Một đứa trẻ được vớt lên từ dòng sông đục ngầu, được chín vị tàn tật quái dị nuôi dưỡng thành tài: bà cụ điếc nghe tiếng thiên đạo, ông mù nhìn thấu càn khôn, người què đạp chân vỡ hư không. Khi thiếu niên bước ra khỏi Đại Khư, thần ma cũng phải cúi đầu!',
    status: 'ongoing',
    is_exclusive: false,
    views: 415000,
    rating_avg: 4.9,
    rating_count: 1380,
    is_hidden: false,
    genres: [DEMO_GENRES[1], DEMO_GENRES[0]],
    created_at: '2026-01-05T07:00:00Z',
    updated_at: '2026-10-31T22:10:00Z',
    latest_chapters: [
      { id: 'ch-9-5', chapter_number: 5, title: 'Chương 5: Xuất Khư! Thế Giới Bên Ngoài', created_at: '2026-10-31T22:10:00Z' },
      { id: 'ch-9-4', chapter_number: 4, title: 'Chương 4: Chín Vị Lão Sư Dạy Kỹ Năng', created_at: '2026-10-29T14:00:00Z' },
      { id: 'ch-9-3', chapter_number: 3, title: 'Chương 3: Dị Thú Bóng Đêm Thôn Phệ', created_at: '2026-10-27T18:00:00Z' },
    ]
  },
  {
    id: 'story-10',
    title: 'Trọng Sinh Đô Thị Tu Chân Cuồng Thiếu',
    slug: 'trong-sinh-do-thi-tu-chan-cuong-thieu',
    cover_image: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80',
    author: 'Phong Hỏa Hí Chư Hầu',
    description: 'Bắc Huyền Tiên Tôn Độ Kiếp thất bại, thần hồn chuyển sinh trở lại thời điểm 18 tuổi tại Đô Thị. Đời trước hắn yếu đuối nhu nhược, gia đình tan nát, bị kẻ thù giẫm đạp dưới chân. Đời này trở lại với ký ức năm ngàn năm tu tiên, hắn muốn xem ai dám xưng hùng trước mặt bản tôn!',
    status: 'completed',
    is_exclusive: false,
    views: 330000,
    rating_avg: 4.6,
    rating_count: 790,
    is_hidden: false,
    genres: [DEMO_GENRES[3], DEMO_GENRES[5], DEMO_GENRES[0]],
    created_at: '2026-01-18T10:00:00Z',
    updated_at: '2026-10-25T11:00:00Z',
    latest_chapters: [
      { id: 'ch-10-5', chapter_number: 5, title: 'Chương 5: Bái Lạy Tiên Sư', created_at: '2026-10-25T11:00:00Z' },
      { id: 'ch-10-4', chapter_number: 4, title: 'Chương 4: Nhất Chỉ Phá Võ Tông', created_at: '2026-10-23T15:00:00Z' },
      { id: 'ch-10-3', chapter_number: 3, title: 'Chương 3: Đan Dược Cải Tử Hoàn Sinh', created_at: '2026-10-21T09:00:00Z' },
    ]
  },
  {
    id: 'story-11',
    title: 'Xích Tâm Tuần Thiên: Nhân Gian Chính Đạo',
    slug: 'xich-tam-tuan-thien-nhan-gian-chinh-dao',
    cover_image: 'https://images.unsplash.com/photo-1533158307587-828f0a76ef46?w=600&auto=format&fit=crop&q=80',
    author: 'Tình Hà Dĩ Thậm',
    description: 'Dưới bầu trời rộng lớn, thiên hạ các nước tranh phong, yêu tộc rình rập, ma đạo quấy phá. Khương Vọng ôm ấp một trái tim son sắt vì nhân gian mà rút kiếm. Không có hệ thống nghịch thiên, chỉ có mồ hôi và máu tươi đổ trên con đường cầu đạo. Từng bước vấn đỉnh đỉnh cao thiên hạ!',
    status: 'ongoing',
    is_exclusive: true,
    views: 289000,
    rating_avg: 4.9,
    rating_count: 1100,
    is_hidden: false,
    genres: [DEMO_GENRES[0], DEMO_GENRES[7]],
    created_at: '2026-02-02T13:00:00Z',
    updated_at: '2026-10-30T19:00:00Z',
    latest_chapters: [
      { id: 'ch-11-5', chapter_number: 5, title: 'Chương 5: Phong Hoa Tuyệt Đại Khương Thanh Dương', created_at: '2026-10-30T19:00:00Z' },
      { id: 'ch-11-4', chapter_number: 4, title: 'Chương 4: Chiến Trận Hoàng Hà Hội', created_at: '2026-10-28T16:20:00Z' },
      { id: 'ch-11-3', chapter_number: 3, title: 'Chương 3: Kiếm Chiêu Nhật Nguyệt Đồng Huy', created_at: '2026-10-26T10:10:00Z' },
    ]
  },
  {
    id: 'story-12',
    title: 'Chiến Hạm Tinh Tế Cuối Cùng Của Nhân Loại',
    slug: 'chien-ham-tinh-te-cuoi-cung-cua-nhan-loai',
    cover_image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop&q=80',
    author: 'Hắc Ám Sâm Lâm',
    description: 'Năm 3088, hạm đội ngoài hành tinh áp sát hệ Mặt Trời, nền văn minh Trái Đất bước vào hồi kết. Là chỉ huy trưởng của chiến hạm mẫu hạm viễn chinh duy nhất còn sống sót, Tiêu Vũ mang theo tia hy vọng cuối cùng của giống loài nhảy vọt qua lỗ sâu vũ trụ, bắt đầu hành trình phục hưng và thanh trừng giữa muôn ngàn tinh tú!',
    status: 'ongoing',
    is_exclusive: false,
    views: 215000,
    rating_avg: 4.7,
    rating_count: 510,
    is_hidden: false,
    genres: [DEMO_GENRES[2], DEMO_GENRES[6]],
    created_at: '2026-02-14T09:00:00Z',
    updated_at: '2026-10-29T13:30:00Z',
    latest_chapters: [
      { id: 'ch-12-5', chapter_number: 5, title: 'Chương 5: Khởi Động Động Cơ Không Gian Khúc Xạ', created_at: '2026-10-29T13:30:00Z' },
      { id: 'ch-12-4', chapter_number: 4, title: 'Chương 4: Cuộc Gặp Gỡ Với Nền Văn Minh Bậc 2', created_at: '2026-10-27T11:00:00Z' },
      { id: 'ch-12-3', chapter_number: 3, title: 'Chương 3: Tia Chớp Hạt Nhân Phá Hủy Vành Đai', created_at: '2026-10-25T17:00:00Z' },
    ]
  }
];

export const DEMO_CHAPTERS: Chapter[] = [
  // Story 1: Vạn Cổ Đệ Nhất Thần Long
  {
    id: 'ch-1-1',
    story_id: 'story-1',
    chapter_number: 1,
    title: 'Chương 1: Long Huyết Thức Tỉnh',
    content: `Gió lạnh thấu xương rít từng hồi qua khe núi Lạc Long Nhai.

Lý Thiên Mệnh quỳ gối trên nền đá lạnh buốt, trên lưng là ba vết roi sâu hoắm rỉ máu tươi. Toàn thân hắn run rẩy vì đau đớn, nhưng đôi mắt hẹp dài đen kịt lại bùng cháy ngọn lửa quật cường không bao giờ chịu khuất phục.

"Lý Thiên Mệnh, ngươi chỉ là một tên phế nhân đan điền vỡ nát, cũng xứng mơ tưởng đến vị hôn thê của Lâm Thiếu sao?" 

Tên hộ vệ mặc giáp sắt cười nhạo, mũi giày đinh thô bạo đạp mạnh lên ngực hắn, ép chặt hắn xuống vũng bùn tanh hôi. 

"Một dòng dõi tội nhân, ngoan ngoãn dập đầu giao nộp ngọc bội gia truyền, có lẽ Lâm gia ta còn lưu cho ngươi một con đường sống!"

Lý Thiên Mệnh siết chặt nắm đấm, móng tay cắm sâu vào lòng bàn tay chảy máu. Hắn là con cháu Lý gia, từng là thiên tài chấn động Thanh Vân Thành, thế nhưng ba năm trước vì cứu tộc nhân mà bị cường địch đánh gãy mười hai đạo kinh mạch, biến thành phế nhân. Kể từ ngày đó, thế thái nhân tình đổi thay, vị hôn thê thanh mai trúc mã lập tức bội ước, quay sang nương tựa Lâm thiếu gia của đệ nhất gia tộc.

"Ngọc bội này... là di vật duy nhất mẫu thân để lại cho ta. Các ngươi... mơ đi!" Lý Thiên Mệnh gằn từng chữ, máu ứa ra từ khóe miệng.

"Muốn chết!" Tên hộ vệ gầm lên, trường đao trong tay lóe lên hàn quang lạnh lẽo, nhắm thẳng cổ họng hắn chém xuống!

Đúng lúc ngàn cân treo sợi tóc, máu tươi từ lòng bàn tay Lý Thiên Mệnh thấm đẫm miếng ngọc bội cổ màu huyết sắc giấu trước ngực.

Bỗng nhiên!

Một luồng uy áp ngập trời từ lòng đất bùng nổ, không gian xung quanh như ngưng đọng lại. Trời đất biến sắc, mây đen cuồn cuộn kéo tới, từng đạo lôi đình màu đỏ rực xé toạc bầu trời đêm!

"Gào o o o!"

Tiếng rồng ngâm trầm đục từ sâu trong linh hồn Lý Thiên Mệnh vang vọng. Miếng ngọc bội vỡ tan thành bụi phấn, hóa thành một giọt long huyết nguyên thủy thuần khiết nhất chảy thẳng vào tim hắn!

Tên hộ vệ kinh hoàng lùi lại ba bước, thanh đao trong tay rung lên bần bật: "Cái... cái gì thế này? Ngươi là quái vật gì?!"

Lý Thiên Mệnh chậm rãi đứng dậy. Mười hai đạo kinh mạch vỡ nát trong cơ thể hắn được bao phủ bởi từng lớp vảy rồng hoàng kim lấp lánh, đan điền rách nát bùng cháy ngọn lửa cuồng nộ. Đôi mắt đen kịt của hắn nay đã hóa thành con ngươi rồng màu hoàng kim uy nghiêm tột đỉnh!

"Kẻ sỉ nhục ta, hẳn phải chết!"

Hắn bước tới một bước, mặt đất dưới chân rạn nứt hàng trăm mét!`,
    views: 45200,
    created_at: '2026-02-01T08:00:00Z',
    updated_at: '2026-02-01T08:00:00Z'
  },
  {
    id: 'ch-1-2',
    story_id: 'story-1',
    chapter_number: 2,
    title: 'Chương 2: Thái Cổ Hồng Hoang Ấn',
    content: `Long uy tràn ngập khắp sơn cốc Lạc Long Nhai.

Tên hộ vệ Lâm gia sợ tới mức hồn bay phách lạc, hai chân mềm nhũn quỳ sụp xuống đất. Khí tức tỏa ra từ người thiếu niên trước mắt không còn là một phế vật yếu đuối, mà tựa như một vị Thần Ma thái cổ vừa thức tỉnh sau giấc ngủ say ngàn vạn năm!

"Không thể nào! Đan điền ngươi rõ ràng đã nát, sao có thể..."

Lý Thiên Mệnh không nói nửa lời thừa thãi. Hắn giơ tay phải lên, năm ngón tay hóa thành trảo long màu vàng kim, không khí xung quanh bị xé rách phát ra tiếng nổ đì đùng chói tai.

"Ầm!"

Chỉ một chưởng vỗ xuống, hộ vệ Lâm gia đã bay ngược ra xa mười mấy trượng, va nát tảng đá ngàn cân phía sau, bất tỉnh nhân sự!

Lý Thiên Mệnh đứng lặng tại chỗ, nhắm mắt cảm nhận biến hóa kinh thiên động địa trong thân thể mình.

Trong biển thức hải bao la, một tòa tế đàn màu đồng cổ sừng sững trôi nổi. Trên tế đàn khắc họa hình ảnh mười vạn đầu cự long bay lượn, mỗi đầu đều to lớn như dãy núi, tản ra hơi thở hủy thiên diệt địa. Ở vị trí trung tâm nhất chính là bốn chữ lớn sáng rực: "Thái Cổ Thần Long Quyết"!

"Hóa ra... gia tộc chúng ta không phải sa sút, mà là huyết mạch bị phong ấn!" 

Lý Thiên Mệnh siết chặt hai tay, từng luồng sức mạnh cuồn cuộn như sông lớn chảy qua các kinh mạch. Cảnh giới tu vi của hắn điên cuồng tăng vọt:

Luyện Thể tầng một!
Luyện Thể tầng ba!
Luyện Thể tầng năm!
...
Thẳng một đường đột phá đến Luyện Thể tầng chín đỉnh phong, chỉ cách Tụ Khí Cảnh một bước ngắn!

Trong lòng Lý Thiên Mệnh dâng lên sự tự tin vô song. Lâm gia, mối nhục ba năm qua, sự phản bội của những kẻ từng nhận ơn của phụ thân hắn... tất cả món nợ này, hắn sẽ tự tay đòi lại từng phân từng tấc!`,
    views: 38100,
    created_at: '2026-02-02T10:00:00Z',
    updated_at: '2026-02-02T10:00:00Z'
  },
  {
    id: 'ch-1-3',
    story_id: 'story-1',
    chapter_number: 3,
    title: 'Chương 3: Trở Về Gia Tộc, Trảm Phản Đồ',
    content: `Thanh Vân Thành, Lý Phủ.

Hôm nay là ngày hội nghị toàn gia tộc bầu chọn gia chủ mới. Đại sảnh tràn ngập không khí căng thẳng, mùi thuốc súng như sắp bùng nổ bất cứ lúc nào.

Đại trưởng lão Lý Hoành ngồi ở vị trí thượng thủ, khóe miệng nhếch lên nụ cười đắc ý:
"Lý Thiên Mệnh đã mất tích ba ngày ở Lạc Long Nhai, mười phần thì chín phần đã táng thân trong bụng yêu thú. Dòng chính đã tuyệt hậu, vị trí gia chủ này lão phu không nhận thì còn ai xứng đáng?"

Dưới sảnh, một số trưởng lão ủng hộ dòng chính biến sắc nhưng không ai dám lên tiếng phản bác. Lý Hoành hiện tại là đệ nhất cao thủ của tộc, đã bước vào Tụ Khí Cảnh tầng bảy, lại có quan hệ mật thiết với Lâm gia hùng mạnh.

"Ai nói dòng chính Lý gia đã tuyệt tử tuyệt tôn?!"

Một giọng nói lạnh lùng mang theo sát khí sắc bén đột ngột truyền vào từ ngoài cửa lớn!

"Rầm!"

Hai cánh cổng gỗ lim nặng ngàn cân bị một cước đá văng tung tóe. Một bóng người tuấn tú hiên ngang bước vào, ánh mắt như kiếm sắc liếc nhìn khắp đại sảnh.

"Lý Thiên Mệnh?! Ngươi... ngươi còn sống?!" Lý Hoành bật dậy, đôi mắt trợn tròn không dám tin.

"Đại trưởng lão rất thất vọng đúng không?" Lý Thiên Mệnh từng bước tiến lên, khóe môi nở nụ cười khinh bỉ: "Cấu kết với Lâm gia, phái sát thủ truy sát ta ở Lạc Long Nhai. Tội phản bội gia tộc này, hôm nay ta sẽ thanh toán cùng ngươi!"`,
    views: 34500,
    created_at: '2026-02-05T09:30:00Z',
    updated_at: '2026-02-05T09:30:00Z'
  },
  {
    id: 'ch-1-4',
    story_id: 'story-1',
    chapter_number: 4,
    title: 'Chương 4: Long Hồn Chiến Thể',
    content: `Lý Hoành cười giận dữ: "Một tên phế vật đan điền vỡ nát mà cũng dám mở miệng cuồng ngôn trước mặt lão phu? Chết cho ta!"

Thân hình Lý Hoành lóe lên, Tụ Khí Cảnh tầng bảy bộc phát toàn diện, chân khí màu xanh biếc ngưng tụ thành một đầu mãng xà khổng lồ hung tợn vồ tới Lý Thiên Mệnh. Kình phong thổi bay bàn ghế xung quanh, uy thế vô cùng kinh người.

Các trưởng lão có mặt hít sâu một hơi khí lạnh, thầm nghĩ Lý Thiên Mệnh chắc chắn sẽ tan xác.

Thế nhưng, Lý Thiên Mệnh vẫn đứng sừng sững bất động.

Đợi đến khi mãng xà cách đỉnh đầu chỉ còn ba tấc, ngực hắn đột nhiên phát ra tiếng rồng gầm thét vang dội!

"Long Hồn Chiến Thể - Mở!"

Một luồng kim quang chói lọi từ người Lý Thiên Mệnh bùng nổ, khí tức rồng thần cổ đại bao trùm đại sảnh. Hắn vung một quyền đấm thẳng vào hư không!

"Oanh!"

Chân khí mãng xà của Lý Hoành vỡ vụn ngay lập tức như bọt nước. Nắm đấm của Lý Thiên Mệnh mang theo sức mạnh vạn cân nện thẳng vào lồng ngực Lý Hoành.

"Rắc!"

Tiếng xương gãy giòn tan vang lên, Lý Hoành phun ra một ngụm máu lớn, bay thẳng ra khỏi đại sảnh rơi mạnh xuống sân viện, hoàn toàn mất đi sức chiến đấu!

Toàn trường lặng ngắt như tờ. Tiếng kim rơi cũng có thể nghe thấy rõ ràng!`,
    views: 31200,
    created_at: '2026-02-10T14:00:00Z',
    updated_at: '2026-02-10T14:00:00Z'
  },
  {
    id: 'ch-1-5',
    story_id: 'story-1',
    chapter_number: 5,
    title: 'Chương 5: Thái Cổ Luyện Khí Quyết',
    content: `Sau trận chiến chấn động tại đại sảnh, toàn bộ Lý gia hoàn toàn quy thuận dưới uy phong của Lý Thiên Mệnh. 

Đêm xuống, Lý Thiên Mệnh ngồi xếp bằng trong mật thất cấm địa của gia tộc. Dưới ánh sáng lấp lánh của mười vạn đạo long phù, hắn bắt đầu chính thức tu luyện tầng thứ nhất của Thái Cổ Luyện Khí Quyết: Hóa Long Cảnh.

Khác với công pháp tu luyện bình thường lấy hấp thu thiên địa linh khí làm gốc, Thái Cổ Luyện Khí Quyết trực tiếp thôn phệ vạn vật để tôi luyện long tủy.

"Xoẹt xoẹt xoẹt!"

Từng khối linh thạch thượng phẩm đặt xung quanh hắn nhanh chóng biến thành tro bụi, tinh hoa linh khí hóa thành những con rồng nhỏ màu vàng kim uốn lượn chui vào từng lỗ chân lông.

Đan điền của hắn giờ đây như một cái biển sâu không đáy, hấp thu bao nhiêu cũng không thấy tràn đầy. 

"Đột phá! Tụ Khí Cảnh tầng một!"
"Tụ Khí Cảnh tầng hai!"
"Tụ Khí Cảnh tầng ba!"

Chỉ trong một đêm ngắn ngủi, tu vi của hắn liên tục đột phá ba cảnh giới nhỏ, chân khí vững chắc như bàn thạch, không hề có bất kỳ dấu hiệu phù phiếm nào.

Hắn mở mắt ra, nhìn về hướng đại bản doanh của Lâm gia giữa thành phố: "Lâm Khiếu Thiên, tiệc mừng đính hôn của ngươi và Mộ Dung Tuyết ba ngày nữa, ta nhất định sẽ đến tặng một món đại lễ!"`,
    views: 29800,
    created_at: '2026-10-31T09:10:00Z',
    updated_at: '2026-10-31T09:10:00Z'
  },
  {
    id: 'ch-1-6',
    story_id: 'story-1',
    chapter_number: 6,
    title: 'Chương 6: Khiêu Chiến Đệ Nhất Thiên Kiêu',
    content: `Hôm nay, Lâm Phủ giăng đèn kết hoa, quan khách quyền quý khắp Thanh Vân Thành đều tụ hội đông đủ để chúc mừng lễ đính hôn giữa thiếu chủ Lâm Khiếu Thiên và thiên kim Mộ Dung Tuyết.

Lâm Khiếu Thiên mặc cẩm bào thêu rồng, vẻ mặt đắc ý ngạo nghễ bước lên đài cao. Bên cạnh hắn là Mộ Dung Tuyết yêu kiều diễm lệ, khóe môi mỉm cười e ấp.

"Lâm thiếu chủ tuổi trẻ tài cao, mười tám tuổi đã đạt tới Tụ Khí Cảnh tầng chín, tương lai tiền đồ vô lượng!"
"Phải đó, nghe nói hắn còn được Thái Huyền Tông tuyển thẳng làm nội môn đệ tử, quả thật là rồng giữa loài người!"

Những lời ca ngợi không ngớt vang lên.

Đúng lúc nghi lễ bái thiên địa chuẩn bị bắt đầu, một cỗ quan tài gỗ đen tuyền từ ngoài cổng lớn bay vụt vào, "Ầm" một tiếng cắm sâu vào chính giữa sân khấu!

"Lý Thiên Mệnh tặng Lâm thiếu chủ quan tài hạ táng, chúc Lâm thiếu sớm ngày yên giấc ngàn thu!"

Tiếng nói sang sảng như sấm rền chấn động màng nhĩ của mọi người. Toàn bộ quan khách đều hãi hùng đứng dậy.

Lâm Khiếu Thiên nhìn thấy quan tài, sắc mặt lập tức tím tái như gan heo: "Lý Thiên Mệnh! Ngươi dám làm loạn tiệc mừng của bổn thiếu, hôm nay trời đất cũng không cứu được ngươi!"`,
    views: 27500,
    created_at: '2026-11-01T15:20:00Z',
    updated_at: '2026-11-01T15:20:00Z'
  },
  {
    id: 'ch-1-7',
    story_id: 'story-1',
    chapter_number: 7,
    title: 'Chương 7: Thần Long Xuất Uy, Chấn Kinh Toàn Tông',
    content: `Lâm Khiếu Thiên rút thanh Huyền Thiết Bảo Kiếm bên hông ra, kiếm khí sắc lạnh xé rách không khí lao thẳng tới Lý Thiên Mệnh.

"Liệt Hỏa Kiếm Pháp - Nhất Kiếm Liệt Thiên!"

Ngọn lửa đỏ rực bốc cháy dữ dội trên thân kiếm, Lâm Khiếu Thiên đã dồn toàn bộ công lực Tụ Khí Cảnh tầng chín vào chiêu thức tất sát này, quyết tâm một kiếm chém chết Lý Thiên Mệnh để rửa nhục.

Mộ Dung Tuyết đứng bên cạnh lạnh lùng nhìn, khóe môi khẽ cong lên: "Kẻ không biết tự lượng sức mình, chết cũng đáng đời."

Thế nhưng, khoảnh khắc tiếp theo, nụ cười trên môi nàng hoàn toàn đóng băng.

Lý Thiên Mệnh không hề tránh né, hắn vươn hai ngón tay ra kẹp chặt lấy lưỡi kiếm rực lửa của Lâm Khiếu Thiên!

"Keng!"

Tiếng kim loại va chạm vang lên giòn giã. Ngọn lửa liệt hỏa ngập trời lập tức bị dập tắt không còn một tia khói bụi. Hai ngón tay của Lý Thiên Mệnh vững như thần binh thiên giới, không một vết xước!

"Cái... cái gì?!" Lâm Khiếu Thiên run rẩy, dùng hết sức bình sinh muốn rút kiếm lại nhưng thanh kiếm như bị đúc dính vào núi đá, không thể nhúc nhích dù chỉ nửa tấc.

"Thanh Vân Thành đệ nhất thiên tài? Cũng chỉ có chút năng lực này sao?"

Lý Thiên Mệnh cười lạnh, hai ngón tay khẽ phát lực.

"Răng rắc!"

Thanh Huyền Thiết Bảo Kiếm đứt đoạn thành từng khúc. Một cước của Lý Thiên Mệnh đá trúng đan điền của Lâm Khiếu Thiên, đánh bay hắn đập vỡ nát bảng hiệu gia môn!

Người của Thái Huyền Tông ngồi trên khán đài kinh hãi đứng bật dậy: "Huyết mạch chân long... Đây là tuyệt thế yêu nghiệt ngàn năm có một!"`,
    views: 24100,
    created_at: '2026-11-01T21:40:00Z',
    updated_at: '2026-11-01T21:40:00Z'
  },

  // Story 2: Ta Tu Tiên Bằng Cơ Giáp Khoa Kỹ
  {
    id: 'ch-2-1',
    story_id: 'story-2',
    chapter_number: 1,
    title: 'Chương 1: Viện Sĩ Xuyên Không Về Tu Chân Giới',
    content: `Cố Thần tỉnh dậy với cơn đau đầu như muốn nứt toác.

Mùi trầm hương thoang thoảng lẫn trong không khí ẩm mốc. Xung quanh hắn là một căn phòng vách gỗ thô sơ, bên ngoài cửa sổ là những ngọn núi phủ mây trôi bồng bềnh, thỉnh thoảng có vài bóng người đạp kiếm bay lượn trên không trung như chim én.

"Đùa gì thế này... Mình vừa mới hoàn thành bài test va chạm máy gia tốc hạt năng lượng cao cơ mà?"

Cố Thần nhìn xuống bàn tay gầy gò của mình, dòng ký ức xa lạ cuộn trào tràn ngập não bộ.

Hắn - Cố Thần, 28 tuổi, viện sĩ trẻ nhất Viện Hàn Lâm Vật Lý Lượng Tử, nay đã trở thành một đệ tử ngoại môn tạp dịch của Huyền Kiếm Tông tại Tu Chân Giới Cửu Châu!

Theo ký ức nguyên chủ, hắn là một kẻ sở hữu ngũ hành tạp linh căn - loại tư chất rác rưởi nhất, nửa năm tu luyện cũng không ngưng tụ nổi một sợi linh khí vào kinh mạch. Ngày mai chính là ngày sát hạch loại bỏ đệ tử ngoại môn, nếu không vượt qua sẽ bị trục xuất khỏi sơn môn, lang bạt làm phàm nhân ăn xin.

Cố Thần nhắm mắt lại, đột nhiên phát hiện trong võng mạc của mình sáng lên một giao diện công nghệ quen thuộc:

[Hệ thống Trợ lý AI Siêu Máy Tính "Thần Cơ 10.0" đã kích hoạt]
[Đang quét cấu trúc năng lượng môi trường xung quanh...]
[Phát hiện trường bức xạ phân rã hạt chưa xác định - Tạm đặt tên: Hạt Linh Tử (Spiritual Particles)]
[Mật độ không gian: 42.8% - Tương thích công nghệ hấp thu cộng hưởng vi mô]

Cố Thần bật cười thành tiếng: "Thế giới này gọi là Linh Khí, hóa ra bản chất chỉ là một loại hạt vi mô mang năng lượng lượng tử cao! Tu chân sao? Với một nhà vật lý lượng tử, đây chẳng qua là bài toán nhiệt động lực học và cộng hưởng điện từ thôi!"`,
    views: 31200,
    created_at: '2026-02-05T10:00:00Z',
    updated_at: '2026-02-05T10:00:00Z'
  },
  {
    id: 'ch-2-2',
    story_id: 'story-2',
    chapter_number: 2,
    title: 'Chương 2: Máy Tụ Linh Lượng Tử Đầu Tiên',
    content: `Trong khi các đệ tử khác đang vất vả ngồi thiền khổ tu khổ cực dưới cái nắng gay gắt, Cố Thần lại đóng chặt cửa phòng, cặm cụi tháo dỡ đống đồng nát sắt vụn của ngoại môn.

Dưới sự phân tích chính xác đến từng nanomet của AI Thần Cơ, hắn dùng lõi thạch anh rẻ tiền, dây đồng tự chế và một ít than củi để tạo thành một vòng xoắn cuộn cảm điện từ đặc biệt.

"Ngũ hành tạp linh căn hấp thu chậm là vì các hạt linh tử phân tán hỗn loạn, tần số dao động không đồng bộ với tế bào sinh học." 

Cố Thần đeo chiếc vòng cuộn cảm tự chế vào cổ tay, bấm nút kích hoạt bằng một cục pin tự chế từ chanh và kẽm.

"Vù vù vù!"

Ngay tức khắc, linh khí xung quanh phòng trọ điên cuồng dao động!

Theo lý thuyết cộng hưởng vi sóng, các hạt linh tử bị cưỡng chế đồng bộ hóa tần số, hóa thành một dòng xoáy năng lượng thuần khiết chảy ào ạt vào từng huyệt đạo của Cố Thần.

Nếu như người bình thường tu luyện như dùng ống hút hút nước từ giếng sâu, thì Cố Thần lúc này giống như gắn một chiếc máy bơm cao áp công suất mười ngàn mã lực!

[Cảnh báo: Dòng năng lượng nạp vào vượt mức 300%]
[Cơ thể đang tự động tái cấu trúc tế bào]
[Đột phá: Luyện Khí Tầng Một!]
[Đột phá: Luyện Khí Tầng Ba!]
[Đột phá: Luyện Khí Tầng Sáu!]

Chỉ sau ba canh giờ, Cố Thần thở ra một ngụm trọc khí mang theo ánh sáng bạc lấp lánh: "Vật lý học chân lý muôn năm! Cứ tốc độ này, sáng mai sát hạch ngoại môn có trò vui rồi."`,
    views: 28400,
    created_at: '2026-02-06T12:00:00Z',
    updated_at: '2026-02-06T12:00:00Z'
  },
  {
    id: 'ch-2-3',
    story_id: 'story-2',
    chapter_number: 3,
    title: 'Chương 3: Đại Náo Khảo Hạch Ngoại Môn',
    content: `Sáng sớm, quảng trường Diễn Võ của Huyền Kiếm Tông đông nghịt người.

Chấp sự khảo hạch đứng trước khối Thạch Bia Đo Linh khổng lồ, giọng nói vang vọng: "Người kế tiếp: Cố Thần!"

Đám đông xung quanh phát ra những tràng cười khúc khích:
"Ha ha, tên phế vật ngũ hành tạp linh căn này cũng dám lên sao?"
"Hắn ở ngoại môn nửa năm trời vẫn dậm chân tại chỗ, hôm nay chắc chắn bị đuổi xuống núi!"

Cố Thần bình thản bước lên đài. Hắn mặc chiếc áo đạo sĩ đã vá vài chỗ, trên tay cầm một chiếc ống kim loại kỳ dị dài chừng hai tấc do hắn chế tạo đêm qua.

"Cố Thần, đặt tay lên bia đá, vận chuyển linh lực!" Chấp sự ra lệnh vẻ chán nản.

Cố Thần mỉm cười, đưa bàn tay chạm nhẹ vào bề mặt đá hoa cương của Thạch Bia Đo Linh.

"Bíp!"

Đột nhiên, thạch bia phát ra tiếng rít chói tai. Toàn bộ các đường vân trên bia sáng rực lên với tốc độ chưa từng thấy:

Một thước!
Ba thước!
Năm thước!
Mười thước cao nhất trần nhà!

Chưa dừng lại ở đó, ánh sáng chói lọi từ màu trắng hóa thành màu lam đậm, rồi chuyển sang màu tím thần thánh của cảnh giới Trúc Cơ!

"Răng rắc!"

Một tiếng nổ lớn vang lên, khối Thạch Bia Đo Linh ngàn năm của tông môn không chịu nổi cường độ năng lượng quá tải, nứt toác thành trăm mảnh vỡ vụn trước con mắt há hốc mồm của hàng ngàn đệ tử và trưởng lão!`,
    views: 26100,
    created_at: '2026-02-10T16:00:00Z',
    updated_at: '2026-02-10T16:00:00Z'
  },
  {
    id: 'ch-2-4',
    story_id: 'story-2',
    chapter_number: 4,
    title: 'Chương 4: Thí Nghiệm Đan Dược Siêu Dẫn',
    content: `Sau sự kiện làm nổ bia đá, Cố Thần được đặc cách cấp cho một sơn phong riêng để nghiên cứu luyện đan.

Đối với các luyện đan sư truyền thống, việc luyện một lò đan dược đòi hỏi phải canh chừng lửa bằng linh thức suốt ba ngày ba đêm, tỉ lệ thành đan chỉ khoảng hai mươi phần trăm.

Nhưng trong mắt Cố Thần, luyện đan chỉ là phản ứng hóa học có điều kiện nhiệt độ và áp suất xác định.

Hắn vẽ bản thiết kế lò phản ứng áp suất cao bằng kim loại tinh luyện, gắn nhiệt kế điện tử và đồng hồ đo áp suất tự động.

"Chất xúc tác: Bột cỏ Ngưng Huyết 15 gram. Dung môi: Nước cất tinh khiết 200ml. Nhiệt độ duy trì: 350 độ C trong 12 phút 30 giây."

Cố Thần ngồi nhịp chân uống trà sữa tự pha, bên cạnh là chiếc lò luyện tự động đang xì hơi áp suất đều đặn.

"Keng!"

Chuông hẹn giờ reo lên. Cố Thần mở van xả khí, nắp lò bật mở.

Mùi thơm nồng nàn ngút trời lan tỏa khắp ngọn núi. Trong khay đựng là ba mươi viên Cực Phẩm Trúc Cơ Đan bóng loáng không một vết tỳ vết, đan văn hoàn mỹ mười phần!

Trưởng lão Luyện Đan Đường đi ngang qua ngửi thấy mùi hương, vội vã chạy vào nhìn thấy cảnh tượng này thì hai mắt trợn ngược, ngất xỉu ngay tại chỗ!`,
    views: 23900,
    created_at: '2026-10-30T11:30:00Z',
    updated_at: '2026-10-30T11:30:00Z'
  },
  {
    id: 'ch-2-5',
    story_id: 'story-2',
    chapter_number: 5,
    title: 'Chương 5: Động Cơ Linh Thạch Phản Ứng Nhiệt Hạch',
    content: `Một tháng sau, tin đồn Cố Thần luyện ra đan dược cực phẩm lan truyền khắp Cửu Châu, thu hút sự thèm khát của Huyết Ma Giáo tà đạo.

Giữa đêm khuya thanh vắng, ba vị hộ pháp Trúc Cơ Cảnh đỉnh phong của Huyết Ma Giáo bí mật lẻn vào sơn phong của Cố Thần, bao vây viện xá.

"Tiểu tử, ngoan ngoãn giao bí kíp đan dược ra đây, chúng ta sẽ để ngươi chết toàn thây!" Tên thủ lĩnh cười gằn, ma khí cuồn cuộn khóa chặt bốn phương.

Cố Thần bước ra khỏi xưởng chế tạo, trên người không hề có kiếm khí bảo bối, chỉ mặc một bộ giáp kim loại màu xám bạc ôm sát thân thể.

"Đến đúng lúc lắm, ta vừa hoàn thành thử nghiệm động cơ phản ứng nhiệt hạch mini chạy bằng linh thạch." Cố Thần mỉm cười, đôi mắt sáng lên qua kính bảo hộ.

"Vù vù vù!"

Sau lưng bộ giáp, hai ống phản lực phụt ra ngọn lửa plasma màu xanh lam nhiệt độ mười vạn độ C. Hệ thống trợ lực thủy lực phát ra âm thanh máy móc trầm vang đầy uy lực!

"Cơ giáp Khôi Giáp Thần Cơ - Số hiệu 01, khởi động!"`,
    views: 22100,
    created_at: '2026-10-31T18:00:00Z',
    updated_at: '2026-10-31T18:00:00Z'
  },
  {
    id: 'ch-2-6',
    story_id: 'story-2',
    chapter_number: 6,
    title: 'Chương 6: Pháo Lượng Tử Bắn Hạ Kim Đan',
    content: `Ba tên ma tu nhìn thấy bộ giáp sắt kỳ dị thì ngẩn người, sau đó cười lớn chế giễu: "Chỉ là một khối sắt vụn phàm nhân rác rưởi, cũng dám khoe khoang trước mặt ma pháp chúng ta sao?"

Tên thủ lĩnh vung Huyết Ma Đao lên, chém xuống một đạo đao khí huyết sắc dài mười trượng.

"Keng!"

Đao khí chém trúng cánh tay cơ giáp, nhưng chỉ tóe lên vài tia lửa điện nhỏ rồi trượt ra ngoài theo nguyên lý phản xạ trường điện từ!

Cố Thần khẽ lắc đầu: "Góc tới quá nông, mật độ năng lượng không đủ xuyên thủng giáp composite hợp kim titan nano."

Hắn nhấc cánh tay phải lên, nòng pháo sáu nòng xoay tròn với vận tốc mười ngàn vòng một phút.

"Khóa mục tiêu. Pháo điện từ Gauss, bắn!"

"Đoàng đoàng đoàng đoàng!"

Hàng vạn viên đạn đục lỗ bằng hợp kim vonfram siêu cứng được gia tốc tới tốc độ Mach 10 gầm rít xé toạc màn đêm. 

Trong chớp mắt, khiên hộ thân ma khí của ba tên cao thủ Trúc Cơ bị xé nát như tờ giấy vệ sinh. Cả khu rừng phía sau bị đạn cày xới tan hoang thành một bình nguyên phẳng lì!

Từ trên không trung, một vị thái thượng trưởng lão Kim Đan Cảnh của Huyết Ma Giáo đang ẩn nấp thấy vậy kinh hãi tột độ, lập tức ngự kiếm muốn bỏ chạy.

Cố Thần ngước nhìn lên bầu trời, vai phải bật mở một ống phóng tên lửa dẫn đường bằng tia laser:

"Pháo lượng tử tầm nhiệt, khóa mục tiêu Kim Đan Cảnh. Chúc lão nhân gia thượng lộ bình an!"

"Ầm!"

Một cột sáng hình nấm bốc lên giữa trời đêm Cửu Châu, chiếu sáng rực rỡ cả một góc trời!`,
    views: 20500,
    created_at: '2026-11-01T20:15:00Z',
    updated_at: '2026-11-01T20:15:00Z'
  },

  // Story 3: Quỷ Bí Vương Toạ: Chiêm Bặc Gia
  {
    id: 'ch-3-1',
    story_id: 'story-3',
    chapter_number: 1,
    title: 'Chương 1: Máu Đỏ Trên Trang Nhật Ký',
    content: `Cơn đau nhức dữ dội như bị khoan vào hộp sọ đánh thức Klein Moretti.

Hắn mở trừng mắt, phát hiện bản thân đang gục trên một chiếc bàn làm việc bằng gỗ sồi sẫm màu. Trước mặt hắn là một cuốn sổ tay bìa da mở sẵn, một cây bút máy chấm mực nghiêng ngả, và một khẩu súng lục ổ quay nòng ngắn màu bạc đang tỏa ra mùi khói thuốc súng nồng nặc.

Trên trang giấy trắng, có một dòng chữ viết bằng tiếng Pháp cổ đượm máu tươi chưa kịp khô:

"Tất cả mọi người đều sẽ chết, bao gồm cả ta."

Klein đưa tay sờ lên thái dương bên phải của mình.

Nơi đó... có một lỗ đạn ghê rợn máu thịt be bét! Thế nhưng vết thương lại đang chậm rãi khép miệng lại dưới một lớp màng nhầy màu xám bí ẩn.

"Mình... còn sống sao?"

Hắn ngước nhìn xung quanh. Căn phòng mang đậm phong cách kiến trúc thời kỳ hơi nước Victoria của nước Anh thế kỷ 19: ống đèn khí gas lung linh, áo khoác dạ dài treo bên góc tường, ngoài cửa sổ là những ống khói công nghiệp cao vút đang nhả ra từng đợt khói xám đen ngòm.

Một thế giới xa lạ, ma mị và đầy rẫy hiểm nguy rình rập trong bóng tối!`,
    views: 48900,
    created_at: '2026-01-20T09:00:00Z',
    updated_at: '2026-01-20T09:00:00Z'
  },
  {
    id: 'ch-3-2',
    story_id: 'story-3',
    chapter_number: 2,
    title: 'Chương 2: Cung Điện Trên Sương Mù',
    content: `Để tìm cách sống sót và làm rõ lý do nguyên chủ tự sát, Klein quyết định thực hiện một nghi thức chuyển vận cổ xưa mà hắn từng đọc được trong một cuốn sách bói toán ở kiếp trước.

Hắn bước bốn bước ngược chiều kim đồng hồ trong căn phòng kín, miệng lẩm bẩm bốn câu chú ngữ:

"Phúc sinh Huyền Hoàng Thiên Tôn."
"Phúc sinh Huyền Hoàng Khải Vận."
"Phúc sinh Huyền Hoàng Chân Quân."
"Phúc sinh Huyền Hoàng Thần Quân."

Khi bước chân thứ tư hạ xuống, thế giới trước mắt hắn bỗng nhiên vỡ vụn!

Âm thanh gầm rú điên loạn của hàng vạn thực thể cổ xưa vang lên bên tai, như muốn xé toạc linh hồn hắn thành từng mảnh vụn. 

Nhưng ngay sau đó, một màn sương mù màu xám trắng vô tận tràn tới, ngăn cách tất cả những tiếng thì thầm điên cuồng đó.

Klein phát hiện mình đang đứng giữa một tòa cung điện nguy nga hùng vĩ trôi nổi bên trên biển sương mù. Dưới chân hắn là sàn đá cẩm thạch khổng lồ, ở trung tâm là một chiếc bàn tròn dài bằng đồng cổ và hai mươi hai chiếc ghế dựa cao khắc những hoa văn thần bí.

Ngồi trên chiếc ghế chủ tọa, Klein cảm nhận được bản thân dường như là chúa tể tuyệt đối của không gian thần bí này!`,
    views: 42300,
    created_at: '2026-01-22T11:00:00Z',
    updated_at: '2026-01-22T11:00:00Z'
  },
  {
    id: 'ch-3-3',
    story_id: 'story-3',
    chapter_number: 3,
    title: 'Chương 3: Hội Tarot Đầu Tiên',
    content: `Trong không gian sương mù màu xám, Klein khẽ chạm tay vào hai ngôi sao đỏ sẫm đang nhấp nháy ở đằng xa.

Chỉ trong một cái chớp mắt, hai bóng hình mờ ảo bỗng nhiên bị kéo lên cung điện trên sương mù.

Một người là một thiếu nữ tóc vàng quý tộc với bộ váy lộng lẫy, người còn lại là một thanh niên thủy thủ mang vẻ phong trần của biển cả.

Cả hai người đều kinh hoàng tột độ khi nhìn thấy khung cảnh thần thánh xung quanh và bóng dáng mờ ảo của Klein đang ngồi ngạo nghễ trên chiếc ghế chủ tọa vĩ đại.

"Ngài... ngài là thần linh sao?" Thiếu nữ tóc vàng run giọng hỏi.

Klein ngồi tựa lưng vào ghế, giọng nói trầm ấm và xa xăm vang vọng khắp đại điện:

"Các ngươi có thể gọi ta là... Kẻ Khờ (The Fool)."

Cuộc tụ hội đầu tiên của Hội Tarot - tổ chức bí mật sẽ làm rung chuyển toàn bộ trật tự thế giới sau này - đã chính thức bắt đầu như vậy!`,
    views: 39500,
    created_at: '2026-01-25T15:00:00Z',
    updated_at: '2026-01-25T15:00:00Z'
  },
  {
    id: 'ch-3-4',
    story_id: 'story-3',
    chapter_number: 4,
    title: 'Chương 4: Tiểu Đội Kẻ Trừng Phạt Nighthawk',
    content: `Trở về hiện thực, Klein bị triệu tập đến đồn cảnh sát thành phố Tingen.

Tại đây, hắn đã gặp gỡ Dunn Smith - đội trưởng tiểu đội Nighthawk (Kẻ Gác Đêm), một tổ chức phi phàm giả chính thống của Giáo Hội Nữ Thần Đêm Đen.

Dunn Smith mặc áo khoác gió màu đen, đội mũ phớt, đôi mắt xám sâu thẳm nhìn thấu mọi lời nói dối:

"Cậu Moretti, hai người bạn cùng trường tham gia buổi tự sát với cậu đều đã chết. Nhưng cậu lại còn sống một cách kỳ diệu mà không hề nhớ gì."

Klein bình tĩnh trả lời: "Tôi thật sự không nhớ gì cả, thưa ngài cảnh quan. Khi tỉnh lại, tôi chỉ thấy mình nằm trên vũng máu."

Sau một hồi kiểm tra tâm linh và thôi miên không phát hiện dấu hiệu ô nhiễm tà ác, Dunn Smith bất ngờ đưa ra lời đề nghị:

"Cậu có muốn gia nhập tiểu đội chúng tôi với tư cách là một cố vấn văn chức không? Chúng tôi có thể bảo vệ cậu khỏi những nguy cơ tiềm ẩn từ vụ án quỷ dị đó, và cậu sẽ được tiếp xúc với thế giới phi phàm chân thực."

Klein khẽ mỉm cười: "Đó là vinh hạnh của tôi."`,
    views: 36700,
    created_at: '2026-10-29T22:15:00Z',
    updated_at: '2026-10-29T22:15:00Z'
  },
  {
    id: 'ch-3-5',
    story_id: 'story-3',
    chapter_number: 5,
    title: 'Chương 5: Ma Dược Chiêm Bặc Gia',
    content: `Sau khi tích lũy đủ điểm cống hiến tại tiểu đội Kẻ Gác Đêm, Klein cuối cùng cũng được phê duyệt cấp phát công thức ma dược Danh sách 9 của Con đường Bói toán:

"Chiêm Bặc Gia (Seer)"!

Nguyên liệu chính gồm:
- Một nhánh rễ cây Dạ Lam Thảo
- Một giọt nọc độc của Nhện Đen Hắc Ám
- 50ml nước suối ngầm thuần khiết

Trong căn phòng pha chế dưới tầng hầm nhà thờ Thánh Selena, Klein cẩn thận hòa trộn các nguyên liệu theo tỷ lệ chuẩn xác. 

Dung dịch ma dược sôi sùng sục, tỏa ra ánh sáng lân tinh màu tím sẫm huyền ảo, phát ra những tiếng thì thầm mời gọi của số phận.

Không chút do dự, Klein nâng chén ma dược lên uống cạn một hơi!

Một luồng cảm giác the mát cực độ lan tỏa từ cuống họng xuống dạ dày rồi xông thẳng lên đỉnh đầu. Nhãn lực tâm linh của hắn bừng sáng, hắn có thể nhìn thấy rõ ràng hào quang cảm xúc của vạn vật xung quanh, màu sắc của sinh mệnh và những sợi chỉ vận mệnh vô hình đan xen trong không gian!

"Ta đã trở thành một Chiêm Bặc Gia thực thụ!"`,
    views: 34100,
    created_at: '2026-10-31T14:00:00Z',
    updated_at: '2026-10-31T14:00:00Z'
  },
  {
    id: 'ch-3-6',
    story_id: 'story-3',
    chapter_number: 6,
    title: 'Chương 6: Tụ Hội Bên Trên Sương Mù',
    content: `Buổi chiều thứ hai lại đến.

Klein ngồi trên chiếc ghế chủ tọa Kẻ Khờ, khẽ phất tay.

Hai đạo quang trụ màu đỏ sẫm hạ xuống, tiểu thư Justice (Công Lý) và ngài The Hanged Man (Kẻ Treo Ngược) lại xuất hiện trên cung điện cổ kính.

"Kính chào ngài Kẻ Khờ vĩ đại!" Tiểu thư Justice cúi chào cung kính đầy vẻ tôn sùng.

Trong buổi tụ hội này, Justice mang tới ba trang nhật ký viết tay của Đại Đế Roselle cổ đại để dâng lên ngài Kẻ Khờ nhằm đổi lấy thông tin tình báo phi phàm.

Klein cầm lấy trang nhật ký, liếc mắt nhìn dòng chữ Hán quen thuộc của người đồng hương xuyên không tiền bối:

"Ngày 15 tháng 6: Thế giới này thật điên rồ, ta phát hiện ma dược bản chất là sự nguyền rủa..."
"Ngày 18 tháng 7: Vị quả phụ xinh đẹp hôm nay thật quyến rũ, nhưng hình như chồng bà ta là một Tà Thần tín đồ..."

Khóe miệng Klein khẽ giật giật, cố gắng giữ vẻ uy nghiêm lạnh lùng như thần linh của ngài Kẻ Khờ:

"Rất tốt. Ngươi muốn biết điều gì từ ta?"`,
    views: 31800,
    created_at: '2026-11-01T19:00:00Z',
    updated_at: '2026-11-01T19:00:00Z'
  }
,
  {
    id: 'ch-4-1',
    story_id: 'story-4',
    chapter_number: 1,
    title: 'Chương 1: Vụ Án Thuế Ngân Kỳ Bí',
    content: `Chương 1: Vụ Án Thuế Ngân Kỳ Bí.\n\nHứa Thất An tỉnh dậy trong ngục tối, đối diện với án chém đầu vì mười vạn lượng bạc thuế bị cướp biến mất bí ẩn.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 17300,
    created_at: '2026-10-21T10:00:00Z',
    updated_at: '2026-10-21T10:00:00Z'
  },
  {
    id: 'ch-4-2',
    story_id: 'story-4',
    chapter_number: 2,
    title: 'Chương 2: Hóa Học Hiện Đại Giải Mã Bí Ẩn',
    content: `Chương 2: Hóa Học Hiện Đại Giải Mã Bí Ẩn.\n\nDùng kiến thức hóa học suy ra chất natri nổ dưới nước, vạch trần thủ đoạn đánh cắp bạc của quan viên tham ô.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 19600,
    created_at: '2026-10-22T10:00:00Z',
    updated_at: '2026-10-22T10:00:00Z'
  },
  {
    id: 'ch-4-3',
    story_id: 'story-4',
    chapter_number: 3,
    title: 'Chương 3: Trở Thành Khoái Thủ Đả Canh Nhân',
    content: `Chương 3: Trở Thành Khoái Thủ Đả Canh Nhân.\n\nĐược Ngụy Uyên - thủ lĩnh Nha Môn Đả Canh Nhân chú ý và chiêu mộ vào hàng ngũ thám tử mật triều đình.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 21900,
    created_at: '2026-10-23T10:00:00Z',
    updated_at: '2026-10-23T10:00:00Z'
  },
  {
    id: 'ch-4-4',
    story_id: 'story-4',
    chapter_number: 4,
    title: 'Chương 4: Thuật Luyện Kim Của Tư Thiên Giám',
    content: `Chương 4: Thuật Luyện Kim Của Tư Thiên Giám.\n\nHợp tác với các thuật sĩ Tư Thiên Giám chế tạo kính thiên văn và chất nổ uy lực chấn kinh kinh thành.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 24200,
    created_at: '2026-10-24T10:00:00Z',
    updated_at: '2026-10-24T10:00:00Z'
  },
  {
    id: 'ch-4-5',
    story_id: 'story-4',
    chapter_number: 5,
    title: 'Chương 5: Phá Án Trong Vòng Ba Khắc',
    content: `Chương 5: Phá Án Trong Vòng Ba Khắc.\n\nTrước mặt văn võ bá quan, Hứa Thất An lần lượt vạch mặt hung thủ thực sự đứng sau vụ thảm sát ngoại ô.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 26500,
    created_at: '2026-10-25T10:00:00Z',
    updated_at: '2026-10-25T10:00:00Z'
  },
  {
    id: 'ch-4-6',
    story_id: 'story-4',
    chapter_number: 6,
    title: 'Chương 6: Phù Đổng Chấn Nộ, Chém Giặc Quan Trường',
    content: `Chương 6: Phù Đổng Chấn Nộ, Chém Giặc Quan Trường.\n\nBất chấp áp lực hoàng thân quốc thích, Hứa Thất An rút đao chém đầu gian thần vì chính nghĩa bách tính.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 28800,
    created_at: '2026-10-26T10:00:00Z',
    updated_at: '2026-10-26T10:00:00Z'
  },
  {
    id: 'ch-5-1',
    story_id: 'story-5',
    chapter_number: 1,
    title: 'Chương 1: Trọng Sinh Trước Tận Thế Một Tháng',
    content: `Chương 1: Trọng Sinh Trước Tận Thế Một Tháng.\n\nTrần Dực mở mắt trở lại một tháng trước khi nhiệt độ hạ xuống âm 70 độ C, mang theo không gian trữ vật vô tận.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 17300,
    created_at: '2026-10-21T10:00:00Z',
    updated_at: '2026-10-21T10:00:00Z'
  },
  {
    id: 'ch-5-2',
    story_id: 'story-5',
    chapter_number: 2,
    title: 'Chương 2: Bán Nhà Cầm Cố, Thu Gom Trăm Tỷ Vật Tư',
    content: `Chương 2: Bán Nhà Cầm Cố, Thu Gom Trăm Tỷ Vật Tư.\n\nVay mượn và bán toàn bộ tài sản để đặt mua hàng triệu tấn thịt bò, lương thực khô, máy sưởi ấm và nhiên liệu.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 19600,
    created_at: '2026-10-22T10:00:00Z',
    updated_at: '2026-10-22T10:00:00Z'
  },
  {
    id: 'ch-5-3',
    story_id: 'story-5',
    chapter_number: 3,
    title: 'Chương 3: Xây Dựng Pháo Đài Sinh Tồn',
    content: `Chương 3: Xây Dựng Pháo Đài Sinh Tồn.\n\nThuê đội ngũ thi công hàng đầu cải tạo căn biệt thự thành boongke hợp kim titan cách nhiệt và chống đạn tuyệt đối.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 21900,
    created_at: '2026-10-23T10:00:00Z',
    updated_at: '2026-10-23T10:00:00Z'
  },
  {
    id: 'ch-5-4',
    story_id: 'story-5',
    chapter_number: 4,
    title: 'Chương 4: Gia Cố Pháo Đài Hợp Kim Titan',
    content: `Chương 4: Gia Cố Pháo Đài Hợp Kim Titan.\n\nLắp đặt hệ thống máy phát điện nhiệt hạch mini và camera hồng ngoại giám sát 360 độ quanh khu dân cư.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 24200,
    created_at: '2026-10-24T10:00:00Z',
    updated_at: '2026-10-24T10:00:00Z'
  },
  {
    id: 'ch-5-5',
    story_id: 'story-5',
    chapter_number: 5,
    title: 'Chương 5: Thu Gom Toàn Bộ Kho Lương Thực',
    content: `Chương 5: Thu Gom Toàn Bộ Kho Lương Thực.\n\nTrước ngày bão tuyết ập đến, Trần Dực quét sạch các kho hàng cảng biển trong sự ngỡ ngàng của giới thương gia.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 26500,
    created_at: '2026-10-25T10:00:00Z',
    updated_at: '2026-10-25T10:00:00Z'
  },
  {
    id: 'ch-5-6',
    story_id: 'story-5',
    chapter_number: 6,
    title: 'Chương 6: Bão Tuyết Hạ Xuống Âm 60 Độ',
    content: `Chương 6: Bão Tuyết Hạ Xuống Âm 60 Độ.\n\nCả thành phố chìm trong giá lạnh thấu xương, Trần Dực ngồi ăn lẩu nóng hổi ngắm nhìn thế giới rơi vào tuyệt vọng qua kính chống đạn.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 28800,
    created_at: '2026-10-26T10:00:00Z',
    updated_at: '2026-10-26T10:00:00Z'
  },
  {
    id: 'ch-6-1',
    story_id: 'story-6',
    chapter_number: 1,
    title: 'Chương 1: Tàn Kiếm Thiếu Niên',
    content: `Chương 1: Tàn Kiếm Thiếu Niên.\n\nGiang Phàm cầm thanh kiếm rỉ sét leo lên đỉnh Vấn Kiếm Phong, chịu đựng sự chê cười của chúng đồng môn.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 17300,
    created_at: '2026-10-21T10:00:00Z',
    updated_at: '2026-10-21T10:00:00Z'
  },
  {
    id: 'ch-6-2',
    story_id: 'story-6',
    chapter_number: 2,
    title: 'Chương 2: Ngộ Ra Kiếm Ý Sơ Khai',
    content: `Chương 2: Ngộ Ra Kiếm Ý Sơ Khai.\n\nDưới thác nước cuồn cuộn, một kiếm vung ra chém đứt dòng nước chảy xiết, ngộ ra kiếm ý sắc bén không gì không phá.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 19600,
    created_at: '2026-10-22T10:00:00Z',
    updated_at: '2026-10-22T10:00:00Z'
  },
  {
    id: 'ch-6-3',
    story_id: 'story-6',
    chapter_number: 3,
    title: 'Chương 3: Đao Kiếm Tương Tranh',
    content: `Chương 3: Đao Kiếm Tương Tranh.\n\nĐại đệ tử đao phái đến khiêu chiến, Giang Phàm chỉ dùng vỏ kiếm gỗ đánh gãy tuyệt kỹ cửu hoàn đao.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 21900,
    created_at: '2026-10-23T10:00:00Z',
    updated_at: '2026-10-23T10:00:00Z'
  },
  {
    id: 'ch-6-4',
    story_id: 'story-6',
    chapter_number: 4,
    title: 'Chương 4: Luận Kiếm Trên Đỉnh Thái Sơn',
    content: `Chương 4: Luận Kiếm Trên Đỉnh Thái Sơn.\n\nQuần hùng tụ hội, các bậc tiền bối kiếm tông kinh ngạc trước kiếm đạo thuần túy xuất thần nhập hóa của Giang Phàm.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 24200,
    created_at: '2026-10-24T10:00:00Z',
    updated_at: '2026-10-24T10:00:00Z'
  },
  {
    id: 'ch-6-5',
    story_id: 'story-6',
    chapter_number: 5,
    title: 'Chương 5: Bách Bộ Phi Kiếm',
    content: `Chương 5: Bách Bộ Phi Kiếm.\n\nKiếm xuất như rồng bay lượn trăm bước, chém đứt yết hầu yêu thú đầu đàn cứu nguy cho sư muội.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 26500,
    created_at: '2026-10-25T10:00:00Z',
    updated_at: '2026-10-25T10:00:00Z'
  },
  {
    id: 'ch-6-6',
    story_id: 'story-6',
    chapter_number: 6,
    title: 'Chương 6: Kiếm Khí Trùng Tiêu Chém Yêu Vương',
    content: `Chương 6: Kiếm Khí Trùng Tiêu Chém Yêu Vương.\n\nYêu Vương vạn năm xuất thế tàn sát bách tính, Giang Phàm dung hợp tàn kiếm hóa thành thần kiếm vạn trượng chém bay đầu yêu quái.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 28800,
    created_at: '2026-10-26T10:00:00Z',
    updated_at: '2026-10-26T10:00:00Z'
  },
  {
    id: 'ch-7-1',
    story_id: 'story-7',
    chapter_number: 1,
    title: 'Chương 1: Vòng Hào Quang Cơ Duyên',
    content: `Chương 1: Vòng Hào Quang Cơ Duyên.\n\nTrầm Thiên phát hiện mắt mình có thể nhìn thấy vòng sáng đỏ, vàng, tím tượng trưng cho vận may của những người xung quanh.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 17300,
    created_at: '2026-10-21T10:00:00Z',
    updated_at: '2026-10-21T10:00:00Z'
  },
  {
    id: 'ch-7-2',
    story_id: 'story-7',
    chapter_number: 2,
    title: 'Chương 2: Kế Sách Ăn Ké Khí Vận',
    content: `Chương 2: Kế Sách Ăn Ké Khí Vận.\n\nCố tình rủ sư đệ có vận khí màu tím đi dạo chợ đồ cổ, tiện tay nhặt được bí kíp cổ xưa bị bỏ quên.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 19600,
    created_at: '2026-10-22T10:00:00Z',
    updated_at: '2026-10-22T10:00:00Z'
  },
  {
    id: 'ch-7-3',
    story_id: 'story-7',
    chapter_number: 3,
    title: 'Chương 3: Hào Quang Trùng Thiên',
    content: `Chương 3: Hào Quang Trùng Thiên.\n\nKhi Trầm Thiên mở cổ bảo, thiên địa dị tượng bùng nổ khiến thánh địa tưởng hắn là chân mệnh thiên tử tái thế.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 21900,
    created_at: '2026-10-23T10:00:00Z',
    updated_at: '2026-10-23T10:00:00Z'
  },
  {
    id: 'ch-7-4',
    story_id: 'story-7',
    chapter_number: 4,
    title: 'Chương 4: Cơ Duyên Màu Tím Của Sư Huynh',
    content: `Chương 4: Cơ Duyên Màu Tím Của Sư Huynh.\n\nChỉ tay bừa một cái giúp sư huynh tìm được linh dược ngàn năm, được toàn tông môn tôn xưng là thánh nhân sống.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 24200,
    created_at: '2026-10-24T10:00:00Z',
    updated_at: '2026-10-24T10:00:00Z'
  },
  {
    id: 'ch-7-5',
    story_id: 'story-7',
    chapter_number: 5,
    title: 'Chương 5: Thánh Chủ Cũng Phải Quỳ Bái',
    content: `Chương 5: Thánh Chủ Cũng Phải Quỳ Bái.\n\nThánh chủ bế quan trăm năm không đột phá, nghe một câu bâng quơ của Trầm Thiên liền đốn ngộ phi thăng!\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 26500,
    created_at: '2026-10-25T10:00:00Z',
    updated_at: '2026-10-25T10:00:00Z'
  },
  {
    id: 'ch-8-1',
    story_id: 'story-8',
    chapter_number: 1,
    title: 'Chương 1: Bị Bạn Gái Bỏ Rơi',
    content: `Chương 1: Bị Bạn Gái Bỏ Rơi.\n\nLâm Tiêu bị bạn gái tham tiền đá không thương tiếc ngay trong ngày sinh nhật, lập tức kích hoạt Hệ Thống Thần Hào.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 17300,
    created_at: '2026-10-21T10:00:00Z',
    updated_at: '2026-10-21T10:00:00Z'
  },
  {
    id: 'ch-8-2',
    story_id: 'story-8',
    chapter_number: 2,
    title: 'Chương 2: Điểm Danh Ngày Đầu Tặng Siêu Xe',
    content: `Chương 2: Điểm Danh Ngày Đầu Tặng Siêu Xe.\n\nTài khoản ngân hàng bỗng nhận 100 tỷ đồng cùng chìa khóa chiếc siêu xe Koenigsegg phiên bản giới hạn toàn cầu.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 19600,
    created_at: '2026-10-22T10:00:00Z',
    updated_at: '2026-10-22T10:00:00Z'
  },
  {
    id: 'ch-8-3',
    story_id: 'story-8',
    chapter_number: 3,
    title: 'Chương 3: Siêu Xe Xuống Phố Chấn Động',
    content: `Chương 3: Siêu Xe Xuống Phố Chấn Động.\n\nLái siêu xe đến đón cô bạn thân xinh đẹp, khiến bạn gái cũ và tên công tử bột mở to mắt ân hận tột cùng.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 21900,
    created_at: '2026-10-23T10:00:00Z',
    updated_at: '2026-10-23T10:00:00Z'
  },
  {
    id: 'ch-8-4',
    story_id: 'story-8',
    chapter_number: 4,
    title: 'Chương 4: Dạ Tiệc Của Giới Siêu Giàu',
    content: `Chương 4: Dạ Tiệc Của Giới Siêu Giàu.\n\nTham dự dạ tiệc thượng lưu, Lâm Tiêu tiện tay mua đứt một bức tranh đấu giá trăm triệu USD tặng bảo tàng.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 24200,
    created_at: '2026-10-24T10:00:00Z',
    updated_at: '2026-10-24T10:00:00Z'
  },
  {
    id: 'ch-8-5',
    story_id: 'story-8',
    chapter_number: 5,
    title: 'Chương 5: Mua Đứt Cả Tuyến Phố Thương Mại',
    content: `Chương 5: Mua Đứt Cả Tuyến Phố Thương Mại.\n\nQuản lý trung tâm thương mại dám khinh thường nhân viên nghèo, Lâm Tiêu gọi điện mua trọn cả tòa tháp trong 5 phút.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 26500,
    created_at: '2026-10-25T10:00:00Z',
    updated_at: '2026-10-25T10:00:00Z'
  },
  {
    id: 'ch-9-1',
    story_id: 'story-9',
    chapter_number: 1,
    title: 'Chương 1: Đứa Trẻ Bên Bờ Sông Tàn Lão',
    content: `Chương 1: Đứa Trẻ Bên Bờ Sông Tàn Lão.\n\nBà cụ Điếc vớt được Tần Mục bên dòng sông trôi dạt trong Đại Khư, mang về làng Tàn Lão nuôi nấng.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 17300,
    created_at: '2026-10-21T10:00:00Z',
    updated_at: '2026-10-21T10:00:00Z'
  },
  {
    id: 'ch-9-2',
    story_id: 'story-9',
    chapter_number: 2,
    title: 'Chương 2: Thần Bá Thể Trong Truyền Thuyết',
    content: `Chương 2: Thần Bá Thể Trong Truyền Thuyết.\n\nTrưởng thôn lừa Tần Mục rằng hắn sở hữu Bá Thể vô địch để khích lệ hắn chăm chỉ rèn luyện các dị thuật kỳ quái.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 19600,
    created_at: '2026-10-22T10:00:00Z',
    updated_at: '2026-10-22T10:00:00Z'
  },
  {
    id: 'ch-9-3',
    story_id: 'story-9',
    chapter_number: 3,
    title: 'Chương 3: Dị Thú Bóng Đêm Thôn Phệ',
    content: `Chương 3: Dị Thú Bóng Đêm Thôn Phệ.\n\nMàn đêm buông xuống che phủ đất trời, Tần Mục cầm đèn dầu dẫn đường chém tan ma quái bóng tối.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 21900,
    created_at: '2026-10-23T10:00:00Z',
    updated_at: '2026-10-23T10:00:00Z'
  },
  {
    id: 'ch-9-4',
    story_id: 'story-9',
    chapter_number: 4,
    title: 'Chương 4: Chín Vị Lão Sư Dạy Kỹ Năng',
    content: `Chương 4: Chín Vị Lão Sư Dạy Kỹ Năng.\n\nHọc nghề rèn của người câm, kiếm pháp của trưởng thôn, thuật ngự lôi của đồ tể, võ học tiến cảnh vượt bậc.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 24200,
    created_at: '2026-10-24T10:00:00Z',
    updated_at: '2026-10-24T10:00:00Z'
  },
  {
    id: 'ch-9-5',
    story_id: 'story-9',
    chapter_number: 5,
    title: 'Chương 5: Xuất Khư! Thế Giới Bên Ngoài',
    content: `Chương 5: Xuất Khư! Thế Giới Bên Ngoài.\n\nTần Mục cưỡi linh thú bước ra khỏi cấm địa Đại Khư, mở ra hành trình chấn kinh toàn bộ hoàng triều.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 26500,
    created_at: '2026-10-25T10:00:00Z',
    updated_at: '2026-10-25T10:00:00Z'
  },
  {
    id: 'ch-10-1',
    story_id: 'story-10',
    chapter_number: 1,
    title: 'Chương 1: Bắc Huyền Tiên Tôn Trọng Sinh',
    content: `Chương 1: Bắc Huyền Tiên Tôn Trọng Sinh.\n\nTrần Phàm độ kiếp thất bại, mở mắt thấy mình đang ngồi trong phòng học cấp ba năm 2008.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 17300,
    created_at: '2026-10-21T10:00:00Z',
    updated_at: '2026-10-21T10:00:00Z'
  },
  {
    id: 'ch-10-2',
    story_id: 'story-10',
    chapter_number: 2,
    title: 'Chương 2: Luyện Thể Dưới Ánh Trăng',
    content: `Chương 2: Luyện Thể Dưới Ánh Trăng.\n\nHấp thu một sợi nguyệt hoa đầu tiên, đúc thành Băng Cơ Ngọc Cốt xua tan mọi mầm bệnh cũ trong thân thể.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 19600,
    created_at: '2026-10-22T10:00:00Z',
    updated_at: '2026-10-22T10:00:00Z'
  },
  {
    id: 'ch-10-3',
    story_id: 'story-10',
    chapter_number: 3,
    title: 'Chương 3: Đan Dược Cải Tử Hoàn Sinh',
    content: `Chương 3: Đan Dược Cải Tử Hoàn Sinh.\n\nCứu sống ông cụ tài phiệt sắp lâm chung bằng một viên bùn đan dược, nhận được lòng tôn kính của hào môn số một.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 21900,
    created_at: '2026-10-23T10:00:00Z',
    updated_at: '2026-10-23T10:00:00Z'
  },
  {
    id: 'ch-10-4',
    story_id: 'story-10',
    chapter_number: 4,
    title: 'Chương 4: Nhất Chỉ Phá Võ Tông',
    content: `Chương 4: Nhất Chỉ Phá Võ Tông.\n\nĐại sư võ thuật ngạo nghễ đến thách đấu, Trần Phàm chỉ búng nhẹ một ngón tay đánh bay đối thủ ra hồ nước.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 24200,
    created_at: '2026-10-24T10:00:00Z',
    updated_at: '2026-10-24T10:00:00Z'
  },
  {
    id: 'ch-10-5',
    story_id: 'story-10',
    chapter_number: 5,
    title: 'Chương 5: Bái Lạy Tiên Sư',
    content: `Chương 5: Bái Lạy Tiên Sư.\n\nToàn bộ giới giang hồ đỉnh tiêm trong tỉnh quỳ rạp dưới chân Trần Phàm tôn xưng làm Trần Tiên Sư vô địch.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 26500,
    created_at: '2026-10-25T10:00:00Z',
    updated_at: '2026-10-25T10:00:00Z'
  },
  {
    id: 'ch-11-1',
    story_id: 'story-11',
    chapter_number: 1,
    title: 'Chương 1: Thiếu Niên Rời Núi',
    content: `Chương 1: Thiếu Niên Rời Núi.\n\nKhương Vọng mang theo kiếm gỗ và túi tiền cỏn con bước chân vào Phong Lâm Thành đầy rẫy sóng ngầm.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 17300,
    created_at: '2026-10-21T10:00:00Z',
    updated_at: '2026-10-21T10:00:00Z'
  },
  {
    id: 'ch-11-2',
    story_id: 'story-11',
    chapter_number: 2,
    title: 'Chương 2: Tam Huynh Đệ Đạo Viện',
    content: `Chương 2: Tam Huynh Đệ Đạo Viện.\n\nKết nghĩa với hai người bằng hữu tri kỷ, cùng nhau thảo luận đạo thuật và mơ ước bảo vệ thái bình thiên hạ.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 19600,
    created_at: '2026-10-22T10:00:00Z',
    updated_at: '2026-10-22T10:00:00Z'
  },
  {
    id: 'ch-11-3',
    story_id: 'story-11',
    chapter_number: 3,
    title: 'Chương 3: Kiếm Chiêu Nhật Nguyệt Đồng Huy',
    content: `Chương 3: Kiếm Chiêu Nhật Nguyệt Đồng Huy.\n\nLuyện kiếm đến quên ăn quên ngủ, chiêu kiếm hòa quyện ánh dương ban mai rực sáng.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 21900,
    created_at: '2026-10-23T10:00:00Z',
    updated_at: '2026-10-23T10:00:00Z'
  },
  {
    id: 'ch-11-4',
    story_id: 'story-11',
    chapter_number: 4,
    title: 'Chương 4: Chiến Trận Hoàng Hà Hội',
    content: `Chương 4: Chiến Trận Hoàng Hà Hội.\n\nĐại diện cho quốc gia tham dự đại hội thiên kiêu bên bờ sông Hoàng Hà, một kiếm chấn nhiếp chư quốc.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 24200,
    created_at: '2026-10-24T10:00:00Z',
    updated_at: '2026-10-24T10:00:00Z'
  },
  {
    id: 'ch-11-5',
    story_id: 'story-11',
    chapter_number: 5,
    title: 'Chương 5: Phong Hoa Tuyệt Đại Khương Thanh Dương',
    content: `Chương 5: Phong Hoa Tuyệt Đại Khương Thanh Dương.\n\nDanh tiếng Khương Thanh Dương vang dội cửu châu, một thân chính khí vì bách tính nhân gian lập mệnh.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 26500,
    created_at: '2026-10-25T10:00:00Z',
    updated_at: '2026-10-25T10:00:00Z'
  },
  {
    id: 'ch-12-1',
    story_id: 'story-12',
    chapter_number: 1,
    title: 'Chương 1: Tiếng Còi Báo Động Diệt Vong',
    content: `Chương 1: Tiếng Còi Báo Động Diệt Vong.\n\nTrạm không gian Trái Đất bị hạm đội tinh tế ngoài hành tinh phá hủy, Tiêu Vũ nhận lệnh khởi động hạm thuyền tẩu thoát.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 17300,
    created_at: '2026-10-21T10:00:00Z',
    updated_at: '2026-10-21T10:00:00Z'
  },
  {
    id: 'ch-12-2',
    story_id: 'story-12',
    chapter_number: 2,
    title: 'Chương 2: Bước Nhảy Alpha Centauri',
    content: `Chương 2: Bước Nhảy Alpha Centauri.\n\nBật động cơ lượng tử nhảy qua lỗ sâu không gian, thoát khỏi sự truy kích của hạm đội tuần tra ngoài hành tinh.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 19600,
    created_at: '2026-10-22T10:00:00Z',
    updated_at: '2026-10-22T10:00:00Z'
  },
  {
    id: 'ch-12-3',
    story_id: 'story-12',
    chapter_number: 3,
    title: 'Chương 3: Tia Chớp Hạt Nhân Phá Hủy Vành Đai',
    content: `Chương 3: Tia Chớp Hạt Nhân Phá Hủy Vành Đai.\n\nDùng pháo laser phân rã các tiểu hành tinh để khai thác quặng kim loại hiếm sửa chữa chiến hạm.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 21900,
    created_at: '2026-10-23T10:00:00Z',
    updated_at: '2026-10-23T10:00:00Z'
  },
  {
    id: 'ch-12-4',
    story_id: 'story-12',
    chapter_number: 4,
    title: 'Chương 4: Cuộc Gặp Gỡ Với Nền Văn Minh Bậc 2',
    content: `Chương 4: Cuộc Gặp Gỡ Với Nền Văn Minh Bậc 2.\n\nPhát hiện tín hiệu vô tuyến của một chủng tộc hòa bình đang bị hải tặc tinh tú bao vây tống tiền.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 24200,
    created_at: '2026-10-24T10:00:00Z',
    updated_at: '2026-10-24T10:00:00Z'
  },
  {
    id: 'ch-12-5',
    story_id: 'story-12',
    chapter_number: 5,
    title: 'Chương 5: Khởi Động Động Cơ Không Gian Khúc Xạ',
    content: `Chương 5: Khởi Động Động Cơ Không Gian Khúc Xạ.\n\nNâng cấp toàn bộ hệ thống lá chắn năng lượng, chiến hạm Trái Đất bắn nát kỳ hạm hải tặc, mở đường tái sinh.\n\nÁnh nắng ban mai chiếu rọi qua từng kẽ lá, khung cảnh xung quanh tràn ngập vẻ tĩnh mịch nhưng ẩn chứa vô số nguy cơ. Từng bước tiến lên phía trước, nhân vật chính cảm nhận được luồng khí tức dồn dập đang cuộn trào trong kinh mạch.\n\n"Đường còn dài, nhưng con đường này ta nhất định phải đi đến cùng!"\n\nTrận chiến kịch tính mở ra với muôn vàn thử thách, nhưng với ý chí kiên định và năng lực vượt trội, mọi chông gai đều chỉ là hòn đá kê chân cho đỉnh cao danh vọng phía trước! Mời các bạn đón đọc chương tiếp theo để cùng theo dõi diễn biến nghẹt thở!`,
    views: 26500,
    created_at: '2026-10-25T10:00:00Z',
    updated_at: '2026-10-25T10:00:00Z'
  }
];

export const DEMO_COMMENTS: Comment[] = [
  {
    id: 'comm-1',
    user_id: 'user-member-1',
    story_id: 'story-1',
    chapter_id: 'ch-1-7',
    content: 'Đoạn vung hai ngón tay kẹp đứt bảo kiếm của Lâm Khiếu Thiên đọc sướng tê người! Main bá đạo dứt khoát không dài dòng, hóng chương tiếp theo quá tác giả ơi!',
    created_at: '2026-11-01T22:10:00Z',
    user: {
      id: 'user-member-1',
      full_name: 'Độc Giả Tiêu Biểu',
      avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      role: 'user',
    },
    story_title: 'Vạn Cổ Đệ Nhất Thần Long',
    story_slug: 'van-co-de-nhat-than-long',
    chapter_number: 7,
  },
  {
    id: 'comm-2',
    user_id: 'user-admin-1',
    story_id: 'story-1',
    chapter_id: null,
    content: 'Chào mừng các bạn độc giả đến với E-BookByHeu! Bộ truyện Vạn Cổ Đệ Nhất Thần Long là truyện độc quyền của hệ thống, cập nhật đều đặn 2 chương mỗi ngày nhé!',
    created_at: '2026-11-01T21:00:00Z',
    user: {
      id: 'user-admin-1',
      full_name: 'Quản Trị Viên (Heu)',
      avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      role: 'admin',
    },
    story_title: 'Vạn Cổ Đệ Nhất Thần Long',
    story_slug: 'van-co-de-nhat-than-long',
  },
  {
    id: 'comm-3',
    user_id: 'user-member-2',
    story_id: 'story-2',
    chapter_id: 'ch-2-6',
    content: 'Dùng pháo Gauss với tên lửa lượng tử bắn nổ cao thủ Kim Đan, tác giả ý tưởng độc lạ đỉnh chóp thật sự :)))) Đọc giải trí mà cuốn dã man!',
    created_at: '2026-11-01T20:45:00Z',
    user: {
      id: 'user-member-2',
      full_name: 'Linh Tiêu Tán Nhân',
      avatar_url: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
      role: 'user',
    },
    story_title: 'Ta Tu Tiên Bằng Cơ Giáp Khoa Kỹ',
    story_slug: 'ta-tu-tien-bang-co-giap-khoa-ky',
    chapter_number: 6,
  },
  {
    id: 'comm-4',
    user_id: 'user-member-3',
    story_id: 'story-3',
    chapter_id: null,
    content: 'Bộ Quỷ Bí Vương Tọa này xây dựng không khí steampunk u tối và các hội kín quá đỉnh. Xứng đáng 5 sao!',
    created_at: '2026-11-01T19:30:00Z',
    user: {
      id: 'user-member-3',
      full_name: 'Bách Dạ Mộng',
      avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      role: 'user',
    },
    story_title: 'Quỷ Bí Vương Toạ: Chiêm Bặc Gia',
    story_slug: 'quy-bi-vuong-toa-chiem-bac-gia',
  }
];
