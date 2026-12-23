import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "やりたいことリスト",
  description:
    "みんなの「やりたいこと」を集める公開リスト。登録なしで追加して、「やりたい！」「やった！」で反応できます。",
  robots: { index: true, follow: true },
  openGraph: {
    title: "やりたいことリスト",
    description:
      "みんなの「やりたいこと」を集める公開リスト。登録なしで追加・反応できます。",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
