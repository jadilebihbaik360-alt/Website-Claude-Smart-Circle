"use client";
import { useActionState } from "react";
import Link from "next/link";
import { login, register, forgotPassword, resetPassword, updateProfile, type FormState } from "./actions";

const init: FormState = {};

export function Field({ name, label, type = "text", state, ...rest }: {
  name: string; label: string; type?: string; state: FormState;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const err = state.fields?.[name];
  return (
    <div>
      <label htmlFor={name} className="label">{label}</label>
      <input id={name} name={name} type={type} className="input" aria-invalid={!!err} {...rest} />
      {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
    </div>
  );
}

export function Msg({ state }: { state: FormState }) {
  if (state.error && !state.fields) return <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{state.error}</p>;
  if (state.error) return <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{state.error}</p>;
  if (state.ok) return <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700" role="status">{state.ok}</p>;
  return null;
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, init);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <Msg state={state} />
      <Field name="email" label="E-mel" type="email" autoComplete="email" required state={state} />
      <Field name="password" label="Kata laluan" type="password" autoComplete="current-password" required state={state} />
      <div className="text-right text-sm"><Link href="/forgot-password" className="font-medium text-brand-dark hover:underline">Lupa kata laluan?</Link></div>
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Sila tunggu…" : "Log masuk"}</button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, init);
  return (
    <form action={action} className="space-y-4">
      <Msg state={state} />
      <Field name="full_name" label="Nama penuh" autoComplete="name" required state={state} />
      <Field name="phone" label="No. telefon (WhatsApp)" type="tel" autoComplete="tel" placeholder="011-xxxx xxxx" required state={state} />
      <Field name="email" label="E-mel" type="email" autoComplete="email" required state={state} />
      <Field name="password" label="Kata laluan (min. 8 aksara)" type="password" autoComplete="new-password" required minLength={8} state={state} />
      <Field name="confirm" label="Sahkan kata laluan" type="password" autoComplete="new-password" required state={state} />
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Sila tunggu…" : "Daftar ahli"}</button>
    </form>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState(forgotPassword, init);
  return (
    <form action={action} className="space-y-4">
      <Msg state={state} />
      <Field name="email" label="E-mel" type="email" required state={state} />
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Menghantar…" : "Hantar pautan"}</button>
    </form>
  );
}

export function ResetForm({ submitLabel = "Simpan kata laluan" }: { submitLabel?: string }) {
  const [state, action, pending] = useActionState(resetPassword, init);
  return (
    <form action={action} className="space-y-4">
      <Msg state={state} />
      <Field name="password" label="Kata laluan baharu" type="password" autoComplete="new-password" required minLength={8} state={state} />
      <Field name="confirm" label="Sahkan kata laluan" type="password" autoComplete="new-password" required state={state} />
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Menyimpan…" : submitLabel}</button>
    </form>
  );
}

export function ProfileForm({ fullName, phone }: { fullName: string; phone: string }) {
  const [state, action, pending] = useActionState(updateProfile, init);
  return (
    <form action={action} className="space-y-4">
      <Msg state={state} />
      <Field name="full_name" label="Nama penuh" defaultValue={fullName} required state={state} />
      <Field name="phone" label="No. telefon" type="tel" defaultValue={phone} required state={state} />
      <button className="btn-navy" disabled={pending}>{pending ? "Menyimpan…" : "Simpan profil"}</button>
    </form>
  );
}
