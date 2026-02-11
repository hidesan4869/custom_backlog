import { Header } from "@/components/layout/header";

export const dynamic = "force-dynamic";

/** ユーザー設定ページ（将来実装） */
export default function UserSettingsPage() {
  return (
    <>
      <Header />
      <div className="p-6 max-w-3xl">
        <h1 className="text-2xl font-bold text-white mb-6">ユーザー設定</h1>
        <div className="flex items-center justify-center py-20">
          <p className="text-white/40">ユーザー設定は今後実装予定です</p>
        </div>
      </div>
    </>
  );
}
