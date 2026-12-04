import { useEffect, useState } from "react";
import mark from "./assets/mark.jpg";
import Learning, { chapters } from "./Learning.jsx";
import { Home, About, Contact, EMAIL, PHONE } from "./Pages.jsx";
import { load, save } from "./store.js";

export default function App() {
  const [hash, setHash] = useState(location.hash.slice(1) || "home");
  const [theme, setTheme] = useState(() => load("theme", null));
  useEffect(() => { const h = () => { setHash(location.hash.slice(1) || "home"); scrollTo(0, 0); }; addEventListener("hashchange", h); return () => removeEventListener("hashchange", h); }, []);
  useEffect(() => { if (theme) document.documentElement.dataset.theme = theme; save("theme", theme); }, [theme]);
  const dark = theme ? theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  const n = +(hash.match(/^ch(\d+)$/)?.[1] ?? 0);
  const page = (n >= 1 && n <= chapters.length) || hash === "learning" ? "learning" : ["about", "contact"].includes(hash) ? hash : "home";
  return <>
    <header className="top">
      <a className="logo" href="#home"><img src={mark} alt="" /><span>Algo <em>Tantra</em></span></a>
      <nav aria-label="Main">{["home", "about", "learning", "contact"].map(p => <a key={p} href={`#${p}`} className={page === p ? "on" : ""} aria-current={page === p ? "page" : undefined}>{p[0].toUpperCase() + p.slice(1)}</a>)}</nav>
      <button onClick={() => setTheme(dark ? "light" : "dark")}>{dark ? "Light" : "Dark"}</button>
    </header>
    <main>{page === "home" ? <Home /> : page === "about" ? <About /> : page === "contact" ? <Contact /> : <Learning i={n ? n - 1 : 0} />}</main>
    <footer>
      <p><b>© 2026 Algo Tantra.</b> All rights reserved.</p>
      <p>This site is designed by <b>Priyanshu Tiwari</b></p>
      <p><a href={`tel:+91${PHONE}`}>{PHONE}</a> · <a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
    </footer>
  </>;
}
