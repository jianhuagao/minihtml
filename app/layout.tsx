import type { Metadata } from "next";
import "./globals.css";
import "./games.css";

export const metadata: Metadata = {
  title: "小玩铺 · 小游戏合集",
  description: "来小玩铺玩随机翻牌和潮汕鱼虾蟹，轻松开局，纯属娱乐。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
