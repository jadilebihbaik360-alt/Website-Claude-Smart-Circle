import Link from "next/link";
import type { Metadata } from "next";
import { LoginForm } from "../forms";

export const metadata: Metadata = { title: "Log masuk" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next = "/dashboard", error } = await searchParams;
  return (
    <>
      <h1 className="text-2xl">Log masuk</h1>
      <p className="mb-6 mt-1 text-sm text-navy/60">Akses Member Hub Claude Smart Circle.</p>
      {error === "suspended" && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">Akaun anda digantung. Sila hubungi admin.</p>}
      {error === "callback" && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">Pautan tidak sah atau telah tamat tempoh.</p>}
      <LoginForm next={next} />
      <p className="mt-6 text-center text-sm text-navy/60">Belum ada akaun? <Link href="/register" className="font-semibold text-brand-dark hover:underline">Daftar ahli</Link></p>
    </>
  );
}
