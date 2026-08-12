import { useEffect, useRef } from 'react'

export function extractTikTokVideoId(url: string): string | null {
  const match = url.match(/\/video\/(\d+)/)
  return match ? match[1] : null
}

function injectTikTokEmbedScript() {
  const existing = document.getElementById('tiktok-embed-script')
  if (existing) existing.remove()
  const script = document.createElement('script')
  script.id = 'tiktok-embed-script'
  script.src = 'https://www.tiktok.com/embed.js'
  script.async = true
  document.body.appendChild(script)
}

// Official TikTok embed (same mechanism as TikTok's own "Share > Embed" button).
// Requires a specific, known video URL — TikTok does not offer public automatic
// keyword search, so this only renders once a curated link exists for the exercise.
export default function TikTokEmbed({ url }: { url: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const videoId = extractTikTokVideoId(url)

  useEffect(() => {
    if (!videoId) return
    injectTikTokEmbedScript()
  }, [url, videoId])

  if (!videoId) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-700 p-4 text-center text-xs text-neutral-500">
        Lien TikTok non reconnu. Utilise l'URL complète de la vidéo (ex.
        https://www.tiktok.com/@compte/video/1234567890123456789), pas un lien court.
      </div>
    )
  }

  return (
    <div ref={containerRef} className="flex justify-center overflow-hidden rounded-xl">
      <blockquote className="tiktok-embed" cite={url} data-video-id={videoId} style={{ maxWidth: '100%', minWidth: '280px' }}>
        <section />
      </blockquote>
    </div>
  )
}
