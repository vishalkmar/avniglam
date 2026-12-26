"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

/** YouTube / Vimeo id from a pasted link (validated in the section schema). */
export function videoSource(url = "") {
  const yt = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{6,20})/.exec(url);
  if (yt) return { kind: "youtube", id: yt[1], embed: `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0`, thumb: `https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg` };
  const vm = /vimeo\.com\/(\d{4,12})/.exec(url);
  if (vm) return { kind: "vimeo", id: vm[1], embed: `https://player.vimeo.com/video/${vm[1]}?autoplay=1&dnt=1`, thumb: null };
  return null;
}

/** A video that loads (and contacts YouTube or Vimeo) only after the visitor presses play. */
export function LiteVideo({ url, cover, title }) {
  const [on, setOn] = useState(false);
  const src = videoSource(url);
  if (!src) return null;
  const poster = cover ?? src.thumb;
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-card bg-band shadow-lg">
      {on ? (
        <iframe src={src.embed} title={title || "Video"} className="absolute inset-0 size-full border-0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      ) : (
        <button type="button" onClick={() => setOn(true)} className="group absolute inset-0 flex items-center justify-center" aria-label={`Play video${title ? `: ${title}` : ""}`}>
          {poster ? <Image src={poster} alt="" fill sizes="(max-width: 1024px) 100vw, 960px" className="object-cover" unoptimized={!cover} /> : null}
          <span className="relative inline-flex size-20 items-center justify-center rounded-full bg-primary text-primary-ink shadow-lg transition-transform group-hover:scale-110">
            <Play aria-hidden="true" className="ml-1 size-8 fill-current" />
          </span>
        </button>
      )}
    </div>
  );
}
