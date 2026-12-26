import { type NextRequest, NextResponse } from 'next/server'
import { DEFAULT_LANG, isLang } from './content/copy'

/** syntex.group itself has no page: it sends the visitor to the language they last chose. */
export function proxy(request: NextRequest) {
  const saved = request.cookies.get('syntex-lang')?.value ?? ''
  return NextResponse.redirect(new URL(`/${isLang(saved) ? saved : DEFAULT_LANG}`, request.url))
}
export const config = { matcher: '/' }
