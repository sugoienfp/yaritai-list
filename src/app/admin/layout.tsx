import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "管理画面 | やりたいことリスト",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
