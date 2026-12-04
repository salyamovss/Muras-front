import { useState, type ReactNode } from 'react'

interface CoverImageProps {
  src: string | null
  className?: string
  fallback: ReactNode
}

// A photo that quietly falls back to the drawn placeholder when it is missing or fails to load
export function CoverImage({ src, className, fallback }: CoverImageProps) {
  const [failed, setFailed] = useState<string | null>(null)
  if (!src || failed === src) return <>{fallback}</>
  return (
    <img src={src} alt="" loading="lazy" className={className} onError={() => setFailed(src)} />
  )
}
