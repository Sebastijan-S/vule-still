import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth/session";
import { Icon } from "./icon";
import { LogoutButton } from "./logout-button";
import { ActivityPing } from "./activity-ping";
import { sessionAccessEnabled } from "@/lib/auth/activity";
import { PublicNavigation } from "./public-navigation";

async function AccountNavigation() {
  const user = await getCurrentUser();
  return user ? <>{sessionAccessEnabled() && <ActivityPing />}<Link href="/profil" prefetch={false} className="account-link"><Icon name="user" /><span>Moj profil</span></Link><LogoutButton /></> : <Link href="/prijava" prefetch={false} className="account-link"><Icon name="user" /><span>Prijavi se</span></Link>;
}
export function Header() {
  return <header className="site-header"><div className="container header-inner"><Link href="/" aria-label="Vule Still — početna" className="brand"><Image src="/brand/logo.webp" width={110} height={64} alt="Vule Still" priority /></Link><PublicNavigation account={<Suspense fallback={<span className="nav-loading" aria-label="Provera prijave…" />}><AccountNavigation /></Suspense>} /></div></header>;
}
export function Footer() {
  return <footer className="site-footer"><div className="container"><div className="footer-top"><Link href="/" aria-label="Vule Still — početna" className="brand"><Image src="/brand/logo.webp" width={94} height={56} alt="Vule Still" /></Link><Link href="/moji-termini" prefetch={false}>Moji termini</Link></div><div className="footer-bottom"><span>Izrada sajta: <a href="https://www.sningenia.com" target="_blank" rel="noopener noreferrer">SN Ingenia</a> © 2026</span><span className="locations-label">NEUZINA <b>•</b> ZRENJANIN USKORO</span><span>Srbija</span></div></div></footer>;
}
export function PageHeading({ label, children, description }: { label: string; children: React.ReactNode; description?: string }) {
  return <div className="page-heading"><p className="eyebrow">{label}</p><h1>{children}</h1>{description && <p className="muted">{description}</p>}</div>;
}
