# やりたいことリスト

みんなの「やりたいこと」を集める公開リスト。登録なしで項目を追加でき、
「やりたい！」「やった！」で反応できます。人気順／新着順、カテゴリ絞り込み、
検索、追加時の重複候補表示、通報（3件で自動非表示）付き。

## 開発

```bash
npm install
cp .env.example .env.local  # 値を入れる
npm run dev
```

## デプロイ（Vercel）

このリポジトリを Vercel にインポートし、環境変数を設定する：

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

バックエンドは既存の Supabase プロジェクト（RPC: yaritai_list / yaritai_add /
yaritai_react / yaritai_report / yaritai_delete_mine）。管理（非表示・再表示・削除）は
性格分析ドットコムの /admin から行う。
