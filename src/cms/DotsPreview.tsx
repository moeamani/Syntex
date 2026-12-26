'use client'
import { useDocumentInfo, useTranslation } from '@payloadcms/ui'
import { useEffect, useRef, useState } from 'react'
import { parseDots } from '../stage/forms'
import { drawPlate } from '../stage/plate'

/** Shows an editor what the site makes of the screenshot, and which block will be gold. */
export function DotsPreview() {
  const { id, savedDocumentData } = useDocumentInfo()
  const { i18n } = useTranslation()
  const canvas = useRef<HTMLCanvasElement>(null)
  const [failed, setFailed] = useState(false)
  const at = savedDocumentData?.updatedAt as string | undefined
  const fa = i18n.language === 'fa'

  useEffect(() => {
    if (!id) return
    const stop = new AbortController()
    fetch(`/dots/${id}?v=${at ?? ''}`, { signal: stop.signal })
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((b) => {
        const map = parseDots(b)
        const c = canvas.current
        if (!c) return
        c.width = map.w * 6
        c.height = map.h * 6
        drawPlate(c.getContext('2d')!, map, c.width, c.height)
        setFailed(false)
      })
      .catch((e: Error) => e.name !== 'AbortError' && setFailed(true))
    return () => stop.abort()
  }, [id, at])

  if (!id) return null
  return (
    <div className="dots-preview">
      <p>
        {failed
          ? fa ? 'نقطه‌ها ساخته نشد. تصویر را دوباره آپلود کنید.' : 'The dots could not be made. Upload the image again.'
          : fa ? 'سایت این تصویر را این‌طور می‌بیند. برای عوض کردن بخش طلایی، نقطهٔ کانونی را جابه‌جا و ذخیره کنید.' : 'This is what the site sees. To change the gold part, move the focal point and save.'}
      </p>
      <canvas ref={canvas} hidden={failed} />
    </div>
  )
}
