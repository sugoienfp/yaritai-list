// 端末ごとの匿名ID（会員登録なしで1人1回を守るため）
// ブラウザに保存し、投票・アンケート送信時にサーバーへ渡す。
// サーバー側ではハッシュ化して保存される。
export function getAnonId(): string {
  const KEY = "anon_id";
  let id = window.localStorage.getItem(KEY);
  if (!id) {
    id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `anon-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    window.localStorage.setItem(KEY, id);
  }
  return id;
}
