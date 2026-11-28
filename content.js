// 本文、外部リンク、ファイル間の案内はこのファイルで編集します。
const github = "https://github.com/Nrknhackall";
const projects = [
  ["ops-canvas", "インシデント対応の記録", "初動から振り返りまで、状態の変更と対応内容をタイムラインで追えます。"],
  ["webhook-relay", "Webhook の配信", "署名検証、再送、配信履歴を扱うリレーです。配信に失敗したイベントも追跡できます。"],
  ["trace-lens", "ログとメトリクスの集計", "イベントをサービス単位で集計し、エラー率やレイテンシの概要を返す API です。"],
  ["shift-optimizer", "シフト案の作成", "勤務希望と必要な条件からシフト案を作ります。同じ入力と seed から同じ案を生成できます。"]
];
export const files = new Map([
  ["about.md", {title:"な", handle:"Nrknhackall", intro:"個人で小さなツールを作っています。作ったものやコードは GitHub に置いています。", links:[["github.com/Nrknhackall", github]], sections:[
    ["制作物", projects.map(([name, summary]) => [summary, "projects/" + name + ".md"])],
    ["活動と連絡先", [["できること","skills.md"],["個人開発とサーバー運営","activity.md"],["Cauliflower Network","services/cauliflower-network.md"],["Discord","contact.md"]]]
  ]}],
  ["skills.md",{title:"できること",intro:"開発や運用で使う小さなツールを作っています。", paragraphs:["個人ツール・Web アプリの制作、Discord BOT の開発、ゲームサーバーの構築・運用に取り組んでいます。"],sections:[["関連ファイル",[["活動内容","activity.md"]]]]}],
  ["activity.md",{title:"活動",intro:"個人でツールや Web アプリ、Discord BOT を開発しています。",paragraphs:["Cauliflower Network では、ゲームサーバーの構築と日々の運用を行っています。"],sections:[["運営サービス",[["Cauliflower Network","services/cauliflower-network.md"]]]]}],
  ...projects.map(([name, summary, detail]) => ["projects/"+name+".md",{title:name,intro:summary+"。",paragraphs:[detail],links:[["GitHub でコードを見る",github+"/"+name]]}]),
  ["services/cauliflower-network.md",{title:"Cauliflower Network",intro:"ゲームサーバーを提供・運営しています。",links:[["公式サイトを見る","https://www.cauliflowernetwork.jp/"]]}],
  ["contact.md",{title:"連絡先",intro:"ご連絡は Discord でお願いします。",discord:"n_r_k_n_main"}]
]);
