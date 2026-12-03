import { Suspense } from "react";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { OwnerDenied } from "@/components/owner-shell";
import { PageHeading } from "@/components/site-shell";
import { PasswordChangeForm } from "./password-change-form";

export const metadata = { title: "Promena lozinke | Vule Still" };

async function Content() {
  const user = await requireUser("/administrator/lozinka");
  const db = await createClient();
  const membership = await db.from("admin_memberships").select("user_id").eq("user_id", user.id).maybeSingle();
  if (membership.error) throw new Error("Provera pristupa trenutno nije dostupna.");
  if (!membership.data) return <OwnerDenied />;
  return <><PageHeading label="ADMINISTRATORSKI NALOG">Promena <em>lozinke.</em></PageHeading><section className="profile-panel" style={{ maxWidth: 600 }} aria-label="Promena lozinke"><PasswordChangeForm /></section></>;
}

export default function PasswordChangePage() {
  return <main id="main" className="container account-main"><Suspense fallback={<p role="status">Učitavamo podešavanja naloga…</p>}><Content /></Suspense></main>;
}
