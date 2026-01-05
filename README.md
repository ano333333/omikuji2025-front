# おみくじ2025 フロントエンド

LLMを使った新年おみくじシステムのフロントエンドアプリケーション

## 概要

このアプリケーションは、ユーザーがメッセージを入力すると、バックエンドAPIを通じてLLMがおみくじの結果を生成するWebアプリケーションです。キュー方式でリクエストを処理し、生成中の状態をリアルタイムで表示します。

## 技術スタック

- **React 19.2.0** - UIライブラリ
- **TypeScript 5.9.3** - 型安全な開発
- **Vite 7.2.4** - 高速なビルドツール
- **Tailwind CSS 4.1.18** - ユーティリティファーストCSSフレームワーク
- **Radix UI** - アクセシブルなUIコンポーネント
- **pnpm** - パッケージマネージャー

## リポジトリ構成

```
omikuji2025-front/
├── src/
│   ├── api/               # API通信層
│   │   ├── interface.ts           # APIインターフェース定義
│   │   ├── types.ts               # API型定義
│   │   ├── omikuji-reservation-api.ts      # 本番用API実装
│   │   ├── omikuji-reservation-api-mock.ts # モック用API実装
│   │   ├── factory.ts             # API実装の切り替え
│   │   └── index.ts               # エクスポート
│   ├── state/             # ステートマシン実装
│   │   ├── types.ts               # ステート型定義
│   │   ├── AppStateMachine.ts     # ステートマシン本体
│   │   ├── InitialState.ts        # 初期状態
│   │   ├── WaitingState.ts        # キュー待ち状態
│   │   ├── GeneratingState.ts     # 生成中状態
│   │   ├── CompletedState.ts      # 完了状態
│   │   ├── ErrorState.ts          # エラー状態
│   │   └── index.ts               # エクスポート
│   ├── components/        # Reactコンポーネント
│   │   ├── ui/                    # 共通UIコンポーネント (shadcn/ui)
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   └── textarea.tsx
│   │   └── miko-animation.tsx     # 巫女さんアニメーション
│   ├── lib/               # ユーティリティ関数
│   │   └── utils.ts               # cn()など
│   ├── App.tsx            # メインアプリケーション
│   └── main.tsx           # エントリーポイント
├── public/                # 静的アセット（画像など）
├── docs/                  # ドキュメント
│   └── api-specification.md       # API仕様書
├── flake.nix              # Nix開発環境設定
├── package.json           # 依存関係
├── vite.config.ts         # Viteビルド設定
├── tsconfig.json          # TypeScript設定
└── tailwind.config.js     # Tailwind CSS設定
```

## アーキテクチャ

### ステートマシンパターン

アプリケーションの状態管理には**ステートパターン**を採用しています。これにより、複雑な状態遷移を明確に定義し、各状態での振る舞いを分離しています。

#### 状態遷移フロー

```
Initial → Waiting → Generating → Completed
                              → Error
```

各状態クラスは以下の責務を持ちます：

- **InitialState**: 初期状態。ユーザー入力を受け付け、送信可能
- **WaitingState**: キュー待ち状態。待ち人数を表示
- **GeneratingState**: LLM生成中。進行中メッセージを表示
- **CompletedState**: 生成完了。おみくじ結果を表示
- **ErrorState**: エラー発生。エラーメッセージを表示

### API通信層

API通信は`src/api/`配下で抽象化されています：

- **interface.ts**: `IOmikujiReservationApi`インターフェース定義
- **factory.ts**: 環境変数に応じて本番実装/モック実装を切り替え
- **omikuji-reservation-api.ts**: 実際のバックエンドAPIと通信
- **omikuji-reservation-api-mock.ts**: 開発用モック実装

環境変数`VITE_USE_MOCK_API=true`を設定することで、モックAPIに切り替え可能です。

### コンポーネント構成

- **App.tsx**: メインコンポーネント。ステートマシンを保持し、UIをレンダリング
- **miko-animation.tsx**: 状態に応じた巫女さんのアニメーション表示
- **components/ui/**: shadcn/uiベースの再利用可能なUIコンポーネント

## Nixの取り扱い

このプロジェクトは**Nix Flakes**を使用した開発環境セットアップをサポートしています。

### Nixとは

Nixは再現可能な開発環境を構築するためのパッケージマネージャーです。チーム全員が同じバージョンのツールを使用できることを保証します。

### 開発環境のセットアップ

#### 1. Nixのインストール

Nixがインストールされていない場合：

```bash
# Nix (with flakes enabled)をインストール
curl --proto '=https' --tlsv1.2 -sSf -L https://install.determinate.systems/nix | sh -s -- install
```

#### 2. 開発シェルに入る

```bash
nix develop
```

これにより、以下がインストールされた開発環境に入ります：

- Node.js 22
- pnpm (パッケージマネージャー)

#### 3. direnvを使った自動環境切り替え (オプション)

direnvをインストールすると、ディレクトリに入るだけで自動的に開発環境が有効化されます：

```bash
# direnvのインストール (macOS)
brew install direnv

# シェル設定に追加 (bash/zsh)
echo 'eval "$(direnv hook bash)"' >> ~/.bashrc  # bashの場合
echo 'eval "$(direnv hook zsh)"' >> ~/.zshrc   # zshの場合

# プロジェクトディレクトリで
direnv allow
```

以降、このディレクトリに入ると自動的に`nix develop`が実行されます。

### Nixを使わない場合

Nixを使わない場合は、以下を手動でインストールしてください：

- Node.js 22以上
- pnpm

```bash
# Node.jsのインストール (例: nvm使用)
nvm install 22
nvm use 22

# pnpmのインストール
npm install -g pnpm
```

## セットアップ

### 依存関係のインストール

```bash
pnpm install
```

### 環境変数の設定

`.env.example`をコピーして`.env`を作成：

```bash
cp .env.example .env
```

環境変数：

```env
# API Base URL
VITE_API_BASE_URL=http://localhost:8080

# モックAPIを使用する場合
VITE_USE_MOCK_API=true
```

## 開発

### 開発サーバーの起動

```bash
pnpm run dev
```

ブラウザで http://localhost:5173 を開きます。

### ビルド

```bash
pnpm run build
```

ビルド成果物は`dist/`ディレクトリに出力されます。

### リント

```bash
pnpm run lint
```

### プレビュー

ビルド後のアプリケーションをプレビュー：

```bash
pnpm run preview
```

## API仕様

詳細なAPI仕様は[docs/api-specification.md](./docs/api-specification.md)を参照してください。

### エンドポイント概要

- `POST /api/reservation` - おみくじ予約を作成
- `GET /reservation/:uuid` - 予約の状態を取得（ポーリング）

## デプロイ

### 本番ビルド

```bash
# 本番用環境変数を設定
cp .env.production.example .env.production

# ビルド
pnpm run build
```

`dist/`ディレクトリの内容を静的ホスティングサービスにデプロイしてください。

### 対応プラットフォーム

- Vercel
- Netlify
- GitHub Pages
- AWS S3 + CloudFront
- など、静的サイトホスティング全般

## ライセンス

このプロジェクトはプライベートリポジトリです。
