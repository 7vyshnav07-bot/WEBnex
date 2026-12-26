"use client";

import { FormEvent, useEffect, useState } from "react";
import { ArrowLeft, BarChart3, LogOut, Mail, RefreshCw } from "lucide-react";
import Link from "next/link";

type Summary = { analytics: { route?: string; pageviews?: number; visitors?: number }[]; queries: { id: string; to: string[]; subject: string; created_at: string; last_event: string }[] };
type Message = { subject?: string; replyTo?: string; text?: string; html?: string };

export function AdminDashboard() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [data, setData] = useState<Summary | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setBusy(true); setError("");
    try { const response = await fetch("/api/admin/data", { cache: "no-store" }); const result = await response.json(); if (!response.ok) throw new Error(result.error ?? "Could not load admin data."); setData(result); }
    catch (issue) { setError(issue instanceof Error ? issue.message : "Could not load admin data."); }
    finally { setBusy(false); }
  };

  useEffect(() => {
    document.body.classList.add("admin-mode");
    fetch("/api/admin/session", { cache: "no-store" }).then((response) => response.json()).then((result) => { setAuthenticated(result.authenticated); if (result.authenticated) void load(); }).catch(() => setAuthenticated(false));
    return () => document.body.classList.remove("admin-mode");
  }, []);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(""); setBusy(true);
    try { const response = await fetch("/api/admin/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) }); const result = await response.json(); if (!response.ok) throw new Error(result.error); setAuthenticated(true); setPassword(""); void load(); }
    catch (issue) { setError(issue instanceof Error ? issue.message : "Could not sign in."); }
    finally { setBusy(false); }
  };

  const openMessage = async (id: string) => {
    setSelected(id); setMessage(null);
    try { const response = await fetch("/api/admin/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }); const result = await response.json(); if (!response.ok) throw new Error(result.error); setMessage(result); }
    catch (issue) { setError(issue instanceof Error ? issue.message : "Could not load this query."); }
  };

  const logout = async () => { await fetch("/api/admin/session", { method: "DELETE" }); setAuthenticated(false); setData(null); };

  if (authenticated === null) return <main className="admin-shell"><div className="admin-card">Loading WEBnex admin…</div></main>;
  if (!authenticated) return <main className="admin-shell"><Link className="admin-back" href="/"> <ArrowLeft size={15} /> Back to WEBnex</Link><form className="admin-card" onSubmit={signIn}><div className="admin-brand">W.</div><p className="admin-kicker">Private workspace</p><h1>Admin sign in</h1><p>Sign in to view website analytics and client queries.</p><label htmlFor="admin-password">Admin password</label><input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />{error && <p className="admin-error" role="alert">{error}</p>}<button className="button" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button></form></main>;

  return <main className="admin-shell"><header className="admin-top"><Link className="brand" href="/"><span className="brand-mark">W.</span><span>WEBnex<small>Admin workspace</small></span></Link><div><button className="admin-icon-button" onClick={() => void load()} disabled={busy} aria-label="Refresh admin data"><RefreshCw size={16} /></button><button className="admin-icon-button" onClick={() => void logout()} aria-label="Sign out"><LogOut size={16} /></button></div></header>
    {error && <p className="admin-error" role="alert">{error}</p>}
    <section className="admin-welcome"><div><p className="admin-kicker">Overview · last 30 days</p><h1>Good to see you.</h1><p>Site traffic and messages sent to your business inbox.</p></div><span className="admin-status"><span /> Live provider data</span></section>
    <section className="admin-metrics"><article><span><BarChart3 size={17} /> Page views</span><strong>{data?.analytics.reduce((sum, row) => sum + (row.pageviews ?? 0), 0) ?? "—"}</strong><small>Last 30 days</small></article><article><span><BarChart3 size={17} /> Visitors</span><strong>{data?.analytics.reduce((sum, row) => sum + (row.visitors ?? 0), 0) ?? "—"}</strong><small>Last 30 days</small></article><article><span><Mail size={17} /> Client queries</span><strong>{data?.queries.length ?? "—"}</strong><small>Latest sent messages</small></article></section>
    <section className="admin-columns"><div className="admin-panel"><div className="admin-panel-title"><div><p className="admin-kicker">Traffic</p><h2>Top pages</h2></div><span>30 days</span></div><div className="admin-table">{data?.analytics.length ? [...data.analytics].sort((a,b) => (b.pageviews ?? 0) - (a.pageviews ?? 0)).map((row) => <div className="admin-row" key={row.route}><span>{row.route ?? "Unknown page"}</span><strong>{row.pageviews ?? 0}<small> views</small></strong><span>{row.visitors ?? 0} visitors</span></div>) : <p className="admin-empty">Analytics will appear once Web Analytics is enabled and receives visits.</p>}</div></div>
      <div className="admin-panel"><div className="admin-panel-title"><div><p className="admin-kicker">Inbox</p><h2>Client queries</h2></div><span>{data?.queries.length ?? 0} recent</span></div><div className="admin-query-list">{data?.queries.length ? data.queries.map((query) => <button key={query.id} className={`admin-query${selected === query.id ? " selected" : ""}`} onClick={() => void openMessage(query.id)}><span className="admin-query-icon"><Mail size={15} /></span><span><strong>{query.subject}</strong><small>{new Date(query.created_at).toLocaleString()} · {query.last_event}</small></span></button>) : <p className="admin-empty">No recent client queries found in the connected inbox.</p>}</div>{selected && <div className="admin-message"><strong>{message?.subject ?? "Loading query…"}</strong>{message?.replyTo && <a href={`mailto:${message.replyTo}`}>Reply to {message.replyTo}</a>}<p>{message?.text || (message?.html ? "This email has HTML content. Open it in your business inbox to view the formatted message." : "")}</p></div>}</div></section>
    <p className="admin-footnote">The website keeps no query or analytics database. Traffic and sent emails are read from the connected provider accounts.</p>
  </main>;
}
