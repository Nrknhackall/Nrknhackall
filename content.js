// 本文とリンクの編集元。制作物の概要は about.md の索引でも使います。
const github = "https://github.com/Nrknhackall";
const projects = {
  "ops-canvas": {
    summary: "インシデントの対応記録",
    intro: "障害対応中に、誰が何を確認したかを書き残すための API です。",
    paragraphs: ["インシデントには担当者と重要度を設定し、調査メモはタイムラインに追記します。各メモには書いた人と時刻が残ります。"],
    heading: "記録の分け方",
    note: "読み書きの単位はワークスペースです。X-Workspace-Id で対象を指定し、別のワークスペースの記録は取得できないようにしています。"
  },
  "webhook-relay": {
    summary: "Webhook の重複受付を防ぐ",
    intro: "同じイベントが二度届いたらどう扱うか。Go で書いた Webhook 受付 API で、その動きを試せます。",
    example: "POST /v1/messages\nIdempotency-Key: order-42",
    note: "このキーでもう一度リクエストすると、最初の配信記録を返します。記録はメモリに保持し、手動の replay で状態を PENDING に戻せます。"
  },
  "trace-lens": {
    summary: "サービスごとのエラー率と応答時間",
    intro: "ログ・メトリクス・トレースを受け取り、サービスごとに集計する API です。",
    heading: "エラーを絞り込む",
    example: "GET /v1/events?service=checkout&level=error",
    note: "一覧で個々のイベントを追えます。全体を見たいときは /v1/services でエラー率と処理時間の p95 を取得できます。処理時間のないイベントは p95 の計算から外しています。"
  },
  "shift-optimizer": {
    summary: "勤務日の条件からシフト案を作る",
    intro: "シフトごとに、勤務できる日と必要なスキルが合う人を探します。",
    paragraphs: ["候補が複数いるときは seed とシフトの順番で担当を選びます。同じ入力で割り当てを再現できるので、条件を変えたときの差を追えます。"],
    note: "候補がいない枠は空けたままにし、結果に対象のシフト ID と理由を添えます。"
  }
};
const projectFile = name => "projects/" + name + ".md";
export const files = new Map([
  ["about.md", {
    title: "な", handle: "Nrknhackall",
    intro: "個人で小さな Web アプリや Discord BOT を作っています。",
    service: ["ゲームサーバーは ", "Cauliflower Network", " で運営しています。", "services/cauliflower-network.md"],
    links: [["GitHub プロフィール", github]],
    sections: [["作ったもの", Object.entries(projects).map(([name, project]) => [project.summary, projectFile(name)])]],
    related: [["使っている技術","skills.md"],["活動メモ","activity.md"],["Discord 連絡先","contact.md"]]
  }],
  ["skills.md", {
    title: "使っている技術",
    intro: "普段書いているコードと、そこで使っている言語やライブラリです。",
    terms: [
      ["TypeScript / Fastify", "trace-lens のイベント受付と集計 API に使っています。受信データは Zod で検証します。"],
      ["Go", "webhook-relay の HTTP ハンドラーは標準ライブラリの net/http で書いています。"],
      ["HTML / CSS / JavaScript", "このサイトのファイルツリーやタブも JavaScript で組んでいます。GitHub Pages でそのまま配信できる構成です。"]
    ]
  }],
  ["activity.md", {
    title: "活動メモ",
    intro: "コードを公開しているものは、開発や運用の途中で使う道具が中心です。インシデントの記録や、ログを後から調べるための API などがあります。",
    related: [["対応記録の実装",projectFile("ops-canvas")],["ログの集計",projectFile("trace-lens")]],
    heading: "ゲームサーバーの運営",
    note: "サーバーの構築から、公開後の運用まで担当しています。",
    sections: [["", [["ゲームサーバーの提供・運営","services/cauliflower-network.md"]]]]
  }],
  ...Object.entries(projects).map(([title, project]) => [projectFile(title), {
    title, ...project, links: [["GitHub で実装を読む", github + "/" + title]]
  }]),
  ["services/cauliflower-network.md",{
    title:"Cauliflower Network", intro:"ゲームサーバーを提供しています。サービスの案内は公式サイトにまとめています。",
    links:[["www.cauliflowernetwork.jp","https://www.cauliflowernetwork.jp/"]]
  }],
  ["contact.md",{title:"Discord",intro:"連絡はこちらのユーザー名までお願いします。",discord:"n_r_k_n_main"}]
]);
