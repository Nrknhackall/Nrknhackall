# プロフィールサイトの更新

本文は `content.js` の `files`、4作品の名前と概要は同じファイルの `projects` を編集します。検索、疑似ターミナル、エクスプローラーはこれらのデータを使います。GitHub のプロフィールに表示される紹介は `README.md` にあります。

## ローカルで確認

リポジトリのルートで `python -m http.server 8000 --bind 127.0.0.1` を実行し、[ローカルサイト](http://127.0.0.1:8000/) を開きます。ビルドは不要です。

- ファイル名を選ぶとタブが開きます。「表示」からコマンドを選べます。
- PC ではパネル境界をドラッグするか、Tab で境界に移動して矢印キーで調整します。
- スマホでは左端のエクスプローラーまたは検索を押します。
- 表示状態はブラウザ内に保存します。「表示」の「表示状態をリセット」で初期表示に戻せます。

## 公開

作業ブランチの変更を PR で確認し、必要なチェックと承認を経て `main` にマージします。既存の GitHub Pages は `main` のルートを公開します。Pages のデプロイ完了後、[公開サイト](https://nrknhackall.github.io/Nrknhackall/) と [Discord 連絡先の直接リンク](https://nrknhackall.github.io/Nrknhackall/#contact.md) を開き、本文・スタイル・ファイル切り替えを確認します。

配色は [Visual Studio Code の Dark Modern](https://github.com/microsoft/vscode/blob/main/extensions/theme-defaults/themes/dark_modern.json) を基準とし、アイコンはこのサイト用の SVG を使用しています。
