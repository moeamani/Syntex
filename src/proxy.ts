import { type NextRequest, NextResponse } from 'next/server'
import { CMS } from './cms/on'
import { DEFAULT_LANG, isLang } from './content/copy'

/** syntex.group itself has no page: it sends the visitor to the language they last chose. Without a CMS, its addresses lead to the site's own 404. */
export function proxy(request: NextRequest) {
  const saved = request.cookies.get('syntex-lang')?.value ?? ''
  const home = `/${isLang(saved) ? saved : DEFAULT_LANG}`
  if (request.nextUrl.pathname === '/') return NextResponse.redirect(new URL(home, request.url))
  return CMS ? NextResponse.next() : NextResponse.rewrite(new URL(`${home}/404`, request.url))
}
export const config = { matcher: ['/', '/admin/:path*', '/api/:path*', '/dots/:path*'] }
