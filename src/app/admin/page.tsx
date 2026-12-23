"use client";

// やりたいことリスト専用の管理画面。
// 一般向けの会員登録・ログインはない。既存の管理者アカウントでのみ使う。
// トップページからはリンクしていない。URL直打ちでのみ到達する。
import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";

const OWNER_UID = "d614de3e-12b7-4a5e-89aa-27d24a552338";

interface AdminItem {
  id: number;
  title: string;
  category: string;
  hidden: boolean;
  created_at: string;
}

export default function AdminPage() {
  const [checking, setChecking] = useState(true);
  const [isOwner, setIsOwner] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState<AdminItem[]>([]);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await getSupabase()
      .from("yaritai_items")
      .select("id,title,category,hidden,created_at")
      .order("created_at", { ascending: false });
    if (error) {
      setMsg("項目を読み込めませんでした");
      return;
    }
    setItems((data ?? []) as AdminItem[]);
  }, []);

  useEffect(() => {
    getSupabase()
      .auth.getSession()
      .then(async ({ data }) => {
        const owner = data.session?.user.id === OWNER_UID;
        setIsOwner(owner);
        setChecking(false);
        if (owner) await load();
      })
      .catch(() => setChecking(false));
  }, [load]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const { data, error } = await getSupabase().auth.signInWithPassword({
      email,
      password,
    });
    setBusy(false);
    if (error) {
      setMsg("ログインできませんでした");
      return;
    }
    if (data.user?.id !== OWNER_UID) {
      await getSupabase().auth.signOut();
      setMsg("このアカウントには管理権限がありません");
      return;
    }
    setPassword("");
    setIsOwner(true);
    await load();
  }

  async function toggleHidden(item: AdminItem) {
    const { error } = await getSupabase()
      .from("yaritai_items")
      .update({ hidden: !item.hidden })
      .eq("id", item.id);
    if (error) {
      setMsg("更新できませんでした");
      return;
    }
    setItems((xs) =>
      xs.map((x) => (x.id === item.id ? { ...x, hidden: !x.hidden } : x))
    );
  }

  async function remove(item: AdminItem) {
    if (!confirm(`「${item.title}」を削除しますか？`)) return;
    const { error } = await getSupabase()
      .from("yaritai_items")
      .delete()
      .eq("id", item.id);
    if (error) {
      setMsg("削除できませんでした");
      return;
    }
    setItems((xs) => xs.filter((x) => x.id !== item.id));
  }

  async function logout() {
    await getSupabase().auth.signOut();
    setIsOwner(false);
    setItems([]);
  }

  if (checking) {
    return (
      <div>
        <h1>管理画面</h1>
        <p className="note">ログイン状態を確認中…</p>
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div>
        <h1>管理者ログイン</h1>
        <p className="note">やりたいことリストの管理者専用です。</p>
        {msg && <p className="note">{msg}</p>}
        <form onSubmit={login} className="card">
          <label htmlFor="email">メールアドレス</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ width: "100%", padding: 10, margin: "6px 0 12px" }}
          />
          <label htmlFor="password">パスワード</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ width: "100%", padding: 10, margin: "6px 0 12px" }}
          />
          <button type="submit" disabled={busy}>
            {busy ? "処理中…" : "ログインする"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div>
      <h1>やりたいことリスト管理</h1>
      <p className="note">非表示の項目も含めて全{items.length}件</p>
      <button onClick={logout}>ログアウト</button>
      {msg && <p className="note">{msg}</p>}
      {items.length === 0 ? (
        <p>項目はありません。</p>
      ) : (
        items.map((item) => (
          <div key={item.id} className="card">
            <div>
              <strong>{item.title}</strong>
              <span className="badge">{item.category}</span>
              {item.hidden && <span className="badge">非表示中</span>}
            </div>
            <p className="note">
              {new Date(item.created_at).toLocaleString("ja-JP")}
            </p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button onClick={() => toggleHidden(item)}>
                {item.hidden ? "再表示する" : "非表示にする"}
              </button>
              <button onClick={() => remove(item)}>削除</button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
