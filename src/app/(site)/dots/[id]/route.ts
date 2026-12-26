import config from '@payload-config'
import { getPayload } from 'payload'

/** The dots of one screen. ?plate returns the finer version used in case studies. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payload = await getPayload({ config })
  const doc = await payload.findByID({ collection: 'screens', id, depth: 0, disableErrors: true, context: { withDots: true } }).catch(() => null)
  const url = new URL(request.url)
  const data = url.searchParams.has('plate') ? doc?.plate : doc?.dots
  if (!data) return new Response('Not found', { status: 404 })
  return new Response(new Uint8Array(Buffer.from(data, 'base64')), {
    headers: {
      'Content-Type': 'application/octet-stream',
      // Every address carries the time of the last change, so it can be kept forever.
      'Cache-Control': url.searchParams.get('v') ? 'public, max-age=31536000, immutable' : 'no-cache',
    },
  })
}
