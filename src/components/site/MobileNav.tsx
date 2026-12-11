"use client";
import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { NAV } from "./nav";

export function MobileNav({ loggedIn, canAdmin, logoutAction }: {
  loggedIn: boolean; canAdmin: boolean; logoutAction: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <div className="md:hidden">
      <button onClick={() => setOpen(!open)} className="rounded-lg p-2 hover:bg-mist" aria-label="Menu" aria-expanded={open}>
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>
      {open && (
        <div className="absolute inset-x-0 top-16 border-b border-navy/10 bg-white p-5 shadow-soft">
          <nav className="flex flex-col gap-1" aria-label="Mudah alih">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} onClick={close} className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-mist">{n.label}</Link>
            ))}
          </nav>
          <div className="mt-4 grid gap-2">
            {loggedIn ? (
              <>
                <Link href="/dashboard" onClick={close} className="btn-navy">Dashboard</Link>
                {canAdmin && <Link href="/admin" onClick={close} className="btn-outline">Admin</Link>}
                <form action={logoutAction}><button className="btn-outline w-full" type="submit">Log keluar</button></form>
              </>
            ) : (
              <>
                <Link href="/register" onClick={close} className="btn-primary">Daftar Ahli</Link>
                <Link href="/login" onClick={close} className="btn-outline">Log masuk</Link>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
