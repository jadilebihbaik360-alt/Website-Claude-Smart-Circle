"use client";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { ItemType } from "@/types/db";
import type { VideoEmbed } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global { interface Window { YT?: any; onYouTubeIframeAPIReady?: () => void } }

type Props = { userId: string; type: Extract<ItemType, "class" | "tutorial">; id: string; embed: VideoEmbed; start: number; title: string };

export function VideoPlayer({ userId, type, id, embed, start, title }: Props) {
  const supabase = useRef(createClient()).current;
  const last = useRef(0);
  const [failed, setFailed] = useState(false);

  function save(pos: number, completed = false, force = false) {
    const now = Date.now();
    if (!force && now - last.current < 10000) return;
    last.current = now;
    supabase.from("class_progress").upsert({
      user_id: userId, item_type: type, item_id: id,
      position_seconds: Math.floor(pos), completed, updated_at: new Date().toISOString(),
    }).then(() => {});
  }

  // YouTube IFrame API - sambung tontonan
  const ytRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (embed.kind !== "youtube") return;
    let player: any; let timer: ReturnType<typeof setInterval>;
    const init = () => {
      player = new window.YT.Player(ytRef.current, {
        videoId: embed.id, width: "100%", height: "100%",
        playerVars: { start: Math.floor(start), rel: 0, modestbranding: 1 },
        events: {
          onStateChange: (e: any) => {
            if (e.data === 1) { clearInterval(timer); timer = setInterval(() => save(player.getCurrentTime()), 10000); }
            else { clearInterval(timer); if (e.data === 2) save(player.getCurrentTime(), false, true); }
            if (e.data === 0) save(player.getDuration(), true, true);
          },
        },
      });
    };
    if (window.YT?.Player) init();
    else {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { prev?.(); init(); };
      if (!document.getElementById("yt-api")) {
        const s = document.createElement("script"); s.id = "yt-api"; s.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(s);
      }
    }
    return () => { clearInterval(timer); player?.destroy?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [embed.kind === "youtube" ? embed.id : ""]);

  const box = "relative aspect-video w-full overflow-hidden rounded-2xl bg-navy shadow-soft";
  if (embed.kind === "youtube") return <div className={box}><div ref={ytRef} className="absolute inset-0 h-full w-full" title={title} /></div>;
  if (embed.kind === "iframe") {
    return (
      <div className={box}>
        <iframe src={embed.src} title={title} className="absolute inset-0 h-full w-full" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
      </div>
    );
  }
  if (failed) {
    return (
      <div className="card space-y-3 p-6 text-sm">
        <p className="font-semibold text-red-600">Video tidak dapat dimainkan.</p>
        <p className="text-navy/70">Pautan mungkin bukan fail video terus, atau format fail tidak disokong pelayar (guna MP4/H.264). Untuk YouTube, Vimeo dan Google Drive, tampal pautan kongsi biasa.</p>
        <a href={embed.src} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm">Cuba buka dalam tab baharu</a>
      </div>
    );
  }
  return (
    <div className={box}>
      <video onError={() => setFailed(true)}
        src={embed.src} controls playsInline preload="metadata" className="h-full w-full" controlsList="nodownload"
        onLoadedMetadata={(e) => { if (start > 0 && start < e.currentTarget.duration - 5) e.currentTarget.currentTime = start; }}
        onTimeUpdate={(e) => save(e.currentTarget.currentTime)}
        onPause={(e) => save(e.currentTarget.currentTime, false, true)}
        onEnded={(e) => save(e.currentTarget.duration, true, true)}
      />
    </div>
  );
}
