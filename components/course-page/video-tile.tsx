"use client"

import { useState } from "react"
import type { ShortItem } from "@/components/shorts-data"

/**
 * A student video in the course page's voice wall: the thumbnail fills the tile, and the YouTube player loads only
 * after a tap (no third-party script on page load).
 */
export function VideoTile({ short, className = "" }: { short: ShortItem; className?: string }) {
  const [playing, setPlaying] = useState(false)

  return (
    <figure className={`relative overflow-hidden rounded-eduvert-16 bg-eduvert-text-primary ${className}`}>
      {playing ? (
        <iframe
          src={`https://www.youtube.com/embed/${short.id}?autoplay=1&rel=0`}
          title={short.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} aria-label={`Play video: ${short.title}`} className="group absolute inset-0 h-full w-full text-left">
          <img src={`/images/shorts/${short.id}.jpg`} alt="" loading="eager" decoding="async" className="absolute inset-0 h-full w-full object-cover object-[50%_30%] transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
          <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(36_37_43/0)_35%,rgb(36_37_43/0.78)_100%)]" aria-hidden="true" />
          <span className="absolute top-1/2 left-1/2 flex size-14 -translate-x-1/2 -translate-y-[70%] items-center justify-center rounded-full bg-eduvert-brand-yellow text-eduvert-text-primary shadow-[0_6px_18px_rgb(36_37_43/0.28)] transition-transform duration-200 group-hover:scale-105" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M7 4.5v11l9-5.5-9-5.5z" fill="currentColor" />
            </svg>
          </span>
          <span className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 p-5 text-eduvert-surface-white">
            <span className="eduvert-body font-eduvert-700">{short.label}</span>
            <span className="eduvert-support text-[rgb(255_255_255/0.82)]">Student video · plays here</span>
          </span>
        </button>
      )}
    </figure>
  )
}
