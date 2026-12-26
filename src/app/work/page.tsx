import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { demoProjects } from "@/lib/content";

export const metadata: Metadata = { title: "Selected concepts", description: "Visual sample concepts for the WEBnex portfolio. These are demo concepts, not client projects." };

export default function WorkPage() {
  return <main id="main-content"><section className="page-hero"><div className="shell"><div className="eyebrow"><span className="eyebrow-dot" />Our work</div><h1>Designed with purpose, not just polish.</h1><p>We’re building our portfolio. These clearly labelled concepts show a visual direction only; they are not presented as completed client work.</p></div></section><section className="section white"><div className="shell"><div className="work-grid">{demoProjects.map((project) => <article className="work-card" key={project.name}><div className={`work-thumb ${project.color}`}><span className="demo-tag">DEMO CONCEPT</span><span className="thumb-window" /><span className="thumb-copy">{project.name === "Field & Form" ? <>A little<br />more green.</> : <>A table<br />to gather.</>}<small>Thoughtful places, made personal.</small></span></div><div className="work-meta"><div><h3>{project.name}</h3><p>{project.type}</p><p>{project.description}</p></div><span style={{ color: "#8792a4", fontSize: 9 }}>Sample only</span></div></article>)}</div><div className="prose-card" style={{ marginTop: 22 }}><h2 style={{ fontSize: 17 }}>What a real case study will include</h2><p>When a client project is ready to share, its page can explain the business context, goals, design choices, technologies, and public preview link—with the client’s permission.</p></div><a href="/request" className="work-link">Discuss a project <ArrowUpRight size={14} /></a></div></section></main>;
}

