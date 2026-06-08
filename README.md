# 三目並べゲーム

React + TypeScript + Viteで作成した、CPU対戦型の三目並べゲームです。

## 主な機能

- 人間（○）とCPU（×）の対戦
- 勝てる手や相手の勝利を防ぐ手を選ぶCPU
- 先攻・後攻の選択と自動切り替え
- 勝ちラインのハイライト
- 勝敗数の記録
- LocalStorageによるスコア保存

## 必要なもの

- Node.js
- npm
- GitHubアカウント
- Vercelアカウント

## ローカルで動かす

ターミナルでこのプロジェクトのフォルダを開き、次のコマンドを順番に実行します。

```bash
npm install
npm run dev
```

ターミナルに表示されたURL（通常は `http://localhost:5173/`）をブラウザで開きます。

開発サーバーを終了するときは、ターミナルで `Ctrl + C` を押します。

## 本番用にビルドする

```bash
npm run build
```

成功すると、公開用ファイルが `dist` フォルダに作成されます。

作成したファイルをローカルで確認する場合は、次を実行します。

```bash
npm run preview
```

## GitHubへアップロードする

### 方法1: GitHubのWeb画面を使う

Gitコマンドを使わない初心者向けの方法です。

1. [GitHub](https://github.com/)へログインします。
2. 画面右上の `+` から `New repository` を選びます。
3. Repository nameに `tic-tac-toe-game` と入力します。
4. Publicを選び、`Create repository` を押します。
5. 作成したリポジトリで `uploading an existing file` を選びます。
6. このプロジェクトのファイルをアップロードします。
7. `Commit changes` を押します。

`node_modules` と `dist` はアップロードしません。これらは `.gitignore` にも登録されています。

### 方法2: Gitコマンドを使う

Gitがインストールされている場合は、プロジェクトのフォルダで次を実行します。

macOSでGitが使えない場合は、先に次のコマンドでCommand Line Toolsをインストールします。

```bash
xcode-select --install
```

インストール後、ターミナルを開き直してから次を実行してください。

```bash
git init
git add .
git commit -m "Create tic-tac-toe game"
git branch -M main
git remote add origin https://github.com/あなたのユーザー名/tic-tac-toe-game.git
git push -u origin main
```

`あなたのユーザー名` は自分のGitHubユーザー名に置き換えてください。

## Vercelで公開する

1. [Vercel](https://vercel.com/)へアクセスします。
2. `Continue with GitHub` を選んでログインします。
3. `Add New...` から `Project` を選びます。
4. GitHubへアップロードした `tic-tac-toe-game` を選び、`Import` を押します。
5. Framework Presetが `Vite` になっていることを確認します。
6. Build Commandが `npm run build` になっていることを確認します。
7. Output Directoryが `dist` になっていることを確認します。
8. `Deploy` を押します。

公開が完了すると、`https://プロジェクト名.vercel.app` のようなURLが発行されます。このURLは外部の人も閲覧できます。

GitHubへ新しい変更をアップロードすると、Vercelが自動的に再ビルドして公開内容を更新します。

## スコア保存について

スコアはブラウザのLocalStorageに保存されます。そのため、同じブラウザではページを更新しても残りますが、別の人や別の端末とは共有されません。

## 秘密情報について

このアプリは外部APIを使用していないため、APIキーやパスワードの設定は不要です。

今後APIキーを使う場合は、コードへ直接書かず `.env.local` などに保存してください。`.env.local` はGitHubへアップロードしないでください。
