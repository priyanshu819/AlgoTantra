import { useState } from "react";
import keywords from "./data/keywords.js";

const TOKEN = /(#.*$|\/\/ .*$)|("[^"\n]*"|'[^'\n]*')|\b(from|import|def|class|return|async|await|if|for|in|try|except|finally|raise|with|yield|as|not|or|is|None|True|False|const|new|throw|pass|assert)\b|(@[\w.]+)/gm;
function paint(src) {
  const out = []; let last = 0, m; TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(src))) {
    out.push(src.slice(last, m.index));
    out.push(<span key={m.index} className={m[1] ? "c" : m[2] ? "s" : m[3] ? "k" : "d"}>{m[0]}</span>);
    last = TOKEN.lastIndex;
  }
  out.push(src.slice(last)); return out;
}
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export function explain(src) {
  const clean = src.replace(/(^|\s)#.*$/gm, "$1");
  return keywords.map(k => [k, clean.search(new RegExp(`(?<![A-Za-z0-9_])${esc(k[0])}(?![A-Za-z0-9_])`))])
    .filter(([, at]) => at >= 0).sort((a, b) => a[1] - b[1]).map(([k]) => k);
}
export default function Code({ code: [label, src] }) {
  const [msg, setMsg] = useState("Copy");
  const copy = async () => { try { await navigator.clipboard.writeText(src); setMsg("Copied"); } catch { setMsg("Select to copy"); } setTimeout(() => setMsg("Copy"), 1500); };
  const words = explain(src);
  return <>
    <div className="code"><div className="bar"><span>{label}</span><button onClick={copy}>{msg}</button></div><pre><code>{label.startsWith("HTTP") ? src : paint(src)}</code></pre></div>
    {words.length > 0 && <details className="words" open><summary>Keywords in this code ({words.length})</summary>
      <div className="scroll"><table><thead><tr><th>Keyword</th><th>Meaning</th><th>Useful case</th></tr></thead>
        <tbody>{words.map(([k, m, u]) => <tr key={k}><td><code>{k}</code></td><td>{m}</td><td>{u}</td></tr>)}</tbody></table></div></details>}
  </>;
}
