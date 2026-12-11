import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";

const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "Claude Smart Circle – Your AI Learning Space", template: "%s | Claude Smart Circle" },
  description: "Explore AI. Work Smarter. Grow Together. Satu platform untuk belajar, meneroka dan menguasai potensi AI.",
  openGraph: { title: "Claude Smart Circle", description: "Your AI Learning Space", type: "website", locale: "ms_MY" },
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ms">
      <body>{children}</body>
    </html>
  );
}
