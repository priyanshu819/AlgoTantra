import { useState } from "react";
import logo from "./assets/logo.jpg";
import photo from "./assets/priyanshu.jpg";

export const EMAIL = "algotantra.code@gmail.com", PHONE = "8318020226", INSTA = "leet.codejava";
const paths = {
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />,
  camera: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17" cy="7" r=".8" /></>,
};
export const Icon = ({ name }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
const links = [
  ["mail", "Email", EMAIL, `mailto:${EMAIL}`],
  ["phone", "Phone", PHONE, `tel:+91${PHONE}`],
  ["camera", "Instagram", INSTA, `https://www.instagram.com/${INSTA}/`],
];
function Card({ l: [icon, label, value, href] }) {
  const [msg, setMsg] = useState("Copy");
  const copy = async () => { try { await navigator.clipboard.writeText(value); setMsg("Copied"); } catch { setMsg("Select text"); } };
  return <div className="contact"><a href={href} {...(icon === "camera" ? { target: "_blank", rel: "noreferrer" } : {})}><span className="ico"><Icon name={icon} /></span><b>{label}</b><small>{value}</small></a><button onClick={copy}>{msg}</button></div>;
}
export const Contacts = () => <div className="contacts">{links.map(l => <Card key={l[1]} l={l} />)}</div>;

export const Home = () => <div className="page">
  <section className="hero">
    <div>
      <p className="eyebrow">Algo Tantra · Code · Learn · Build · Grow</p>
      <h1>Welcome, my users!</h1>
      <p className="from">From <strong>Priyanshu Tiwari</strong></p>
      <p className="role">Software Engineer</p>
      <p className="lead">Learn backend development with FastAPI by building a real project, one chapter at a time.</p>
      <div className="actions"><a className="btn" href="#learning">Start learning</a><a className="btn ghost" href="#about">About us</a></div>
    </div>
    <img className="photo" src={photo} alt="Priyanshu Tiwari" />
  </section>
</div>;

export const About = () => <div className="page">
  <section className="split">
    <img className="biglogo" src={logo} alt="Algo Tantra logo" />
    <div><p className="eyebrow">About us</p><h1>Our aim</h1>
      <p className="lead">Our team's objective is to build real-world projects and make coding easy.</p></div>
  </section>
  <div className="cards">
    <div><h3>Build real projects</h3><p>Learn by making things that work, such as a student CRUD backend.</p></div>
    <div><h3>Make coding easy</h3><p>Plain explanations, diagrams and every keyword explained.</p></div>
    <div><h3>Grow together</h3><p>Code, learn, build and grow.</p></div>
  </div>
  <h2>Useful links</h2><Contacts />
</div>;

export const Contact = () => <div className="page"><p className="eyebrow">Contact</p><h1>Get in touch</h1><p className="lead">Tap an icon to email, call or visit our Instagram profile.</p><Contacts /></div>;
