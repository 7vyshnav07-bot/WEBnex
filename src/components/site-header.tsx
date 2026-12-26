"use client";

import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import Image from "next/image";

const links = [
  ["Services", "/services"],
  ["Our work", "/work"],
  ["Pricing", "/pricing"],
  ["About", "/about"],
  ["Contact", "/contact"],
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="topbar"><div className="shell topbar-inner"><span><em>●</em> &nbsp;A small studio for ambitious local businesses</span><span>Thoughtful websites. Clear process. Built to last.</span></div></div>
      <header className="header">
        <div className="shell header-inner">
          <Link className="brand brand-image" href="/" aria-label="WEBnex home"><span className="brand-logo-window"><Image src="/webnex-corporate-logo.png" alt="WEBnex Web Development Solutions" width={1774} height={887} priority /></span></Link>
          <nav id="main-navigation" className={`nav-links${open ? " open" : ""}`} aria-label="Main navigation">
            {links.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}
          </nav>
          <div className="nav-actions"><ThemeToggle /><Link className="button small" href="/request">Start a project <ArrowUpRight size={14} /></Link><button className="mobile-menu" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>{open ? <X size={19} /> : <Menu size={19} />}</button></div>
        </div>
      </header>
    </>
  );
}

