import Link from "next/link";
import type { Metadata } from "next";
import { RegisterForm } from "../forms";

export const metadata: Metadata = { title: "Daftar ahli" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="text-2xl">Daftar ahli</h1>
      <p className="mb-6 mt-1 text-sm text-navy/60">Akaun baharu akan disemak dan diluluskan oleh admin sebelum kandungan ahli dibuka.</p>
      <RegisterForm />
      <p className="mt-6 text-center text-sm text-navy/60">Sudah ada akaun? <Link href="/login" className="font-semibold text-brand-dark hover:underline">Log masuk</Link></p>
    </>
  );
}
