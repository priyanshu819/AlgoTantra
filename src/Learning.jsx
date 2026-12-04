import { useEffect, useState, Fragment } from "react";
import a from "./data/part1.js";
import b from "./data/part2.js";
import extra from "./data/extra.js";
import Code from "./Code.jsx";
import { load, save } from "./store.js";
export const chapters = [...a, ...b];

function Diagram({ d }) {
  return <figure><figcaption>{d.title}</figcaption><ol className="flow">{d.flow.map(([t, n], i) =>
    <Fragment key={t}>{i > 0 && <li className="arrow" aria-hidden="true">{d.branch && i === 3 ? "or" : "→"}</li>}<li className="node"><b>{t}</b><small>{n}</small></li></Fragment>)}</ol></figure>;
}
const Table = ({ rows: [head, ...body] }) => <div className="scroll"><table><thead><tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead><tbody>{body.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>;

export default function Learning({ i }) {
  const [done, setDone] = useState(() => load("done", []));
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [i]);
  useEffect(() => save("done", done), [done]);
  const ch = chapters[i], isDone = done.includes(i);
  const hits = chapters.map((c, n) => [c, n]).filter(([c]) => JSON.stringify(c).toLowerCase().includes(q.toLowerCase()));
  return <div className="app">
    <aside className={open ? "open" : ""}>
      <div className="brand">Learn <em>FastAPI</em></div>
      <button className="menu" aria-expanded={open} onClick={() => setOpen(!open)}>Chapters</button>
      <div className="side">
        <input type="search" placeholder="Search chapters" aria-label="Search chapters" value={q} onChange={e => setQ(e.target.value)} />
        <div className="meter"><span style={{ width: `${done.length / chapters.length * 100}%` }} /></div>
        <p className="count">{done.length} of {chapters.length} completed</p>
        <nav>{hits.map(([c, n]) => <a key={n} href={`#ch${n + 1}`} onClick={() => setOpen(false)} className={n === i ? "on" : ""}><i>{done.includes(n) ? "✓" : n + 1}</i>{c.title}</a>)}{!hits.length && <p>No match.</p>}</nav>
      </div>
    </aside>
    <article key={i}>
      <p className="eyebrow">Chapter {i + 1} of {chapters.length}</p>
      <h1>{ch.title}</h1><p className="lead">{ch.lead}</p>
      <Diagram d={ch.diagram} />
      {ch.sections.map(s => <section key={s.h}><h2>{s.h}</h2>{s.p && <p>{s.p}</p>}{s.code && <Code code={s.code} />}{s.table && <Table rows={s.table} />}{s.tip && <p className="tip">{s.tip}</p>}</section>)}
      <section><h2>In real projects</h2><ul className="notes"><li><b>Use case:</b> {extra[i][0]}</li><li><b>Common mistake:</b> {extra[i][1]}</li><li><b>Practice:</b> {extra[i][2]}</li></ul></section>
      <section><h2>Interview questions</h2>{ch.quiz.map(([qq, ans]) => <details key={qq}><summary>{qq}</summary><p>{ans}</p></details>)}</section>
      <button className="primary" onClick={() => setDone(isDone ? done.filter(n => n !== i) : [...done, i])}>{isDone ? "✓ Completed (undo)" : "Mark chapter complete"}</button>
      <div className="pager">{i > 0 ? <a href={`#ch${i}`}>← {chapters[i - 1].title}</a> : <span />}{i < chapters.length - 1 && <a href={`#ch${i + 2}`}>{chapters[i + 1].title} →</a>}</div>
    </article>
  </div>;
}
