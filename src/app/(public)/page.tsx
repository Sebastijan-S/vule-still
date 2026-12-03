import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/icon";
import { HomeAnchor } from "@/components/public-navigation";
import { publicLocations, publicServices } from "@/lib/public-catalogue-server";
import { LocationsCatalogue, ServicesCatalogue } from "@/components/home-catalogue";
import { DataBoundary } from "@/components/data-recovery";

async function Services() {
  return <ServicesCatalogue initial={await publicServices()} />;
}

async function Locations() {
  return <LocationsCatalogue initial={await publicLocations()} />;
}

function Catalogue() {
  return <>
    <section className="public-section services-section" aria-labelledby="services-heading"><div className="container">
      <div className="section-heading"><div><p className="eyebrow">USLUGE</p><h2 id="services-heading">Stil je u <em>detaljima.</em></h2></div></div>
      <HomeAnchor id="usluge" className="service-list"><DataBoundary title="Usluge trenutno nisu dostupne"><Suspense fallback={<p className="catalogue-status" role="status">Učitavamo usluge…</p>}><Services /></Suspense></DataBoundary></HomeAnchor>
    </div></section>
    <section className="public-section locations-section" aria-labelledby="locations-heading"><div className="container">
      <HomeAnchor id="lokacije" className="section-heading"><div><p className="eyebrow">LOKACIJE</p><h2 id="locations-heading">Vidimo se.</h2></div></HomeAnchor>
      <DataBoundary title="Lokacije trenutno nisu dostupne"><Suspense fallback={<p className="catalogue-status" role="status">Učitavamo lokacije…</p>}><Locations /></Suspense></DataBoundary>
    </div></section>
  </>;
}

export default function Home() {
  return <main id="main"><section className="home-hero"><Image src="/brand/barber-hero.webp" alt="Frizer pažljivo oblikuje mušku frizuru" fill priority sizes="100vw" className="hero-image" /><div className="hero-shade" /><div className="container hero-content"><h1>Vule <span>Still</span></h1><Link className="button" href="/rezervacija">Rezerviši termin <Icon name="arrow" /></Link><p className="hero-location"><Icon name="pin" /> Neuzin · Zrenjanin uskoro</p></div><a className="hero-discover" href="#usluge">Pogledaj usluge <span aria-hidden="true">↓</span></a></section><Catalogue /><section className="final-cta"><div className="container"><h2><em>Ostavi utisak.</em></h2><Link className="button" href="/rezervacija">Rezerviši termin <Icon name="arrow" /></Link><span className="cta-monogram" aria-hidden="true">VS</span></div></section></main>;
}
