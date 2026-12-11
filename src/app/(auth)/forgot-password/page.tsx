import Link from "next/link";
import type { Metadata } from "next";
import { ForgotForm } from "../forms";

export const metadata: Metadata = { title: "Lupa kata laluan" };

export default function ForgotPage() {
  return (
    <>
      <h1 className="text-2xl">Lupa kata laluan</h1>
      <p className="mb-6 mt-1 text-sm text-navy/60">Masukkan e-mel anda dan kami akan hantar pautan tetapan semula.</p>
      <ForgotForm />
      <p className="mt-6 text-center text-sm"><Link href="/login" className="font-semibold text-brand-dark hover:underline">Kembali ke log masuk</Link></p>
    </>
  );
}
