export interface LinkPreview {
  name?: string
  imageUrl?: string
  price?: number
  currency?: string
  site?: string
}

export const isHttpUrl = (value: string) => /^https?:\/\/[^\s.]+\.\S+$/i.test(value.trim())

/** Pede ao servidor do projeto os dados públicos da página do produto. */
export async function fetchLinkPreview(url: string, signal?: AbortSignal): Promise<LinkPreview> {
  const res = await fetch(`/api/link-preview?url=${encodeURIComponent(url.trim())}`, { signal })

  // Em hospedagem estática a rota não existe e volta o index.html.
  if (!(res.headers.get('content-type') ?? '').includes('application/json')) {
    throw new Error('O preenchimento automático não está disponível neste servidor.')
  }

  const data = await res.json()
  if (!res.ok) throw new Error(data?.error ?? 'Não conseguimos ler esta página.')
  return data as LinkPreview
}
