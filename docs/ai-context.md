# AI向けプロジェクトコンテキスト

## 1. この文書の使い方

- 作業を始める前にこの文書を読み、変更対象に応じて必要なファイルだけを読む。
- **仕様・数値の正はコード**。
- この文書は全体像・依存関係・不変条件を示す地図であり、バランス値の一覧ではない。
- 日付付きの設計記録や issue は**当時のスナップショット**であり、現行仕様とずれることがある。
- 最終確認は必ずコードで行う。推測で仕様を断定しない。
- 旧 `docs/` 配下の文書は削除済み。存在しないファイルを参照しない。

## 2. ゲーム概要

「辺境ギルド受付日誌」は、冒険者ギルドの受付として依頼をパーティーへ割り振り、冒険者の育成と街の発展を目指すシミュレーションゲーム。

### 1日の流れ

1. 依頼束（手札）を受け取る。
2. 受付として依頼をパーティーへ割り当てる。1パーティーあたり最大3件まで合成できる。
3. まとめて派遣し、`resolveDayDispatches` が結果を解決する。
4. `DayReport` を日次レポートとして表示する。
5. 翌日へ進み、手札を引き直す。

### 主要システム

- 6属性（火・水・風・土・光・闇）。
- 依頼カテゴリ・弱点・街の発展分野は同じ属性体系を使う。
- パーティーの得意属性と依頼の弱点が一致すると成功率が上がる。
- 依頼合成。複数件をまとめて受注し、難度・日数・報酬・成功率が変化する。
- 遠征（複数日）と継続任務。パーティーは一定期間返ってこない。
- 怪我、待機余裕（patience）、離脱、契約解除。
- 評判、脅威度、厄介ごと（trouble）。
- 永続依頼。`patron` / `recurring` / `escalating` の3種があり、盤面に残り続ける。
- シナリオ。`SCENARIO_CHAPTERS` の5章構成で、前提任務とボス任務を持つ。
- 都市投資と発展、街ランクアップ、スカウトと雇用、セーブと再開。

### 勝敗

- 勝利: 最終章ボス（`ch5_final_boss`）を討伐すると `VICTORY`。
- 勝利後はエンドレス継続できる。
- 敗北: パーティー全滅・全離脱（`no_parties`）。
- 敗北: 街の防衛崩壊（`townCollapsed`）。
- 敗北: 資金破綻（`bankrupt`）。

## 3. 技術スタックとコマンド

- Vite + React + TypeScript の静的 SPA。ルーターやサーバーサイド処理は無い。
- Tailwind CSS v4（`@tailwindcss/vite`、`src/index.css` の `@import "tailwindcss"` と `@theme`）。
- アニメーションは `motion/react`（`useReducedMotion` を尊重）、アイコンは `lucide-react`。
- Node.js 22（`.node-version` と `package.json` の `engines`）。

| コマンド | 内容 |
| --- | --- |
| `npm ci` | 依存関係の導入 |
| `npm run dev` | 開発サーバー（port 3000、`--host=0.0.0.0`） |
| `npm run lint` | `tsc --noEmit` のみ。ESLint は無い |
| `npm run build` | `vite build`（出力 `dist/`） |
| `npm run preview` | ビルド成果物のプレビュー |
| `npm run sim:balance [runs]` | バランスシミュレーション（既定 200 run、シード固定） |
| `npm run audit:prod` | 本番依存の脆弱性監査 |

- テストランナー・ESLint は無い。
- ロジックの検証は型チェック、ビルド、`sim:balance` で行う。
- CI（`.github/workflows/ci.yml`）は `npm ci` → `npm run lint` → `npm run build` → `npm run audit:prod`。

### デプロイ

- Cloudflare の Git 連携で `main` への push 時にビルド・配信する。
- Build command は `npm ci && npm run build`、output は `dist`、環境変数は `NODE_VERSION=22.23.5`。
- `public/_headers` がセキュリティヘッダと `index.html` の再検証を設定する。
- canonical / OGP / JSON-LD は `https://game-guild-ledger.powder-orange.workers.dev/` を指す。
- 独自ドメイン移行時は `index.html` も更新する。
- `.kilo/` と `.dockerignore` は gitignore 対象。`.kilo/docker` は `wslc` で 127.0.0.1:20080 に配信するローカル専用構成。

## 4. ディレクトリマップ

| パス | 役割 | 注意点 |
| --- | --- | --- |
| `src/main.tsx` | React エントリ | `App` を描画するだけ |
| `index.html` | HTML シェル | canonical / OGP / JSON-LD、Google Fonts の読み込み |
| `src/index.css` | Tailwind v4 テーマ | `@theme` の色トークン、`.parchment-sheet`、`.desk-scroll` |
| `src/App.tsx` | 全ゲーム状態とアクション | 約2200行。状態はここに集約する |
| `src/types/game.ts` | 共有型 | `Quest`、`AdventurerParty`、`ActiveMission`、`DayReport`、`RiskAssessment` など |
| `src/data/balance.ts` | バランス定数と純粋関数 | 他モジュールを import しない |
| `src/data/guildData.ts` | 街・属性・依頼・パーティー定義 | `TOWN_STAGES`、`ELEMENT_INFO`、`QUEST_POOL`、`PARTY_TEMPLATES`、`createStarterParties` など |
| `src/data/extraQuests.ts` | 追加依頼プール | `EXTRA_QUEST_POOL` |
| `src/data/scenarioData.ts` | シナリオとチュートリアル | `SCENARIO_CHAPTERS`、`buildScenarioQuest`、`getScenarioProgress`、`getTutorialTip` |
| `src/utils/gameLogic.ts` | ゲームルール本体 | 約2100行。`generateDailyQuestHand`、`evaluateSynthesizedQuests`、`autoAssignQuests`、`resolveDayDispatches` など |
| `src/utils/saveGame.ts` | セーブ／ロードと検証 | `SavedGameData`、`loadSavedGame`、`saveGame`、`clearSavedGame` |
| `src/utils/questSort.ts` | 依頼の表示優先度 | `getQuestPriorityTier`、`sortQuests` |
| `src/utils/sound.ts` | WebAudio 効果音 | 音声ファイル不使用。`sound` シングルトンと `muted` フラグ |
| `src/components/game/*` | コマンドセンター型 UI | `DeskView`、`TownPanel`、`PartyPanel`、`RecordsView`、`GameHud`、`MobileDock`、各 Sheet / Notice |
| `src/components/*.tsx` | モーダル・オーバーレイ | `PartyAssignModal`、`PartyDetailModal`、`QuestDetailModal`、`RoundSummaryModal`、`ScoutModal`、`TownRankUpModal`、`DayTransitionOverlay`、`QuestFanDeck`、`PartyFanDeck`、`AttributeIcon` |
| `scripts/balance-sim.ts` | バランス検証 | 複数ポリシー、`Math.random` を `mulberry32` でシード差し替え |
| `vite.config.ts` | ビルド設定 | `@` エイリアス、assets コピープラグイン |
| `public/_headers` | 配信ヘッダ | セキュリティヘッダと再検証 |
| `metadata.json` | プロジェクトメタデータ | タイトル・説明・AI Studio 向け capability フラグ |
| `docs/ai-context.md` | 本ガイド | 旧 docs は削除済み |

- 画像は `/src/assets/images/...` のルート相対 URL で参照する。
- `vite.config.ts` の `copy-unbundled-src-assets` プラグインが `src/assets` を `dist/src/assets` へコピーする。削除しない旨のコメントがある。
- `vite.config.ts` の `DISABLE_HMR` は AI Studio 向けに HMR とファイル監視を止めるためのもの。

### 画面構成

- デスクトップは `DesktopHud` と `DeskView` を中心に、街・パーティー・記録のパネルを組み合わせる。
- モバイルは `MobileHud`、`MobileDock`、`SheetFrame` で `activeArea` を切り替える。
- モーダルとオーバーレイは `src/components/*.tsx` に分離されている。
- `RoundSummaryModal`、`DayTransitionOverlay`、`TownRankUpModal` は `motion/react` を使い、reduced motion を尊重する。

## 5. 依存方向と設計の約束事

- 依存は `types` → `balance` → `guildData` / `extraQuests` → `gameLogic` → `App` → `components` の一方向。
- `scenarioData` は `types` のみに依存する。
- `balance.ts` は依存ゼロの純粋モジュールとして維持する。
- ゲーム状態は `App.tsx` が所有し、子コンポーネントは props で受け取る。
- コンポーネント内にゲームルールを書かない。
- ルールは `gameLogic.ts` / `scenarioData.ts`、調整値は `balance.ts` / `guildData.ts` に置く。

### 日次処理と状態

- `PLAYING` → `DISPATCH_ANIMATION` → `ROUND_SUMMARY` → `SUNRISE` → `PLAYING` の順で日が進む。
- `executeDayDispatch` は `resolveDayDispatches` を呼び、`DayReport` と遷移用データをセットする。
- `completeDispatchAnimation` がアニメーション終了後に `ROUND_SUMMARY` へ移す。
- `dealNextDayHand` は永続依頼を引き継ぎ、`generateDailyQuestHand` で手札を再生成する。
- `dealNextDayHand` は割当、スワップ回数、選択依頼などをリセットする。
- `proceedToNextDay` は全滅・街の崩壊・資金破綻を判定する。
- 最終ボス討伐後は `VICTORY` へ移し、`continueEndlessAfterVictory` でエンドレスを続けられる。
- 画面は `activeArea`（desk / town / party / records）で切り替わる。

### 受付アクション

- `startNewGame` と `resumeSavedGame` がゲーム開始と再開を担当する。
- `investInSector` が分野別の投資を行う。
- `swapSelectedQuest` が手札を交換する。交換回数が増えるほど費用が上がる。
- `healPartyInjury`、`supportPartyPatience`、`dismissParty` が治療・待機援助・契約解除を担当する。
- `hireScoutCandidate` と `rerollScoutCandidates` がスカウト候補の雇用と再抽選を担当する。
- `handleAutoAssignQuests` は街レベル2以上で使える自動割当。しきい値と探索範囲は `autoAssignQuests` を参照する。

### 依頼と合成

- 依頼のフラグ（`isBoss` / `isScenario` / `isPersistent` / `isTrouble`）で優先度と解決方法が変わる。
- 表示順は `questSort.ts` の優先度階層に従う。
- `QUEST_POOL` は `BASE_QUEST_POOL` と `EXTRA_QUEST_POOL` の合成。
- テンプレートの `successLogs` / `failureLogs` / `ongoingLogs` は各3本必須。
- `generateDailyQuestHand` は街レベル・パーティー・脅威・発展・完了シナリオから手札を生成する。
- 手札には素材依頼とシナリオ依頼が注入される。
- 合成は最大 `MAX_QUESTS_PER_PARTY` 件。
- 合成の難度は「最大難度 + (枚数 - 1)」、日数は最大基本日数。
- 報酬にはバッチ倍率と長期合成補正がかかる（詳細は `evaluateSynthesizedQuests`）。
- ボスは通常依頼と別の成功率計算を使う（`bossTargetLevel`、レベル不足、合成枚数ペナルティ、属性一致ボーナス）。
- 永続依頼は `PersistenceKind`（`patron` / `recurring` / `escalating`）で挙動が変わる。
- 盤面滞在日数、期限、エスカレーションは `resolveDayDispatches` が処理する。
- `autoAssignQuests` はボスを除外し、全滅リスクのある割当を避け、成功率と合成効率でスコアリングする。
- シナリオは `getScenarioProgress` が進行状況（次の任務・待機レベル・完了）を返す。未受注のシナリオ依頼は手札へ注入される。

### シナリオ進行

- `SCENARIO_CHAPTERS` は第1章から第5章までの定義を持つ。
- 各章は `requiredTownLevel`、`prerequisites`、`bossQuest` を持つ。
- 前提任務を完了するとボス任務が進行対象になる。
- シナリオ依頼は `scenarioKey` で識別し、`completedScenarioKeys` に保存する。
- 最終ボスの `scenarioKey` は `ch5_final_boss`。
- シナリオ依頼は永続依頼として盤面に残り、日送りで引き継がれる。
- `getTutorialTip` は日数・パーティー・手札・ボス出現状況に応じたヒントを返す。

### パーティーとスカウト

- `AdventurerParty` は属性、レベル、経験値、人数、状態、待機余裕、遠征内容を持つ。
- パーティー状態は `ready` / `injured` / `on_mission`。
- 最大レベルと必要経験値は `balance.ts` と `guildData.ts` のヘルパーで決まる。
- 待機余裕の最大値と成長倍率は人数に依存する。
- 契約解除には手切れ金がかかり、無償解除は評判ペナルティになる。
- スカウト候補は `generateScoutCandidates` が生成し、雇用費用とティアを持つ。再抽選と無料採用券がある。

### 街と発展

- 街の発展は6属性の `TownDevelopment` で管理する。
- 繁栄度は発展値の合計から計算し、`getTownLevelFromProsperity` が街レベルを返す。
- `TOWN_STAGES` が各レベルの繁栄度しきい値、依頼難度上限、パーティー上限、ランクアップ報酬を持つ。
- 投資は属性分野ごとに行い、費用は `getSectorInvestCost` などで決まる。
- ランクアップで祝金と繁栄度ボーナスが入る。
- 敵襲は繁栄度を削り、街レベルを下げたり崩壊させたりする。

### 評判・脅威・厄介ごと

- 評判はパーティーの雇用条件や日次ペナルティに影響する。`getReputationRank` がランク表示を返す。
- 脅威度は `getThreatStage` を通じて日次評判ペナルティ、金銭控除、維持費に影響する。
- 厄介ごとは `isTrouble` の依頼で、放置すると脅威度と評判に悪影響が出る。
- 厄介ごとには `troubleThreatValue` と `hushCost` がある。

### セーブ

- localStorage キーは `frontier_guild_ledger_save_v1`、`SavedGameData.version` は `1`。
- `appVersion` を `MIN_COMPATIBLE_SAVE_VERSION` と semver 比較する。
- `APP_SEMVER` は `package.json` の `version` と揃える。
- 非互換な変更を入れたときだけ `MIN_COMPATIBLE_SAVE_VERSION` を上げる。
- `GAME_OVER` でセーブを削除する。
- `DISPATCH_ANIMATION` は `ROUND_SUMMARY` として保存する。
- 再開状態は `PLAYING` / `ROUND_SUMMARY` / `SUNRISE` / `VICTORY`。
- `loadSavedGame` は必須項目・範囲・`ROUND_SUMMARY` 時の `dayReport` を検証し、任意項目は既定値で補完する。
- 新しい必須項目を増やす場合は `SavedGameData`、検証、復元、`App.tsx` の保存処理を同時に更新する。

## 6. よくある変更ガイド

| やりたいこと | 触る場所 | 追加で必要なこと |
| --- | --- | --- |
| 依頼テンプレートを追加 | `guildData.ts` の `BASE_QUEST_POOL`、`extraQuests.ts` | `QuestTemplate` の `successLogs` / `failureLogs` / `ongoingLogs` は各3本必須 |
| バランスを調整 | `balance.ts`、`TOWN_STAGES`、`QUEST_POOL` | `npm run sim:balance` で結果を確認 |
| シナリオ・ボスを追加 | `scenarioData.ts` | `scenarioKey`、`prerequisites`、`getScenarioProgress`。最終ボスは `ch5_final_boss` の勝利判定も確認 |
| パーティー／スカウトを調整 | `PARTY_TEMPLATES`、`HERO_PARTY_TEMPLATE`、`generateScoutCandidates` | 初期パーティーは `createStarterParties` |
| 新しいステートや資源を追加 | `types/game.ts` → `App.tsx` → `saveGame.ts` の `SavedGameData` と検証／復元 → ロジック → UI | 旧セーブの互換性を確認 |
| UI を変更 | `components/game/*` とモーダル | `index.css` の `@theme`、`lg:` ブレークポイント、`MobileDock` / `MobileHud` / `SheetFrame` を確認 |
| ゲームルールを変更 | `gameLogic.ts` | `App.tsx` の日送り処理と `RoundSummaryModal` の表示も確認 |

## 7. 落とし穴・不変条件

- 数値を文書・コメントへ安易に複製しない。バランス値は変更頻度が高く、古い数値が残ると誤解を招く。
- `getTownLevelFromProsperity` による通常進行と、敵襲による街レベルの低下・崩壊の分岐（`resolveDayDispatches` 後半）を壊さない。
- `loadSavedGame` の検証を緩めない。必須項目、数値範囲、`ROUND_SUMMARY` 時の `dayReport` を確認している。
- 画像はバンドルされずパス参照のため、`vite.config.ts` のコピープラグインと `/src/assets/...` の URL 形式を維持する。
- `App.tsx` は `DISPATCH_ANIMATION` を `ROUND_SUMMARY` に変換して保存する。この対応を崩さない。
- `ch5_final_boss` と各 `scenarioKey` はセーブに保存されるため、既存キーの改名は進行状況を壊す。
- シナリオ依頼と永続依頼は日をまたいで盤面に残る。`dealNextDayHand` の引き継ぎ処理を壊さない。
- `MAX_QUESTS_PER_PARTY` を変える場合は、UI の割当上限表示、`PartyAssignModal`、`autoAssignQuests` の合成探索を合わせて確認する。
- モバイル対応（`MobileDock` / `MobileHud` / `SheetFrame`）と `lg:` ブレークポイントのレイアウトを確認する。
- `vite.config.ts` の独自プラグインと `DISABLE_HMR` のコメントは削除しない。

## 8. 変更後の検証

- 文書・UI・型の変更: `npm run lint` と `npm run build`。
- バランスの変更: `npm run sim:balance` の結果を確認する。
- `sim:balance` は合成重視・安全重視・単発・放置・自動割当の複数ポリシーを実行する。
- 街レベル到達日数、キャンペーンクリア状況、ポリシー間の差を見る。
- セーブ互換に触れた場合: 旧セーブの読み込み、新規開始、再開を確認する。
- ゲームルールを変えた場合: `PLAYING` → `DISPATCH_ANIMATION` → `ROUND_SUMMARY` → `SUNRISE` の日送りと勝敗分岐を確認する。
- シナリオを変えた場合: 章の前提任務、ボス出現、`VICTORY` とエンドレス継続を確認する。
- UI を変えた場合: デスクトップとモバイルの両方で、モーダル・シート・`MobileDock` の表示を確認する。

## 9. ドキュメント一覧

- `README.md`: 開発・デプロイ・依存更新・GitHub 初期設定。
- `AGENTS.md`: AI の入口。本ガイドへの誘導。
- `docs/ai-context.md`: 本ガイド。

削除済みの旧 docs には触れない。
