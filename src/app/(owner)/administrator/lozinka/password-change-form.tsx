"use client";

import { useActionState, useEffect, useRef } from "react";
import { changeOwnerPassword } from "./actions";

export function PasswordChangeForm() {
  const [state, action, pending] = useActionState(changeOwnerPassword, {});
  const form = useRef<HTMLFormElement>(null);
  const feedback = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (state.success) form.current?.reset();
    if (state.errors) form.current?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus();
    else if (state.error || state.success) feedback.current?.focus();
  }, [state]);

  return <form ref={form} action={action} className="profile-form" aria-busy={pending}>
    {([
      ["current_password", "Trenutna lozinka", "current-password"],
      ["new_password", "Nova lozinka", "new-password"],
      ["confirm_password", "Ponovi novu lozinku", "new-password"],
    ] as const).map(([name, label, autoComplete]) => <div className="field" key={name}>
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} type="password" autoComplete={autoComplete} required maxLength={128} aria-invalid={!!state.errors?.[name]} aria-describedby={`${name}-error${name === "new_password" ? " new-password-help" : ""}`} />
      {name === "new_password" && <span id="new-password-help" className="field-help">Najmanje 8 znakova.</span>}
      <span id={`${name}-error`} className="field-error">{state.errors?.[name]}</span>
    </div>)}
    {state.errors && <p className="sr-only" role="alert">Proveri označena polja.</p>}
    {state.error && <p ref={feedback} tabIndex={-1} className="form-error" role="alert">{state.error}</p>}
    {state.success && <p ref={feedback} tabIndex={-1} className="form-success" role="status">Lozinka je promenjena. Pri sledećoj prijavi koristi novu lozinku.</p>}
    <button type="submit" className="button" disabled={pending}>{pending ? "Čuvanje…" : "Sačuvaj novu lozinku"}</button>
  </form>;
}
