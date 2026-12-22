import { useEffect } from 'react'

const SITE_NAME = 'Aigine Heritage'

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE_NAME}` : SITE_NAME
  }, [title])
}
