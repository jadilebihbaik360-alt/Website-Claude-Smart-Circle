import { MessageCircle } from "lucide-react";
import { waLink } from "@/lib/utils";

export function WhatsAppButton({ phone, text, label = "WhatsApp", className = "btn-primary", href }: {
  phone?: string | null; text?: string; label?: string; className?: string; href?: string;
}) {
  const url = href || waLink(phone, text);
  if (!url) {
    return (
      <span className={`${className} cursor-not-allowed opacity-50`} title="Nombor WhatsApp belum ditetapkan">
        <MessageCircle size={16} /> {label}
      </span>
    );
  }
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={className}>
      <MessageCircle size={16} /> {label}
    </a>
  );
}
