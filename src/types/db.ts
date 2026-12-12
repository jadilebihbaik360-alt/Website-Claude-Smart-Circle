export type Role = "super_admin" | "content_manager" | "coach" | "member";
export type MemberStatus = "pending" | "active" | "suspended";
export type AccessLevel = "free" | "premium";
export type PriceMode = "fixed" | "pwyw";
export type ItemType = "class" | "ebook" | "prompt" | "tutorial";

export interface Profile {
  id: string; email: string | null; full_name: string | null; phone: string | null;
  avatar_url: string | null; role: Role; status: MemberStatus; is_premium: boolean; created_at: string;
}
export interface Category { id: string; type: ItemType; name: string; slug: string; sort_order: number }

interface Gated {
  id: string; title: string; description?: string | null; category_id: string | null;
  access_level: AccessLevel; price_mode: PriceMode; price: number | null;
  can_view: boolean; created_at: string;
}
export interface ClassRow extends Gated {
  class_date: string | null; thumbnail_url: string | null;
  video_source: "url" | "upload"; video_url: string | null; video_path: string | null;
}
export interface EbookRow extends Gated {
  synopsis: string | null; contents: string | null; cover_url: string | null;
  preview_images: string[]; file_path: string | null;
}
export interface PromptRow extends Gated {
  example: string | null; example_image: string | null; prompt_text: string | null;
}
export interface TutorialRow extends Gated {
  thumbnail_url: string | null; sort_order: number; steps: string | null;
  video_source: "url" | "upload"; video_url: string | null; video_path: string | null;
  attachment_path: string | null;
}
export interface Coach {
  id: string; user_id: string | null; name: string; specialty: string | null; bio: string | null;
  whatsapp: string | null; photo_url: string | null; sort_order: number; is_active: boolean;
}
export interface Service {
  id: string; kind: "coaching" | "product"; title: string; description: string | null;
  coach_id: string | null; image_url: string | null; sample_images: string[];
  sample_url: string | null; price_note: string | null; sort_order: number; is_active: boolean;
}
export interface Announcement {
  id: string; title: string; body: string | null; event_date: string | null;
  link_url: string | null; is_pinned: boolean; status: string; created_at: string;
}
export interface Purchase {
  id: string; user_id: string; item_type: ItemType; item_id: string; amount: number;
  status: "pending" | "paid" | "failed" | "refunded"; provider: string;
  provider_ref: string | null; proof_path: string | null; notes: string | null; paid_at: string | null; created_at: string;
}
