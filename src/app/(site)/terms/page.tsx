import type { Metadata } from "next";
import ReactMarkdown from "react-markdown";
import { getSettings, termsText } from "@/lib/settings";

export const metadata: Metadata = { title: "Terma Penggunaan" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const s = await getSettings();
  return (
    <section className="section bg-white">
      <div className="container-x max-w-3xl">
        <div className="prose-cs"><ReactMarkdown>{termsText(s)}</ReactMarkdown></div>
      </div>
    </section>
  );
}
