import { redirect } from "next/navigation";

/** ルートページ - ダッシュボードにリダイレクト */
export default function Home() {
  redirect("/projects");
}
