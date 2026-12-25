# AI向けプロジェクトコンテキスト

## 1. この文書の使い方

- 作業を始める前にこの文書を読み、変更対象に応じて必要なファイルだけを読む。
- **仕様・数値の正はコード**（現行 `main` / v1.0.0 系を基準）。
- この文書は全体像・依存関係・不変条件を示す地図であり、バランス値の一覧ではない。
- 日付付きの設計記録や issue は**当時のスナップショット**であり、現行仕様とずれることがある。
- 最終確認は必ずコードで行う。推測で仕様を断定しない。
- 旧 `docs/` 配下の文書は削除済み。存在しないファイルを参照しない。

## 2. ゲーム概要

「辺境ギルド受付日誌」は、冒険者ギルドの受付として依頼をパーティーへ割り振り、冒険者の育成と街の発展を目指すシミュレーションゲーム。

### 1週の流れ

1. 依頼束（手札）を受け取る。シナリオ進行に応じてシナリオ依頼やボスが提示される。
2. 受付として依頼をパーティーへ割り当てる（1パーティー最大 `MAX_QUESTS_PER_PARTY` 件の合成）。周辺調査への派遣や、ボスへの総力戦コミットもここで行う。
3. 「次の週へ」で一括派遣し、`resolveDayDispatches` が結果を解決する。
4. `DayReport` を週次レポートとして表示する。
5. 翌週へ進み、手札・割当・週次カウンタを更新する。

### 主要システム

- 6属性（火・水・風・土・光・闇）。依頼カテゴリ・弱点・発展分野・装備スロットは同じ属性体系を使う。
- パーティーの得意属性と依頼の弱点の一致、および5種のアーキタイプ（戦士型・魔法型・均衡型・遊撃型・守護型）の相性。
- 依頼合成（複数件をまとめて受注）、遠征（複数週）、怪我、永続依頼、厄介ごと、指名依頼、依頼差し替え。
- メンバーと装備（6属性スロット）、形見、クエストドロップ、ギルド支給・特注品。
- パーティーの疲労・士気・絆・満足度。
- 街の発展と投資、7施設と資材、4勢力との外交、周辺5地域の調査。
- 評判、脅威度、スカウトと雇用、契約解除、セーブと再開。

### 勝敗

- 勝利: シナリオの最終ボスを討伐すると `VICTORY`。最終ボスはルート別キー（`ch5_final_boss` または `<route>_ch5_final_boss`）を持ち、`isFinalBossCleared` で判定する。
- 勝利後はトップ画面へ戻る（セーブは保持される）。再開時は同じギルドで続行でき、`startNextScenarioRoute` で未制覇の属性ルートへ新しい物語を開始できる。
- 敗北: パーティー全滅・全離脱（`no_parties`）。
- 敗北: 街の防衛崩壊（`townCollapsed`）。
- 敗北: 資金破綻（`bankrupt`）。

## 3. 技術スタックとコマンド

- Vite + React + TypeScript の静的 SPA。ルーターやサーバーサイド処理は無い。
- Tailwind CSS v4（`@tailwindcss/vite`、`src/index.css` の `@import "tailwindcss"` と `@theme`）。
- アニメーションは `motion/react`（`useReducedMotion` を尊重）、アイコンは `lucide-react`。
- 音は `src/utils/sound.ts` が WebAudio で効果音と BGM（`desk` / `town` / `party` / `normal` / `boss`）を生成する。音声ファイルは使わない。ミュート状態は localStorage の `guild_ledger_muted_v1`。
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

### wslc で npm を実行する（Windows ホスト）

- この開発環境ではホストの PATH に `npm` が無いことがある。その場合は WSL コンテナ CLI `wslc` の `game-guild-ledger:lint` イメージ（Node 22 + 導入済み `node_modules`）で実行する。
- ホストの `node_modules` は Linux コンテナでは使えないためマウントしない。ソースと設定ファイルだけをバインドマウントする。
- リポジトリ直下（PowerShell）で実行する例:

```powershell
$repo = (Get-Location).Path
wslc run --rm -v "${repo}\src:/app/src" -v "${repo}\scripts:/app/scripts" -v "${repo}\public:/app/public" -v "${repo}\index.html:/app/index.html" -v "${repo}\package.json:/app/package.json" -v "${repo}\package-lock.json:/app/package-lock.json" -v "${repo}\tsconfig.json:/app/tsconfig.json" -v "${repo}\vite.config.ts:/app/vite.config.ts" -w /app game-guild-ledger:lint npm run lint
```

- `npm run build` や `npm run sim:balance` なども同じ形で末尾のスクリプト名だけ変えて実行できる。
- 2026-12-22 時点の main で、この方法による `npm run lint` と `npm run build` の成功を確認済み。

### デプロイ

- Cloudflare の Git 連携で `main` への push 時にビルド・配信する。
- Build command は `npm ci && npm run build`、output は `dist`、環境変数は `NODE_VERSION=22.23.5`。
- `public/_headers` がセキュリティヘッダと `index.html` の再検証を設定する。
- canonical / OGP / JSON-LD は `https://game-guild-ledger.powder-orange.workers.dev/` を指す。
- 独自ドメイン移行時は `index.html` も更新する。
- `.kilo/` と `.dockerignore` は gitignore 対象。`.kilo/docker` は `wslc` でローカル配信する専用構成。
  - ビルド: `wslc build -f .kilo/docker/Dockerfile -t game-guild-ledger:local .`
  - 起動: `wslc run -d --name game-guild-ledger -p 20080:80 --restart always game-guild-ledger:local`（`127.0.0.1:20080` で配信）
  - これらは旧 `docs/2026-12-07-docker-hosting.md` にあったローカル配信用手順。git 管理外のため GitHub / Cloudflare には送られない。

## 4. ディレクトリマップ

| パス | 役割 | 注意点 |
| --- | --- | --- |
| `src/main.tsx` | React エントリ | `App` を描画するだけ |
| `index.html` | HTML シェル | canonical / OGP / JSON-LD、Google Fonts の読み込み |
| `src/index.css` | Tailwind v4 テーマ | `@theme` の色トークン、`.parchment-sheet`、`.desk-scroll` |
| `src/App.tsx` | 全ゲーム状態とアクション | 約4000行。状態はここに集約する |
| `src/types/game.ts` | 共有型 | `Quest`、`AdventurerParty`、`PartyMember`、`DayReport`、`RiskAssessment`、施設・勢力・調査・ボス総力戦の型 |
| `src/data/balance.ts` | バランス定数と純粋関数 | 他モジュールを import しない |
| `src/data/guildData.ts` | 街・属性・依頼・パーティー定義 | `TOWN_STAGES`、`ELEMENT_INFO`、`QUEST_POOL`、`PARTY_TEMPLATES`、`createStarterParties` など |
| `src/data/extraQuests.ts` / `extraQuestsV1A.ts` / `extraQuestsV1B.ts` | 追加依頼プール | いずれも `QuestTemplate` 型を `guildData` から type import する |
| `src/data/troubleQuests.ts` | 厄介ごと依頼プール | `TROUBLE_QUEST_POOL` |
| `src/data/scenarioData.ts` | シナリオ本線・属性ルート・チュートリアル | `CHAPTER_ONE`、`CHAPTER_TWO`、`SCENARIO_ROUTES`、`buildScenarioQuest`、`getScenarioProgress`、`getTutorialTip` |
| `src/data/equipmentData.ts` | 装備・メンバー生成・戦力評価 | 6属性スロット、支給品、特注品、遺物、クエストドロップ、形見 |
| `src/data/archetypeData.ts` | アーキタイプと前提ゲート | 相性補正、`computeGuildPrereqPower`、前提任務の間隔・戦力しきい値、失敗深刻度プロファイル |
| `src/data/sevenAxesData.ts` | 施設・勢力・調査・コンディション | 7施設、4勢力、5調査地域、疲労/士気/絆/満足度、各種方針関数 |
| `src/data/visualAssets.ts` | 差し替え画像パス | `/game-assets/*` を一元管理 |
| `src/utils/gameLogic.ts` | ゲームルール本体 | 約4000行。手札生成、合成評価、自動割当、ボス総力戦評価、日次解決、スカウトなど |
| `src/utils/saveGame.ts` | セーブ／ロードと検証 | `SavedGameData`、`loadSavedGame`、`saveGame`、`clearSavedGame`、ルートクリア記録 |
| `src/utils/questSort.ts` | 依頼の表示優先度 | `getQuestPriorityTier`、`sortQuests` |
| `src/utils/sound.ts` | WebAudio の効果音・BGM | `sound` シングルトン、`BgmTrack`、ミュート、`bindUnlock` |
| `src/components/game/*` | コマンドセンター型 UI | `DeskView`、`TownPanel`、`PartyPanel`、`RecordsView`、`GameHud`、`MobileDock`、`ScenarioMissionCard`、`FacilityServiceModal`、`FacilityThumbnail`、各 Sheet / Notice |
| `src/components/*.tsx` | モーダル・オーバーレイ | `PartyAssignModal`、`PartyDetailModal`、`QuestDetailModal`、`QuestSwapModal`、`RoundSummaryModal`、`ScoutModal`、`TownRankUpModal`、`DayTransitionOverlay`、`QuestFanDeck`、`PartyFanDeck`、`AttributeIcon` |
| `scripts/balance-sim.ts` | バランス検証 | 複数ポリシー、`Math.random` を `mulberry32` でシード差し替え、`evaluateBossAssault` 等の現行ロジックを使用 |
| `vite.config.ts` | ビルド設定 | `@` エイリアス、`src/assets` コピープラグイン、`DISABLE_HMR` |
| `public/_headers` | 配信ヘッダ | セキュリティヘッダと再検証 |
| `public/game-assets/` | 差し替え用画像と `README.md` | 同名ファイルの上書きで画像を差し替えられる |
| `metadata.json` | プロジェクトメタデータ | タイトル・説明・AI Studio 向け capability フラグ |
| `docs/ai-context.md` | 本ガイド | 旧 docs は削除済み |

- 現行の画像参照は `public/game-assets/` の `/game-assets/*.jpg`。対応表は `visualAssets.ts`、街背景は `TOWN_STAGES.imagePath`、デスク背景は `DESK_TEXTURE_PATH`。
- `public/game-assets/README.md` に命名規則と用途がある（肖像・勇者肖像・施設・背景）。差し替えは同じファイル名で上書きする。
- `src/assets/images/` の旧画像と `vite.config.ts` の `copy-unbundled-src-assets` プラグインは残っている。プラグインを削除しない。
- `vite.config.ts` の `DISABLE_HMR` は AI Studio 向けに HMR とファイル監視を止めるためのもの。

### 画面構成

- デスクトップは `DesktopHud` と `DeskView` を中心に、街・パーティー・記録のパネルを組み合わせる。
- モバイルは `MobileHud`、`MobileDock`、`SheetFrame` で `activeArea` を切り替える。
- 街パネルは「街 / 施設 / 外交」のタブを持ち、施設サービスは `FacilityServiceModal` で行う。
- モーダルとオーバーレイは `src/components/*.tsx` に分離されている。
- BGM は画面・状態に応じて `sound.setBgmTrack` で切り替わる（ボス総力戦中は `boss`）。
- `RoundSummaryModal`、`DayTransitionOverlay`、`TownRankUpModal` は `motion/react` を使い、reduced motion を尊重する。

## 5. 依存方向と設計の約束事

- 大まかな依存は `types` → `balance` / `equipmentData` → `archetypeData` / `sevenAxesData` → `guildData` / `scenarioData` → `gameLogic` / `saveGame` → `App` → `components`。
- `balance.ts` は依存ゼロの純粋モジュールとして維持する。
- `guildData.ts` は `balance`・各依頼プール・`equipmentData`・`archetypeData` に依存する。依頼プール側は `QuestTemplate` を type import するだけで、実行時の循環はない。
- `scenarioData.ts` は `types` と `archetypeData` に依存する。
- `sevenAxesData.ts` は `types` と `equipmentData` に依存する。
- ゲーム状態は `App.tsx` が所有し、子コンポーネントは props で受け取る。
- コンポーネント内にゲームルールを書かない。
- ルールは `gameLogic.ts` / `scenarioData.ts`、調整値は `balance.ts` と各 data モジュールに置く。

### 時間表記の約束

- プレイヤー向けの時間単位は**週**（「第N週」「今週」「翌週」「療養N週」など）。
- 内部フィールド・関数名は歴史的経緯で `day` 系のまま（`day`, `durationDays`, `DayReport`, `dealNextDayHand`, `dailyQuestSwapCount`, `executeDayDispatch` など）。
- 画面文言を追加・変更するときは「週」に揃える。内部名を理由に UI を「日」へ戻さない。チュートリアル文言などに旧「日」表記が残る箇所があるが、新規・修正時は週を基準にする。

### 週次処理と状態

- `PLAYING` → `DISPATCH_ANIMATION` → `ROUND_SUMMARY` → `SUNRISE` → `PLAYING` の順で週が進む。
- `executeDayDispatch` は `resolveDayDispatches` に依頼・割当・パーティー・発展・評判・脅威に加え、シナリオ・ボス総力戦・施設・勢力・調査・週間ゲートを渡し、`DayReport` と遷移用データをセットする。
- `completeDispatchAnimation` がアニメーション終了後に `ROUND_SUMMARY` へ移す。
- `dealNextDayHand` は永続依頼（ボスを除く）を引き継ぎ、`resolveNextScenarioQuestForDay` と `generateDailyQuestHand` で手札を再生成する。
- `dealNextDayHand` は `partyAssignments`、`surveyAssignments`、`dailyQuestSwapCount`、`freeSwapBonus`、`weeklyMarketPurchased`、`bossAssaultCommitted`、選択依頼などをリセットし、`questCooldowns` の期限切れを整理する。
- 勢力恩恵と聖堂の加護は週番号を保持して判定する（`factionFavorUsedWeek`, `sanctuaryWardUsedWeek`）。前提任務・ボスの再挑戦間隔は `nextPrereqEligibleWeek` / `nextBossEligibleWeek` で管理する。
- `proceedToNextDay` は全滅・街の崩壊・資金破綻を判定し、最終ボス討伐報酬があればクリア記録を保存して `VICTORY` へ移す。
- `finishVictoryAndReturnToTitle` はクリア記録を保存し、セーブを残したままトップへ戻す。制覇済みセーブの再開は `PLAYING` になり、`startNextScenarioRoute` で現在のギルドを引き継いで未制覇ルートを開始できる。
- 画面は `activeArea`（desk / town / party / records）で切り替わる。

### 受付アクション

- `startNewGame` / `resumeSavedGame` が開始と再開を担当する。
- `investInSector` が分野別の街投資を行う。
- `executeQuestSwap` と `handleSwapQuestClick` が `QuestSwapModal` 経由の依頼差し替えを行う。
- `healPartyInjury`、`dismissParty` が治療・契約解除を担当する。
- `hireScoutCandidate` / `rerollScoutCandidates` がスカウト候補の雇用と再抽選を担当する。
- `renamePartyMember` がメンバー名変更を行う。
- `handleAutoAssignQuests` は街レベル2以上で使える自動割当。しきい値と探索範囲は `autoAssignQuests` を参照する。
- `toggleBossAssaultCommit` / `launchBossAssaultNow` がボス総力戦のコミットと即時決戦を行う。
- `switchScenarioTrack` / `startNextScenarioRoute` が本線と属性試練の切替・新ルート開始を行う。
- `assignPartyToSurvey`、`upgradeFacility`、`aidFaction`、`triggerFactionFavor`、`buyFacilityEquipment`、`trainPartyAtFacility`、`buyMaterialsAtMarket` が調査・施設・外交の操作を行う。

### 依頼・合成・差し替え

- 依頼のフラグ（`isBoss` / `isScenario` / `isPersistent` / `isTrouble` / `designatedPartyId`）で優先度と解決方法が変わる。
- 表示順は `questSort.ts` の優先度階層に従う。
- `QUEST_POOL` は `BASE_QUEST_POOL` と `EXTRA_QUEST_POOL` / `EXTRA_QUEST_POOL_V1_A` / `EXTRA_QUEST_POOL_V1_B` の合成。厄介ごとは `TROUBLE_QUEST_POOL` を別途使う。
- テンプレートの `successLogs` / `failureLogs` / `ongoingLogs` は各3本必須。
- 依頼は報酬 Gold / Prosperity / EXP に加え、`rewardMaterials`、`factionId` / `factionSpecial`、`fatigueCost`、`preferredArchetype`、`rewardEquipment` を持ちうる。
- `generateDailyQuestHand` は街レベル・パーティー・脅威・発展・完了シナリオ・ルート・クールダウン・勢力から手札を生成する。素材依頼、厄介ごと、指名依頼（`patron`）、シナリオ依頼などが注入される。
- 合成は最大 `MAX_QUESTS_PER_PARTY` 件。難度は「最大難度 + (枚数 - 1)」、日数（画面表記は週）は最大基本日数。
- `evaluateSynthesizedQuests` は属性一致、合成枚数、長期合成、装備、アーキタイプ相性、疲労・士気・絆などのコンディション、装備不足を成功率・報酬・リスクへ反映し、疲労・満足度の変動見込みも返す。
- ボスは `evaluateBossAssault` による総力戦用の別計算を使う。通常依頼の合成評価とは分かれている。
- 永続依頼は `PersistenceKind`（`patron` / `recurring` / `escalating`）で挙動が変わる。指名依頼は指定パーティー専用で、担当パーティーが去ると盤面から除去される。
- 厄介ごとは `isTrouble` の依頼。発見週は脅威警告のみで、翌週以降の放置で本格的に悪化する（詳細は `resolveDayDispatches`）。
- 依頼差し替えは通常依頼・厄介ごと（もみ消し費）・指名依頼（キャンセル料）で費用が異なる。通常差し替えは難易度★と属性を指定でき、同週内の回数で値上がりする。同属性初回無料などの価格は `getQuestSwapOptionPricing` を参照。
- `resolveDayDispatches` の結果で解決済み依頼タイトルはクールダウン入りし、`questCooldowns` に保存される。

### シナリオ進行（本線＋属性ルート）

- `CHAPTER_ONE`（街Lv.1）と `CHAPTER_TWO`（街Lv.2）は全ルート共通。各章は `requiredTownLevel`、`prerequisites`、`bossQuest` を持つ。
- 第2章クリア後、街Lv.3になると属性試練が提示される。最上位発展分野がしきい値に達したルート（または進行中の試練ルート）が対象（`ATTRIBUTE_TRIAL_THRESHOLD`, `ATTRIBUTE_TRIAL_UNLOCK_TOWN_LEVEL`）。
- `SCENARIO_ROUTES` は6属性それぞれに第3章〜第5章とエンディングを持つ。第3章ボスを討伐したルートが `scenarioRoute` として本筋に確定する。
- 前提任務の受注には、ギルド前提戦力（`computeGuildPrereqPower`）と週間隔（`PREREQ_INTERVAL_WEEKS`）などのゲートがある。ボスにも再挑戦間隔がある。
- `getScenarioProgress` は待機理由（街Lv、属性しきい値、前提戦力、前提間隔、ボス間隔）、次の任務・ボス、属性試練の提示、本線との切替可否を返す。
- シナリオ依頼は `scenarioKey` で識別し、`completedScenarioKeys` に保存する。第2章の旧キーは `LEGACY_CHAPTER_TWO_BOSS_KEYS` で互換判定する。
- 属性ボスキーは `ATTRIBUTE_CH3_BOSS_KEYS` / `ATTRIBUTE_CH3_PREREQ_KEYS` に集約されている。既存キーを改名しない。
- シナリオ依頼は永続依頼として盤面に残り、週送りで引き継がれる。ボスは `scenarioQuest` として別管理される。
- `getTutorialTip` は週数・パーティー・手札・ボス出現状況に応じたヒントを返す。

### ボス総力戦

- ボス出現中は `scenarioQuest?.isBoss` が真になる。
- `toggleBossAssaultCommit` は割当済みの通常依頼を机上へ戻し、調査割当を解除して総力戦コミット状態にする。
- コミット中は通常派遣できず、`launchBossAssaultNow`（または次の週へ）で `executeDayDispatch(true)` が走る。
- `resolveDayDispatches` は待機中の全パーティーを `evaluateBossAssault` で評価し、`BossAssaultReport` を返す。勝敗に応じてパーティーの負傷・全滅、ボス進行、敵襲・街被害が決まる。
- 放置・討伐失敗時は `bossApproachingEvents` / `enemyRaidEvents` として街への被害や脅威上昇が発生する。

### パーティー・装備・アーキタイプ・コンディション

- `AdventurerParty` は属性、アーキタイプ、レベル、経験値、人数、状態、遠征内容、メンバー、`fatigue` / `morale` / `bondLevel` / `satisfaction` を持つ。
- パーティー状態は `ready` / `injured` / `on_mission`。
- 最大レベルと必要経験値は `balance.ts` と `guildData.ts` のヘルパーで決まる。
- メンバーは `PartyMember` として保持され、6属性スロット（`EquipmentSlot`）に装備を持つ。`createMembersForParty` が初期メンバーと装備を生成する。
- 装備はクエストドロップ、ギルド支給品、商業組合特注品、冒険者連盟の遺物などから獲得する。形見（`isKeepsake`）は上書きできない。
- `getPartyEquipmentBonus` が装備戦力から成功率・ボス補正を算出し、`evaluateGearShortfallPenalty` が装備不足ペナルティを返す。
- アーキタイプは `ARCHETYPE_ORDER` の5種。`inferPartyArchetype` / `inferQuestArchetype` で未指定時に推定し、`getArchetypeMatchup` が一致・不利・中立を返す。
- コンディション補正は `getPartyConditionModifiers` に集約される。疲労・士気・絆・満足度は成功率やEXP、療養・離脱に影響する。
- 満足度が低いパーティーは離脱しうる（`getSatisfactionDepartureChance`）。離脱・契約解除・スカウトの詳細は `resolveDayDispatches` と `generateScoutCandidates` を参照。
- 契約解除には手切れ金がかかり、無償解除は評判ペナルティになる。

### 街・施設・勢力・調査

- 街の発展は6属性の `TownDevelopment` で管理し、繁栄度は合計。`getTownLevelFromProsperity` が街レベルを返す。
- `TOWN_STAGES` が各レベルの繁栄度しきい値、依頼難度上限、パーティー上限、ランクアップ報酬を持つ。
- 投資は属性分野ごと。費用は `getSectorInvestCost` などで決まり、ランクアップで祝金と繁栄度ボーナスが入る。
- 資材 `materials` を通貨として7施設を Lv.0〜`MAX_FACILITY_LEVEL` で拡張する。施設 ID は `smithy` / `armory` / `training` / `market` / `infirmary` / `tavern` / `onsen`。
  - 鍛冶工房・板金工房: 装備購入（商業組合と連動）
  - 訓練場: 有料訓練と待機成長（領主衛兵隊と連動）
  - 取得品市場: 資金で資材購入、週上限あり（冒険者連盟と連動）
  - 救護室・酒場・温泉: 治療費軽減・疲労上昇軽減・待機時の疲労回復
- 施設効果・解放条件・価格は `sevenAxesData.ts` の `getEquipmentShopPolicy` / `getTrainingPolicy` / `getMarketPolicy` / `getFacilityUpgradeCost` などに集約されている。
- 勢力は `merchants` / `lords` / `sanctuary` / `explorers` の4つ。`factions` に信用値（0〜100）を保持し、`getFactionTierLabel` で段階表示する。
- 勢力ごとに得意分野・恩恵・低信用時の罰則・対立勢力がある。友好以上で週1回の特別恩恵、親密で強化版や特注品・限定依頼が解放される（`FACTION_META`, `FACTION_FAVOR_META`）。
- `aidFaction` で寄付、`triggerFactionFavor` で週1恩恵。恩恵実行時は対立勢力の信用が下がる。
- 周辺調査は5地域（`old_highway` / `mist_woods` / `iron_quarry` / `sunken_ruins` / `ashen_ridge`）。`surveyAssignments` で待機パーティーを派遣し、`resolveDayDispatches` が進捗・危険度・資材・Gold・EXPを解決する。
- 調査地域の踏破状況はボス総力戦の情報ボーナスに影響する（`getSurveyIntelBossBonusPct`）。

### 評判・脅威・厄介ごと

- 評判はパーティーの雇用条件や週次ペナルティに影響する。`getReputationRank` がランク表示を返す。
- 脅威度は `getThreatStage` を通じて週次評判ペナルティ、金銭控除、維持費に影響する。
- 評判・脅威の境界値やペナルティ額は `gameLogic.ts` と `getThreatStage` を参照する。
- 厄介ごとは `isTrouble` の依頼で、`troubleThreatValue` と `hushCost` を持つ。放置・もみ消しの扱いは `resolveDayDispatches` と `executeQuestSwap` を参照。
- 敵襲は繁栄度を削り、街レベルを下げたり崩壊させたりする。
- ★4・★5の通常依頼（`isSiege`）は攻略ゲージ方式で、確率判定を行わず週ごとに確定で進捗する。対象判定は `isSiegeQuest`、週次計算は `evaluateSiegeWeek`、解決は `resolveDayDispatches` の攻略分岐、UI は `QuestStatusBadges` / `QuestParchment` / `QuestDetailModal` / `PartyAssignModal` / `PartyFanDeck` / `RoundSummaryModal`。関連ファイル: `src/data/balance.ts`、`src/utils/gameLogic.ts`、`src/components/`。

### セーブ

- localStorage キーは `frontier_guild_ledger_save_v1`、`SavedGameData.version` は `1`。
- `appVersion` を `MIN_COMPATIBLE_SAVE_VERSION` と semver 比較する。現在の `APP_SEMVER` は 2.3.0、`MIN_COMPATIBLE_SAVE_VERSION` は 2.3.0。2.2.1以前のセーブは攻略戦導入に伴い非互換として読み込み時に破棄される。
- `APP_SEMVER` は `package.json` の `version` と揃える。非互換な変更を入れたときだけ `MIN_COMPATIBLE_SAVE_VERSION` を上げる。
- `GAME_OVER` でセーブを削除する。
- `DISPATCH_ANIMATION` は `ROUND_SUMMARY` として保存する。
- 再開状態は `PLAYING` / `ROUND_SUMMARY` / `SUNRISE` / `VICTORY`。最終ボス制覇済みのセーブや `VICTORY` セーブは `PLAYING` として再開する。
- `loadSavedGame` は必須項目・範囲・`ROUND_SUMMARY` 時の `dayReport` を検証し、任意項目は既定値で補完する。
- 追加フィールドは `materials`, `facilities`, `factions`, `surveyRegions`, `surveyAssignments`, `scenarioRoute`, `activeScenarioTrack`, `questCooldowns`, `scenarioQuest`, `bossAssaultCommitted`, `weeklyMarketPurchased`, `nextPrereqEligibleWeek`, `nextBossEligibleWeek`, `factionFavorUsedWeek`, `sanctuaryWardUsedWeek`, `merchantDiscountTicket`, `freeSwapBonus`。
- ルートクリア記録は別キー `frontier_guild_ledger_cleared_routes_v1` に保存する（`loadClearedRoutes` / `saveClearedRoute`）。同じルートは最短クリア週数と最高繁栄度・評判をマージし、`clearSavedGame` では消えない。
- 新しい必須項目を増やす場合は `SavedGameData`、検証、復元、`App.tsx` の保存処理を同時に更新する。

## 6. よくある変更ガイド

| やりたいこと | 触る場所 | 追加で必要なこと |
| --- | --- | --- |
| 依頼テンプレートを追加 | `guildData.ts` の `BASE_QUEST_POOL`、`extraQuests*.ts`、厄介ごとは `troubleQuests.ts` | `QuestTemplate` の3種ログ各3本必須。type import の向きに注意 |
| バランスを調整 | `balance.ts`、`TOWN_STAGES`、`QUEST_POOL`、依頼テンプレート | `npm run sim:balance` で結果を確認 |
| シナリオ・ボス・ルートを追加 | `scenarioData.ts` | 章・ルート定義、`scenarioKey`、`ATTRIBUTE_CH3_*_KEYS`、`getScenarioProgress`、`isFinalBossCleared`、勝利時のクリア記録、旧キー互換を確認 |
| パーティー／スカウト／装備を調整 | `PARTY_TEMPLATES`、`HERO_PARTY_TEMPLATE`、`createStarterParties`、`equipmentData.ts`、`generateScoutCandidates` | 初期メンバーは `createMembersForParty`。メンバー・装備はセーブ対象 |
| アーキタイプや前提ゲートを調整 | `archetypeData.ts` | `inferPartyArchetype` / `getArchetypeMatchup` / `computeGuildPrereqPower` と一覧表示を確認 |
| 施設・勢力・調査を追加／調整 | `sevenAxesData.ts`、`types/game.ts`、`App.tsx`、`TownPanel` / `FacilityServiceModal` | `SavedGameData` と復元、`resolveDayDispatches` の週次処理を確認 |
| 新しいステートや資源を追加 | `types/game.ts` → `App.tsx` → `saveGame.ts` の `SavedGameData` と検証／復元 → ロジック → UI | 旧セーブ互換とクリア記録キーの扱いを確認 |
| UI を変更 | `components/game/*` とモーダル | `index.css` の `@theme`、`lg:` ブレークポイント、`MobileDock` / `MobileHud` / `SheetFrame`、週表記を確認 |
| 画像を差し替え | `public/game-assets/` の同名ファイル、または `visualAssets.ts` / `guildData.ts` のパス定義 | `public/game-assets/README.md` の命名規則に従う |
| ゲームルールを変更 | `gameLogic.ts` | `App.tsx` の週送り処理、`RoundSummaryModal` の表示、必要な `DayReport` フィールドを確認 |

## 7. 落とし穴・不変条件

- 数値を文書・コメントへ安易に複製しない。バランス値は変更頻度が高く、古い数値が残ると誤解を招く。
- `MAX_QUESTS_PER_PARTY` は現在 2（`guildData.ts` に一時上限のコメントあり）。UI・`PartyAssignModal`・`autoAssignQuests` の合成探索は定数に追従させ、3件前提をハードコードしない。
- 画面表記は「週」、内部名は `day` 系。名称の不一致を仕様変更と混同しない。
- `dealNextDayHand` の永続依頼引き継ぎ（ボス除外）、週次リセット、`questCooldowns` の整理、`factionFavorUsedWeek` などの週番号判定を壊さない。
- `getTownLevelFromProsperity` による通常進行と、敵襲による街レベルの低下・崩壊の分岐（`resolveDayDispatches` 後半）を壊さない。
- `loadSavedGame` の検証を緩めない。必須項目、数値範囲、`ROUND_SUMMARY` 時の `dayReport` を確認している。
- `ch5_final_boss` や `<route>_ch5_final_boss` などの `scenarioKey`、および `LEGACY_CHAPTER_TWO_BOSS_KEYS` は進行状況・セーブに直結する。既存キーを改名しない。
- 最終ボスの勝利判定は `isFinalBossCleared` を使い、`scenarioRoute` を渡す経路と渡さない経路の両方を確認する。
- ボス総力戦コミット中は通常派遣・調査派遣ができない。コミット時に戻した通常依頼と `scenarioQuest` の扱いを崩さない。
- クリア記録は `clearSavedGame` では消えない別キー。新規ゲーム開始時にも保持される前提で扱う。
- 画像は `public/game-assets/` の同名上書きで差し替える。`/game-assets/*` の参照形式を維持し、`vite.config.ts` の旧アセット用コピープラグインと `DISABLE_HMR` のコメントも削除しない。
- `balance.ts` の依存ゼロを維持する。依頼プールから `guildData` への import は `import type` に留める。
- モバイル対応（`MobileDock` / `MobileHud` / `SheetFrame`）と `lg:` ブレークポイントのレイアウトを確認する。
- バランスシミュレータは現行ロジックの一部のみを再現する簡易モデル（施設・勢力・調査・装備購入などは未再現）。UI や全システムの検証を `sim:balance` だけで完結させない。

## 8. 変更後の検証

- 文書・UI・型の変更: `npm run lint` と `npm run build`。
- バランスの変更: `npm run sim:balance` の結果を確認する。
- `sim:balance` は合成重視・安全重視・単発・放置・自動割当の複数ポリシーを実行する。街レベル到達週数、キャンペーンクリア状況、ポリシー間の差を見る。
- セーブ互換に触れた場合: 旧セーブの読み込み、新規開始、再開、ルートクリア記録の保持を確認する。
- ゲームルールを変えた場合: `PLAYING` → `DISPATCH_ANIMATION` → `ROUND_SUMMARY` → `SUNRISE` の週送り、週次リセット、ボス総力戦コミット、勝敗分岐を確認する。
- シナリオを変えた場合: 章の前提任務、属性試練ゲート、ボス出現、`VICTORY` とエンドレス継続、別ルート開始を確認する。
- UI を変えた場合: デスクトップとモバイルの両方で、モーダル・シート・`MobileDock`・施設サービスの表示を確認する。文言が「週」になっていることも確認する。

## 9. ドキュメント一覧

- `README.md`: 開発・デプロイ・依存更新・GitHub 初期設定。
- `AGENTS.md`: AI の入口。本ガイドへの誘導。
- `docs/ai-context.md`: 本ガイド。
- `public/game-assets/README.md`: 差し替え画像の命名規則と用途。

削除済みの旧 docs には触れない。
