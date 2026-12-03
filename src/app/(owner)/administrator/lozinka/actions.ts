"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/session";
import { ensureSessionAccess } from "@/lib/auth/activity";
import { createClient } from "@/lib/supabase/server";

export type PasswordChangeState = {
  error?: string;
  success?: boolean;
  errors?: Partial<Record<"current_password" | "new_password" | "confirm_password", string>>;
};

export async function changeOwnerPassword(_previous: PasswordChangeState, form: FormData): Promise<PasswordChangeState> {
  const user = await getCurrentUser();
  if (!user?.email || user.is_anonymous) return { error: "Prijavi se administratorskim nalogom." };
  const db = await createClient();
  const membership = await db.from("admin_memberships").select("user_id").eq("user_id", user.id).maybeSingle();
  if (membership.error) return { error: "Provera pristupa trenutno nije dostupna. Pokušaj ponovo." };
  if (!membership.data) return { error: "Promena administratorske lozinke nije dostupna ovom nalogu." };

  const current = form.get("current_password"), password = form.get("new_password"), confirmation = form.get("confirm_password");
  const errors: NonNullable<PasswordChangeState["errors"]> = {};
  if (typeof current !== "string" || !current.length || current.length > 128) errors.current_password = "Unesi trenutnu lozinku.";
  if (typeof password !== "string" || password.length < 8 || password.length > 128) errors.new_password = "Nova lozinka treba da ima od 8 do 128 znakova.";
  else if (password === current) errors.new_password = "Unesi lozinku koja se razlikuje od trenutne.";
  if (confirmation !== password) errors.confirm_password = "Lozinke se ne podudaraju.";
  if (Object.keys(errors).length) return { errors };

  // Recheck the current password with Auth, independently of the active cookie.
  // Use the server cookie client so the fresh session remains on this device.
  const checked = await db.auth.signInWithPassword({ email: user.email, password: current as string });
  if (checked.error) {
    if (checked.error.status === 429) return { error: "Previše pokušaja. Sačekaj malo, pa pokušaj ponovo." };
    if (checked.error.code === "invalid_credentials") return { errors: { current_password: "Trenutna lozinka nije ispravna." } };
    return { error: "Provera lozinke trenutno nije dostupna. Pokušaj ponovo." };
  }
  if (checked.data.user.id !== user.id || !await ensureSessionAccess()) return { error: "Pristup je istekao. Prijavi se ponovo." };
  const stillOwner = await db.from("admin_memberships").select("user_id").eq("user_id", user.id).maybeSingle();
  if (stillOwner.error || !stillOwner.data) return { error: "Administratorski pristup nije potvrđen. Prijavi se ponovo." };

  const changed = await db.auth.updateUser({ password: password as string, current_password: current as string });
  if (changed.error) {
    if (changed.error.status === 429) return { error: "Previše pokušaja. Sačekaj malo, pa pokušaj ponovo." };
    if (changed.error.code === "weak_password") return { errors: { new_password: "Izaberi drugu lozinku sa najmanje 8 znakova." } };
    if (changed.error.code === "same_password") return { errors: { new_password: "Unesi lozinku koja se razlikuje od trenutne." } };
    return { error: "Lozinka nije promenjena. Pokušaj ponovo." };
  }
  revalidatePath("/administrator/lozinka");
  return { success: true };
}
