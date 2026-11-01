import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { ToastProvider } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "E-BookByHeu - Đọc Truyện Chữ Online Miễn Phí",
  description: "Website đọc truyện chữ trực tuyến cập nhật nhanh nhất, đầy đủ các thể loại Tiên Hiệp, Huyền Huyễn, Khoa Huyễn, Đô Thị với giao diện tối ưu ban đêm giống luottruyen21.",
  keywords: ["đọc truyện chữ", "tiên hiệp", "huyền huyễn", "khoa huyễn", "đô thị", "truyện độc quyền", "ebook", "truyện online"],
  authors: [{ name: "Heu Developer" }],
  openGraph: {
    title: "E-BookByHeu - Đọc Truyện Chữ Online Miễn Phí",
    description: "Đọc truyện chữ trực tuyến phong phú, cập nhật từng phút, không quảng cáo phản cảm.",
    url: "https://ebook-by-heu.vercel.app",
    siteName: "E-BookByHeu",
    locale: "vi_VN",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="dark">
      <body className="min-h-screen bg-[#0b0f19] text-slate-100 antialiased flex flex-col">
        <AuthProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
