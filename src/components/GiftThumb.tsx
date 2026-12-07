import { useState } from 'react'
import type { Gift } from '../lib/types'

/** Foto do presente; se não houver ou não carregar, mostra o ícone. */
export function GiftThumb({ gift }: { gift: Pick<Gift, 'emoji' | 'imageUrl'> }) {
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null)

  if (gift.imageUrl && brokenUrl !== gift.imageUrl) {
    return (
      <img
        src={gift.imageUrl}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setBrokenUrl(gift.imageUrl ?? null)}
      />
    )
  }
  return <span aria-hidden="true">{gift.emoji}</span>
}
