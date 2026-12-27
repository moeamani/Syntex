/** Reads what an editor pasted: a plain link, or the whole embed code that Google Calendar gives. */
export function linkIn(pasted: string) {
  const found = /<iframe[^>]*\ssrc=["']([^"']+)["']/i.exec(pasted)?.[1] ?? pasted
  return found.trim().replaceAll('&amp;', '&')
}

export function isLink(v: string) {
  try {
    return new URL(v).protocol === 'https:'
  } catch {
    return false
  }
}

/** The address that shows a Google booking page inside our own window, or null when the link has to open by itself. */
export function embedOf(link: string) {
  if (!isLink(link)) return null
  const url = new URL(link)
  if (url.hostname !== 'calendar.google.com' || !url.pathname.includes('/appointments/')) return null
  url.searchParams.set('gv', 'true')
  return url.href
}

/** Google's short links do not open inside another page, so the long one behind them is saved instead. */
export async function longLink(link: string, get: typeof fetch = fetch) {
  let at = link
  for (let i = 0; i < 4 && new URL(at).hostname === 'calendar.app.google'; i++) {
    const next = await get(at, { redirect: 'manual', signal: AbortSignal.timeout(5000) }).then((r) => r.headers.get('location'), () => null)
    if (!next) return link
    at = new URL(next, at).href
  }
  return embedOf(at) ? at : link
}
