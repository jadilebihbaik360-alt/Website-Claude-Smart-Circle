import Link from "next/link";
import type { Metadata } from "next";
import { RegisterForm } from "../forms";
import { getSettings } from "@/lib/settings";
import { MembershipInfo } from "@/components/site/MembershipInfo";

export const metadata: Metadata = { title: "Daftar ahli" };

export default async function RegisterPage() {
  const s = await getSettings();
  return (
    <>
      <h1 className="text-2xl">Daftar ahli</h1>
      <p className="mb-6 mt-1 text-sm text-navy/60">{s.auto_approve_members === "true" ? "Daftar percuma dan terus mula belajar selepas mengesahkan e-mel anda." : "Akaun baharu akan disemak dan diluluskan oleh admin sebelum kandungan ahli dibuka."}</p>
      <MembershipInfo s={s} />
      <RegisterForm />
      <p className="mt-4 text-center text-xs text-navy/50">Dengan mendaftar, anda bersetuju dengan <Link href="/terms" className="underline">Terma</Link> dan <Link href="/privacy" className="underline">Polisi Privasi</Link>.</p>
      <p className="mt-6 text-center text-sm text-navy/60">Sudah ada akaun? <Link href="/login" className="font-semibold text-brand-dark hover:underline">Log masuk</Link></p>
    </>
  );
}
