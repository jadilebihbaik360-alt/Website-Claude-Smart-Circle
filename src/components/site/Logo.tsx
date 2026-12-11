import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("h-9 w-9", className)} aria-hidden>
      <circle cx="24" cy="24" r="22" fill="#101C35" />
      <circle cx="24" cy="24" r="22" fill="none" stroke="#E87932" strokeWidth="2.5" strokeDasharray="110 28" strokeLinecap="round" transform="rotate(-60 24 24)" />
      <path d="M24 12l2.6 8.4L35 24l-8.4 2.6L24 36l-2.6-9.4L13 24l8.4-3.6z" fill="#E87932" />
    </svg>
  );
}

export function Logo({ name = "Claude Smart Circle", logoUrl, light = false, href = "/" }: {
  name?: string; logoUrl?: string; light?: boolean; href?: string;
}) {
  const [first, ...rest] = name.split(" ");
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label={name}>
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt={name} className="h-9 w-9 rounded-full object-cover" />
      ) : (
        <LogoMark />
      )}
      <span className={cn("text-[15px] font-extrabold leading-none tracking-tight", light ? "text-white" : "text-navy")}>
        <span className="text-brand">{first}</span> {rest.join(" ")}
      </span>
    </Link>
  );
}
