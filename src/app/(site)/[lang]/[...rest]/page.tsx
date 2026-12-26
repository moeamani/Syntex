import { notFound } from 'next/navigation'

/** Any other address inside a language shows that language's not-found page. */
export default function Page() {
  notFound()
}
