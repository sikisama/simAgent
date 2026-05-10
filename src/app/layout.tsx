import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '销售训练模拟器',
  description: '互动式视频销售训练系统',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
