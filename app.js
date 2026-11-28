import { files } from "./content.js";

const $ = id => document.getElementById(id);
const paths = [...files.keys()];
const folders = [...new Set(paths.filter(path => path.includes("/")).map(path => path.split("/")[0]))];
const nameOf = path => path.split("/").pop();
const mobile = matchMedia("(max-width:680px)");
const storageKey = "nrkn-profile-v1";
const drawings = {
  search:"M16 16l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0",
  files:"M8 7V3h10l3 3v13h-4 M3 7h10l4 4v11H3z M12 7v5h5",
  terminal:"M2 4h20v16H2z M6 8l4 4-4 4 M13 16h5",
  close:"M6 6l12 12 M18 6L6 18", minus:"M5 12h14",square:"M5 5h14v14H5z",
  right:"M9 5l7 7-7 7",down:"M5 9l7 7 7-7",
  folder:"M2 6h8l2 3h10v11H2z",md:"M2 5h20v14H2z M5 15V9l3 3 3-3v6 M16 9v6m-2-2 2 2 2-2",
  external:"M13 4h7v7 M20 4L10 14 M10 6H4v14h14v-6",code:"M9 6l-6 6 6 6 M15 6l6 6-6 6"
};
function icon(key, cls="") {
  const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 24 24");
  svg.setAttribute("class","icon "+cls);
  svg.setAttribute("aria-hidden","true");
  const path = document.createElementNS(svg.namespaceURI,"path");
  path.setAttribute("d",drawings[key]);
  svg.append(path);
  return svg;
}
document.querySelectorAll("[data-icon]").forEach(node => node.replaceWith(icon(node.dataset.icon)));
function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
function button(label, action, cls) {
  const node = el("button",label,cls);
  node.onclick = action;
  return node;
}
function defaults() {
  return {tabs:["about.md"],active:"about.md",panel:"explorer",term:!mobile.matches,width:264,height:168,expanded:["root",...folders]};
}
const clamp = (n,min,max) => Math.min(max,Math.max(min,n));
function restore() {
  const base = defaults();
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (!Array.isArray(data?.tabs)) return base;
    const tabs = [...new Set(data.tabs.filter(path => files.has(path)))];
    if (!tabs.length && data.tabs.length) return base;
    base.tabs = tabs;
    base.active = tabs.includes(data.active) ? data.active : tabs[0] || null;
    if ([null,"explorer","search"].includes(data.panel)) base.panel = data.panel;
    if (typeof data.term === "boolean") base.term = data.term;
    if (Number.isFinite(data.width)) base.width = clamp(data.width,160,520);
    if (Number.isFinite(data.height)) base.height = clamp(data.height,80,520);
    if (Array.isArray(data.expanded)) base.expanded = data.expanded.filter(id => ["root",...folders].includes(id));
  } catch { /* Storage is optional. */ }
  return base;
}
let state = restore();
let drawer = false;
function save() { try {localStorage.setItem(storageKey,JSON.stringify(state));} catch { /* Private browsing. */ } }
function hashFile() {
  try { return decodeURIComponent(location.hash.slice(1)); } catch { return ""; }
}
function syncURL(method) {
  const hash = "#"+(state.active || "start");
  if (location.hash !== hash) history[method+"State"](null,"",hash);
}
function layout() {
  const visible = Boolean(state.panel) && (!mobile.matches || drawer);
  $("side").hidden = !visible;
  $("shade").hidden = !visible || !mobile.matches;
  $("explorer").hidden = state.panel !== "explorer";
  $("search").hidden = state.panel !== "search";
  $("sideTitle").textContent = state.panel === "search" ? "検索" : "エクスプローラー";
  $("terminal").hidden = !state.term;
  for (const [id,pressed] of [["explore",visible && state.panel==="explorer"],["find",visible && state.panel==="search"],["console",state.term]]) {
    $(id).setAttribute("aria-pressed",String(pressed));
  }
  document.body.style.setProperty("--side",state.width+"px");
  document.body.style.setProperty("--term",state.height+"px");
  for (const [id,value,min,max] of [["sideGrip",$("side").offsetWidth,160,Math.min(520,innerWidth*.42)],["termGrip",$("terminal").offsetHeight,80,Math.min(520,$("workspace").offsetHeight*(mobile.matches ? 0.34 : 0.42))]]) {
    $(id).setAttribute("aria-valuenow",Math.round(value));
    $(id).setAttribute("aria-valuemin",min);
    $(id).setAttribute("aria-valuemax",Math.round(max));
  }
}
function panel(kind, toggle=true) {
  const close = toggle && !$("side").hidden && state.panel === kind;
  state.panel = close ? null : kind;
  drawer = !close;
  layout(); save();
  if (!close && kind === "search") $("query").focus();
  if (close) $(kind === "search" ? "find" : "explore").focus();
}
function terminal() {
  state.term = !state.term;
  layout(); save();
  $(state.term ? "command" : "console").focus();
}
$("explore").onclick = () => panel("explorer");
$("find").onclick = () => panel("search");
$("shade").onclick = $("hideSide").onclick = () => panel(state.panel);
$("hideTerm").onclick = $("console").onclick = terminal;
mobile.onchange = () => {drawer=false;layout();};
window.addEventListener("resize",layout);

function toggleFolder(id) {
  state.expanded = state.expanded.includes(id) ? state.expanded.filter(key => key!==id) : [...state.expanded,id];
  renderTree(); save();
  (id==="root" ? $("root") : Array.from($("tree").querySelectorAll(".folder")).find(node=>node.dataset.folder===id))?.focus();
}
function folderButton(node,id,label) {
  const expanded = state.expanded.includes(id);
  node.setAttribute("aria-expanded",expanded);
  node.replaceChildren(icon(expanded?"down":"right"));
  if (id!=="root") node.append(icon("folder","folderIcon"));
  node.append(label);
  node.onclick = () => toggleFolder(id);
}
function fileRow(path,child) {
  const node = button("",()=>openFile(path),"file"+(child?" child":""));
  node.dataset.file = path;
  if (state.active===path) node.setAttribute("aria-current","page");
  node.append(icon("md","md"),nameOf(path));
  return node;
}
function renderTree() {
  folderButton($("root"),"root","NRKNHACKALL");
  const tree = $("tree");
  tree.replaceChildren();
  if (!state.expanded.includes("root")) return;
  const seen = new Set();
  for (const path of paths) {
    if (!path.includes("/")) {tree.append(fileRow(path,false));continue;}
    const folder = path.split("/")[0];
    if (!seen.has(folder)) {
      const node = el("button","","folder");
      node.dataset.folder = folder;
      folderButton(node,folder,folder);
      tree.append(node); seen.add(folder);
    }
    if (state.expanded.includes(folder)) tree.append(fileRow(path,true));
  }
}
function renderTabs() {
  $("tabs").replaceChildren();
  for (const path of state.tabs) {
    const active = path === state.active;
    const wrap = el("div","","tab"+(active?" active":""));
    const select = button("",()=>openFile(path));
    select.setAttribute("aria-pressed",active);
    select.append(icon("md","md"),nameOf(path));
    const close = button("",()=>closeFile(path));
    close.setAttribute("aria-label",nameOf(path)+" を閉じる");
    close.append(icon("close"));
    wrap.append(select,close); $("tabs").append(wrap);
  }
  $("tabs").querySelector(".active")?.scrollIntoView({block:"nearest",inline:"nearest"});
}
function fileLink(target, label, cls) {
  const link = el("a", label, cls);
  link.href = "#" + target;
  link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    openFile(target);
  };
  return link;
}
function renderDocument() {
  const doc = $("doc");
  const path = state.active;
  const file = files.get(path);
  doc.replaceChildren();
  $("reader").scrollTop = 0;
  $("crumb").replaceChildren("Nrknhackall");
  for (const part of path?.split("/") || []) {
    $("crumb").append(icon("right"));
    if (part === nameOf(path)) $("crumb").append(icon("md","md"));
    $("crumb").append(part);
  }
  $("status").textContent = path || "開始画面";
  document.title = (path || "開始画面")+" — Nrknhackall";
  if (!file) {
    doc.append(el("h1","ファイルを開く"),button("ファイルを選択",()=>showPalette("files")));
    return;
  }
  const title = el("h1",file.title);
  if (file.handle) title.append(el("small","/  "+file.handle));
  doc.append(title,el("p",file.intro,"intro"));
  if (file.service) {
    const [prefix,label,suffix,target] = file.service;
    doc.lastChild.append(el("br"), prefix, fileLink(target,label), suffix);
  }
  for (const line of file.paragraphs || []) doc.append(el("p",line));
  if (file.terms) {
    const list = el("dl");
    for (const [term,description] of file.terms) list.append(el("dt",term),el("dd",description));
    doc.append(list);
  }
  if (file.heading) doc.append(el("h2",file.heading));
  if (file.example) {
    const pre = el("pre");
    pre.append(el("code",file.example));
    doc.append(pre);
  }
  if (file.note) doc.append(el("p",file.note));
  for (const [label,url] of file.links || []) {
    const a = el("a",label,"external");
    a.href=url; a.append(icon("external")); a.target="_blank"; a.rel="noreferrer";
    doc.append(a);
  }
  for (const [heading,rows] of file.sections || []) {
    if (heading) doc.append(el("h2",heading));
    for (const [label,target] of rows) {
      const node = fileLink(target,"","docrow");
      node.append(el("strong",files.get(target).title),el("span",label));
      doc.append(node);
    }
  }
  if (file.related) {
    const links = el("div","","related");
    for (const [label,target] of file.related) links.append(fileLink(target,label));
    doc.append(links);
  }
  if (file.discord) {
    const feedback = el("p","","feedback");
    feedback.setAttribute("aria-live","polite");
    const copy = button("コピー",async ()=>{
      try {
        await navigator.clipboard.writeText(file.discord);
        feedback.textContent="コピーしました";
      } catch {feedback.textContent="コピーできませんでした。ユーザー名を選択してコピーしてください";}
    },"copy");
    const address = el("div","","address");
    address.append(el("code",file.discord),copy);
    doc.append(address,feedback);
  }
}
function render() {renderTree();renderTabs();renderDocument();layout();}
function openFile(path,method="push",focus=true) {
  if (!files.has(path)) return;
  if (!state.tabs.includes(path)) state.tabs.push(path);
  state.active=path;
  for (const folder of ["root",...path.split("/").slice(0,-1)]) {
    if (!state.expanded.includes(folder)) state.expanded.push(folder);
  }
  drawer=false; render(); syncURL(method); save();
  if (focus) $("doc").focus({preventScroll:true});
}
function closeFile(path) {
  const index=state.tabs.indexOf(path);
  state.tabs.splice(index,1);
  if (path!==state.active) {
    renderTabs();save();$("tabs").querySelector(".active button")?.focus();return;
  }
  const next=state.tabs[index] || state.tabs[index-1];
  if (next) openFile(next);
  else {state.active=null;render();syncURL("push");save();$("doc").querySelector("button").focus();}
}
function route() {
  const path=hashFile();
  if (files.has(path)) openFile(path,"replace",false);
  else if (path==="start") {state.active=null;state.tabs=[];render();save();}
  else {render();syncURL("replace");}
}
window.addEventListener("hashchange",route);
function plain(file) {
  return [file.title,file.handle,file.intro,file.service?.slice(0,3).join(""),...file.paragraphs || [],...(file.links || []).flat(),
    file.heading,file.example,file.note,...(file.terms || []).flat(),
    ...(file.sections || []).flat(3),...(file.related || []).flat(),file.discord].filter(Boolean).join("\n");
}
function results() {
  const query=$("query").value.trim().toLowerCase();
  $("results").replaceChildren();
  if (!query) return;
  for (const [path,file] of files) {
    const body=plain(file).replaceAll("\n"," ");
    const index=body.toLowerCase().indexOf(query);
    if (index<0 && !path.toLowerCase().includes(query)) continue;
    const node=button(path,()=>openFile(path),"result");
    const start=Math.max(0,index-12);
    node.append(el("small",(start?"…":"")+body.slice(start,start+58)));
    $("results").append(node);
  }
  if (!$("results").childElementCount) $("results").append(el("p","該当するファイルはありません。"));
}
const composing = e => e.isComposing || e.keyCode===229;
$("query").oninput=results;
$("query").onkeydown=e=>{
  if (e.key==="Enter" && !composing(e)) $("results").querySelector("button")?.click();
};


let paletteMode, returnFocus, selected, matches;
const actions = [
  ["サイト内検索へ移動",()=>panel("search",false)],
  ["エクスプローラーを開閉",()=>panel("explorer")],
  ["ターミナルを開閉",terminal],
  ["表示状態をリセット",()=>{
    state=defaults(); drawer=false; $("query").value=""; results();
    openFile("about.md");
  }]
];
function selectChoice(index) {
  if (!matches.length) return;
  selected=(index+matches.length)%matches.length;
  Array.from($("choices").children).forEach((node,i)=>{
    node.classList.toggle("current",i===selected);
    node.setAttribute("aria-selected",i===selected);
  });
  $("filter").setAttribute("aria-activedescendant","choice-"+selected);
  $("choices").children[selected].scrollIntoView({block:"nearest"});
}
function executeChoice(i) {
  $("palette").close();
  matches[i][1]();
  if (!["query","command"].includes(document.activeElement.id) && returnFocus?.isConnected) returnFocus.focus();
}
function listChoices() {
  const fileActions=paths.map(path=>["ファイルを開く　"+path,()=>openFile(path)]);
  const entries=paletteMode==="files" ? fileActions : [...actions,...fileActions];
  const term=$("filter").value.trim().toLowerCase();
  matches=entries.filter(([label])=>label.toLowerCase().includes(term));
  $("choices").replaceChildren(); $("filter").removeAttribute("aria-activedescendant");
  matches.forEach(([label],i)=>{
    const node=button(label,()=>executeChoice(i),"choice");
    node.id="choice-"+i;node.tabIndex=-1;node.setAttribute("role","option");
    $("choices").append(node);
  });
  if (!matches.length) $("choices").append(el("p","該当するコマンドはありません。"));
  selected=0; selectChoice(0);
}
function showPalette(mode) {
  returnFocus=document.activeElement;
  paletteMode=mode;
  $("filter").value="";
  $("palette").showModal(); listChoices(); $("filter").focus();
}
$("choices").setAttribute("role","listbox");
$("filter").setAttribute("role","combobox");
$("filter").setAttribute("aria-controls","choices");
$("filter").setAttribute("aria-expanded","true");
$("center").onclick=$("viewMenu").onclick=()=>showPalette("all");
$("fileMenu").onclick=()=>showPalette("files");
$("filter").oninput=listChoices;
$("palette").oncancel=()=>returnFocus?.focus();
$("palette").onkeydown=e=>{
  if (composing(e)) return;
  if (e.key==="ArrowDown" || e.key==="ArrowUp") {
    e.preventDefault();selectChoice(selected+(e.key==="ArrowDown"?1:-1));
  }
  if (e.key==="Enter" && matches.length) {e.preventDefault();executeChoice(selected);}
};
document.addEventListener("keydown",e=>{
  if (composing(e)) return;
  if (e.ctrlKey && e.shiftKey && e.code==="KeyP") {
    e.preventDefault(); if (!$("palette").open) showPalette("all");
  }
  if (e.key==="Escape" && !$("palette").open && mobile.matches && drawer) panel(state.panel);
});
const historyItems=[];
let cursor=0, draft="";
function run(line) {
  const [cmd,...args]=line.trim().split(/\s+/);
  const path=args.join(" ");
  const output=text=>$("log").append(el("div",text));
  output("profile › "+line);
  const aliases={about:"about.md",skills:"skills.md",contact:"contact.md"};
  if (cmd==="clear") $("log").replaceChildren();
  else if (cmd==="help") output("ls  ファイル一覧\ncat <file>  本文を表示\nopen <file>  タブで開く\nabout / skills / contact  各ファイルを開く\nprojects  制作物一覧\nclear  出力を消去");
  else if (cmd==="ls") output(paths.join("\n"));
  else if (cmd==="projects") output(paths.filter(p=>p.startsWith("projects/")).join("\n"));
  else if (Object.hasOwn(aliases,cmd)) openFile(aliases[cmd]);
  else if (cmd==="cat" || cmd==="open") {
    if (!files.has(path)) output("ファイルが見つかりません。ls でパスを確認してください。");
    else if (cmd==="cat") output(plain(files.get(path)));
    else openFile(path);
  } else output("不明なコマンドです。help で一覧を確認してください。");
}
$("command").onkeydown=e=>{
  if (composing(e) || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
  const input=e.target;
  if (e.key==="Enter" && input.value.trim()) {
    const line=input.value;historyItems.push(line);cursor=historyItems.length;draft="";
    input.value="";run(line); input.focus();$("shell").scrollTop=$("shell").scrollHeight;
  } else if (e.key==="ArrowUp" || e.key==="ArrowDown") {
    e.preventDefault();if (cursor===historyItems.length) draft=input.value;
    cursor=clamp(cursor+(e.key==="ArrowUp"?-1:1),0,historyItems.length);
    input.value=historyItems[cursor] ?? draft;input.setSelectionRange(input.value.length,input.value.length);
  }
};
function resizeGrip(id,field,axis,element,min,direction) {
  const grip=$(id);
  let start,initial;
  const measure=()=>axis==="clientX" ? element.offsetWidth : element.offsetHeight;
  function resize(value) {
    const max=Number(grip.getAttribute("aria-valuemax"));
    state[field]=clamp(value,Math.min(min,max),max);
    layout();
  }
  grip.onpointerdown=e=>{
    start=e[axis];initial=measure();grip.setPointerCapture(e.pointerId);e.preventDefault();
  };
  grip.onpointermove=e=>{
    if (grip.hasPointerCapture(e.pointerId)) resize(initial+(e[axis]-start)*direction);
  };
  grip.onlostpointercapture=save;
  grip.onkeydown=e=>{
    const keys=axis==="clientX"?["ArrowLeft","ArrowRight"]:["ArrowDown","ArrowUp"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();resize(measure()+(e.key===keys[0]?-16:16));save();
  };
}
resizeGrip("sideGrip","width","clientX",$("side"),160,1);
resizeGrip("termGrip","height","clientY",$("terminal"),80,-1);
route();
