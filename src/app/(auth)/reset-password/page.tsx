import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { ResetForm } from "../forms";

export const metadata: Metadata = { title: "Tetapkan kata laluan baharu" };

export default async function ResetPage() {
  const supabase = await createClient();
  let user = null;
  try { ({ data: { user } } = await supabase.auth.getUser()); } catch { /* belum dikonfigurasi */ }
  return (
    <>
      <h1 className="text-2xl">Kata laluan baharu</h1>
      {user ? (
        <div className="mt-6"><ResetForm /></div>
      ) : (
        <p className="mt-4 text-sm text-navy/70">Pautan tidak sah atau telah tamat tempoh. <Link href="/forgot-password" className="font-semibold text-brand-dark hover:underline">Minta pautan baharu</Link>.</p>
      )}
    </>
  );
}
