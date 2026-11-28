const files = {
  "about.md": {
    path: "about.md",
    icon: "md",
    lines: [
      { type: "h1", text: "な" },
      { type: "p", text: "個人で小さなツールを作っています。" },
      { type: "p", text: "作ったものやコードはGitHubに置いています。" },
      { type: "blank" },
      { type: "h2", text: "GitHub" },
      { type: "link", text: "github.com/Nrknhackall", href: "https://github.com/Nrknhackall" },
      { type: "blank" },
      { type: "muted", text: "左のファイルから、プロジェクトを選べます。" }
    ]
  },
  "ops-canvas.md": {
    path: "projects/ops-canvas.md", icon: "md", lines: [
      {type:"h1",text:"ops-canvas"},{type:"p",text:"インシデント対応の記録とタイムライン。"},
      {type:"p",text:"初動から振り返りまでをひとつの流れで扱います。"},{type:"blank"},
      {type:"h2",text:"メモ"},{type:"li",text:"状態の変更や対応内容を、あとから追える形で記録。"},
      {type:"li",text:"ワークスペースごとのデータ境界を検証。"},{type:"blank"},
      {type:"link",text:"リポジトリを開く",href:"https://github.com/Nrknhackall/ops-canvas"}
    ]
  },
  "webhook-relay.md": {
    path: "projects/webhook-relay.md", icon: "md", lines: [
      {type:"h1",text:"webhook-relay"},{type:"p",text:"Webhookの署名検証、再送、配信履歴を扱うリレー。"},
      {type:"blank"},{type:"h2",text:"メモ"},{type:"li",text:"HMAC-SHA256署名。"},
      {type:"li",text:"冪等性キー、指数バックオフ、デッドレター。"},
      {type:"blank"},{type:"code",text:"Go · PostgreSQL"},{type:"blank"},
      {type:"link",text:"リポジトリを開く",href:"https://github.com/Nrknhackall/webhook-relay"}
    ]
  },
  "trace-lens.md": {
    path: "projects/trace-lens.md", icon: "md", lines: [
      {type:"h1",text:"trace-lens"},{type:"p",text:"ログやメトリクスを受け取り、サービスごとの状態を返すAPI。"},
      {type:"blank"},{type:"h2",text:"メモ"},{type:"li",text:"イベントを受け付け、サービス単位で集計。"},
      {type:"li",text:"エラー率やレイテンシの概要を返す。"},
      {type:"blank"},{type:"code",text:"TypeScript · Fastify"},{type:"blank"},
      {type:"link",text:"リポジトリを開く",href:"https://github.com/Nrknhackall/trace-lens"}
    ]
  },
  "shift-optimizer.md": {
    path: "projects/shift-optimizer.md", icon: "md", lines: [
      {type:"h1",text:"shift-optimizer"},{type:"p",text:"勤務希望や必要な条件から、シフト案を作るツール。"},
      {type:"blank"},{type:"h2",text:"メモ"},{type:"li",text:"ハード制約とソフト制約を分けて扱う。"},
      {type:"li",text:"同じ入力とseedから同じ結果を生成。"},
      {type:"blank"},{type:"code",text:"TypeScript · Fastify"},{type:"blank"},
      {type:"link",text:"リポジトリを開く",href:"https://github.com/Nrknhackall/shift-optimizer"}
    ]
  },
  "links.md": {
    path: "links.md", icon: "md", lines: [
      {type:"h1",text:"links"},{type:"blank"},{type:"h2",text:"GitHub"},
      {type:"link",text:"プロフィール",href:"https://github.com/Nrknhackall"},
      {type:"link",text:"すべてのリポジトリ",href:"https://github.com/Nrknhackall?tab=repositories"},
      {type:"blank"},{type:"muted",text:"連絡先などは、プロフィールに載せているものを使ってください。"}
    ]
  }
};

const tree = document.getElementById("file-tree");
const tabs = document.getElementById("tabs");
const breadcrumbs = document.getElementById("breadcrumbs");
const documentPane = document.getElementById("document");
const lineCount = document.getElementById("line-count");
let activeFile = "about.md";
let rootExpanded = true;
let projectsExpanded = true;

function makeTreeRow(name, fileKey, depth=0) {
  const row=document.createElement("button");
  row.type="button"; row.className="tree-file"+(fileKey===activeFile?" selected":""); row.dataset.file=fileKey;
  row.style.paddingLeft=`${depth===0?12:20}px`;
  const icon=document.createElement("span");icon.className="file-icon md";icon.textContent="M";
  const label=document.createElement("span");label.textContent=name;
  row.append(icon,label);row.addEventListener("click",()=>openFile(fileKey));return row;
}
function renderTree(){
  tree.replaceChildren();
  if(!rootExpanded)return;
  tree.append(makeTreeRow("about.md","about.md",0));
  const folder=document.createElement("button");folder.type="button";folder.className="folder-row";folder.innerHTML=`<span class="chevron">${projectsExpanded?"⌄":"›"}</span><span class="file-icon">▾</span><span>projects</span>`;
  folder.addEventListener("click",()=>{projectsExpanded=!projectsExpanded;renderTree();});tree.append(folder);
  if(projectsExpanded){const group=document.createElement("div");group.className="tree-folder";group.append(makeTreeRow("ops-canvas.md","ops-canvas.md"),makeTreeRow("webhook-relay.md","webhook-relay.md"),makeTreeRow("trace-lens.md","trace-lens.md"),makeTreeRow("shift-optimizer.md","shift-optimizer.md"));tree.append(group);}
  tree.append(makeTreeRow("links.md","links.md",0));
}
function renderLine(line,index){
  const row=document.createElement("div");row.className="doc-line";
  const number=document.createElement("span");number.className="line-no";number.textContent=String(index+1);row.append(number);
  let content;
  if(line.type==="blank"){content=document.createElement("span");content.className="line-content";content.innerHTML="&nbsp;";}
  else if(line.type==="link"){content=document.createElement("div");content.className="line-content";const a=document.createElement("a");a.className="doc-link";a.href=line.href;a.target="_blank";a.rel="noreferrer";a.textContent=line.text;content.append(a);}
  else if(line.type==="li"){content=document.createElement("ul");content.className="line-content doc-list";const li=document.createElement("li");li.textContent=line.text;content.append(li);}
  else{content=document.createElement(line.type==="h1"?"h1":line.type==="h2"?"h2":"p");content.className=`line-content doc-${line.type}`;content.textContent=line.text;}
  row.append(content);return row;
}
function openFile(key){
  if(!files[key])return;activeFile=key;const file=files[key];
  tabs.replaceChildren();const tab=document.createElement("div");tab.className="tab active";
  const icon=document.createElement("span");icon.className="file-icon md";icon.textContent="M";
  const name=document.createElement("span");name.className="tab-name";name.textContent=key;
  const close=document.createElement("span");close.className="tab-close";close.textContent="×";close.setAttribute("aria-hidden","true");tab.append(icon,name,close);tabs.append(tab);
  breadcrumbs.replaceChildren();for(const part of ["NRKNHACKALL",...file.path.split("/")]){if(breadcrumbs.childNodes.length){const sep=document.createElement("span");sep.className="crumb-separator";sep.textContent="›";breadcrumbs.append(sep);}const item=document.createElement("span");item.textContent=part;breadcrumbs.append(item);}
  documentPane.replaceChildren(...file.lines.map(renderLine));lineCount.textContent=`Ln ${file.lines.length}, Col 1`;renderTree();
}
document.getElementById("root-toggle").addEventListener("click",()=>{rootExpanded=!rootExpanded;document.getElementById("root-toggle").setAttribute("aria-expanded",String(rootExpanded));document.querySelector("#root-toggle .chevron").textContent=rootExpanded?"⌄":"›";renderTree();});
renderTree();openFile(activeFile);

