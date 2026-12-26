import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function SiteFooter() {
  const email = process.env.NEXT_PUBLIC_BUSINESS_EMAIL ?? "7vyshnav07@gmail.com";
  return <footer className="footer"><div className="shell"><div className="footer-top">
    <div><Link className="brand footer-brand" href="/"><span className="brand-mark">W.</span><span>WEBnex<small>Independent web studio</small></span></Link><p className="footer-copy">A two-person web studio helping independent businesses build a clearer, more useful online presence.</p></div>
    <div><h4>Explore</h4><div className="footer-links"><Link href="/services">Services</Link><Link href="/work">Selected concepts</Link><Link href="/pricing">Pricing</Link><Link href="/about">About us</Link></div></div>
    <div><h4>Get in touch</h4><div className="footer-links"><Link href="/request">Request a website</Link><Link href="/contact">Contact</Link><Link href="/contact#faq">FAQs</Link><Link href="/admin">Admin</Link></div></div>
    <div><h4>Contact details</h4><div className="footer-links"><a href={`mailto:${email}`}>{email}</a><a href="https://wa.me/918921742840" target="_blank" rel="noreferrer">WhatsApp · +91 89217 42840 ↗</a><a href="https://www.linkedin.com/in/vyshnav-manoharan-2929612a1" target="_blank" rel="noreferrer">LinkedIn ↗</a><a href="https://github.com/7vyshnav07-bot" target="_blank" rel="noreferrer">GitHub ↗</a></div></div>
  </div><div className="footer-bottom"><span>© {new Date().getFullYear()} WEBnex. A demo brand identity, ready to customise.</span><span>Made with care <ArrowUpRight size={11} style={{ verticalAlign: "middle" }} /></span></div></div></footer>;
}

