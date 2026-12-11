import { cn, initials, publicUrl } from "@/lib/utils";

export function Avatar({ name, src, className }: { name: string; src?: string | null; className?: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={publicUrl(src)} alt={name} className={cn("rounded-2xl object-cover", className)} />
  ) : (
    <div className={cn("flex items-center justify-center rounded-2xl bg-gradient-to-br from-navy to-navy-700 text-2xl font-extrabold text-brand", className)} aria-label={name}>
      {initials(name)}
    </div>
  );
}
