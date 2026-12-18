import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TimeLetter — 写一封信，寄给未来的自己",
  description:
    "把今天的心事、梦想与期待，留给未来某一天的你。TimeLetter 是一个关于时间与记忆的产品原型。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
