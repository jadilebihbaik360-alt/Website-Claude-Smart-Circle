import type { Settings } from "@/lib/settings";

const lines = (v: string) => v.split("\n").map((l) => l.trim()).filter(Boolean);

export function MembershipInfo({ s }: { s: Settings }) {
  const free = lines(s.member_free_benefits), prem = lines(s.member_premium_benefits), steps = lines(s.premium_steps);
  return (
    <div className="mb-6 space-y-3 text-sm">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-navy/10 bg-white p-4">
          <p className="font-bold text-navy">Ahli Percuma</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-navy/70">{free.map((l) => <li key={l}>{l}</li>)}</ul>
        </div>
        <div className="rounded-xl border border-brand/40 bg-brand/5 p-4">
          <p className="font-bold text-brand-dark">Ahli Premium</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-navy/70">{prem.map((l) => <li key={l}>{l}</li>)}</ul>
        </div>
      </div>
      {steps.length > 0 && (
        <details className="rounded-xl border border-navy/10 bg-mist p-4">
          <summary className="cursor-pointer font-semibold text-navy">Bagaimana menjadi Premium / kelas one-to-one?</summary>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-navy/70">{steps.map((l) => <li key={l}>{l}</li>)}</ol>
        </details>
      )}
    </div>
  );
}
