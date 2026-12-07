# nginx コンテナによるローカルホスティング（2026-12-07）

## 目的

Vite/React 製の静的 SPA を nginx コンテナで配信し、この Windows 環境では `http://localhost:20080/` で確認できるようにする。Cloudflare へのデプロイ経路（GitHub 連携）は変更しない。

## 構成

- `.kilo/docker/Dockerfile`: Node 22 で `vite build` し、nginx:1.27-alpine に `dist/` をコピーするマルチステージ構成
- `.kilo/docker/nginx.conf`: SPA フォールバック、gzip、`index.html` の no-cache 設定
- `.kilo/docker/compose.yaml`: 標準 Docker Compose 用（この環境の `wslc` には compose サブコマンドがない）
- `.dockerignore`: ビルドコンテキストのルートに配置。`node_modules` / `dist` / `.git` などを除外し、`.kilo/docker/nginx.conf` だけを含める
- `index.html`: Vite の要件によりリポジトリ直下に配置

`.kilo/` は `.gitignore` 対象のため、Docker 関連ファイルは GitHub / Cloudflare には送信されない。`.dockerignore` は未追跡で、コミットしても Cloudflare のビルドには影響しない。

## esbuild のバージョン

`package.json` の `esbuild` は `^0.28.0` とする。

- Vite 8.4.1 の `peerOptional` は `esbuild@^0.27.0 || ^0.28.0`
- 元の `^0.25.0` では npm の ERESOLVE（peer 依存衝突）になる
- `^0.28.0` は 0.28 系（現在は 0.28.2）を許容し、`--legacy-peer-deps` を不要にする

Dockerfile では通常の `npm install --no-audit --no-fund` を使用する。

## ビルドと起動

この環境では Docker ではなく `wslc` を使用する。

```powershell
wslc build -f .kilo/docker/Dockerfile -t game-guild-ledger:local .
wslc stop game-guild-ledger
wslc remove game-guild-ledger
wslc run -d --name game-guild-ledger -p 20080:80 --restart always game-guild-ledger:local
```

- `wslc` の `--restart` は `no` または `always` のみ対応
- 公開範囲は `127.0.0.1:20080`（ホストのみ）
- `wslc compose` は存在しないため、`compose.yaml` は標準 Docker Compose 環境用

停止:

```powershell
wslc stop game-guild-ledger
```

## 確認

```powershell
wslc ps
wslc logs game-guild-ledger
Invoke-WebRequest -UseBasicParsing -Uri http://127.0.0.1:20080/ -Method Head
```

確認項目:

- `http://localhost:20080/` が 200
- `/assets/index-*.js` が 200
- `/ogp.jpg` が 200
- `/src/assets/images/guild_desk_surface_1796436749584.jpg` が 200
- `/foo` などの未知パスで `index.html` が返る（SPA フォールバック）
- `wslc logs` に nginx の起動エラーがない

## スコープ外

- HTTPS、ドメイン、リバースプロキシ
- Cloudflare Workers のデプロイ設定や canonical / OGP URL の変更
- CI/CD、レジストリへの push
- `package-lock.json` の導入
