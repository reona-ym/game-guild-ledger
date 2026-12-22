# AGENTS.md

作業前に `docs/ai-context.md` を読むこと。

- Node.js 22 を使う（`.node-version`）。
- 仕様・数値の正はコード。日付付きの設計記録は当時の値のことがある。
- 画面表記は「週」（内部フィールドは `day` 系のまま）。
- 変更後の検証: `npm run lint` → `npm run build`。ホストに `npm` が無い場合は `wslc` の `game-guild-ledger:lint` イメージで実行する（手順は `docs/ai-context.md`）。
- バランス変更時は `npm run sim:balance` も実行する。
- プロジェクト構成・設計ルール・変更手順は `docs/ai-context.md` に従う。
