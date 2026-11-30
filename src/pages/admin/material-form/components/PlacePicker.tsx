import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ContentLanguage } from '@/features/materials/types'
import { mapLink, reverseGeocode, type PlacePoint } from '@/features/places/geocode'
import { Button, Icon, Modal } from '@/shared/ui'
import styles from './PlacePicker.module.css'

// Bishkek: most materials come from Kyrgyzstan
const START: PlacePoint = { lat: 42.87, lng: 74.59 }
const LANGUAGES: ContentLanguage[] = ['ky', 'ru', 'en']

interface PlacePickerProps {
  value: PlacePoint | null
  disabled?: boolean
  onChange: (point: PlacePoint | null, names: Partial<Record<ContentLanguage, string>>) => void
}

export function PlacePicker({ value, disabled, onChange }: PlacePickerProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <div className={styles.picker}>
      {value ? (
        <a href={mapLink(value)} target="_blank" rel="noopener" className={styles.point}>
          <Icon name="external" size={14} />
          {value.lat.toFixed(4)}, {value.lng.toFixed(4)}
        </a>
      ) : (
        <span className={styles.none}>{t('admin.place.none')}</span>
      )}
      {!disabled && (
        <>
          <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
            {value ? t('admin.place.change') : t('admin.place.choose')}
          </Button>
          {value && (
            <Button variant="ghost" size="sm" onClick={() => onChange(null, {})}>
              {t('admin.place.clear')}
            </Button>
          )}
        </>
      )}
      <Modal open={open} title={t('admin.place.title')} wide onClose={() => setOpen(false)}>
        {open && (
          <MapDialog
            initial={value}
            onCancel={() => setOpen(false)}
            onDone={(point, names) => {
              onChange(point, names)
              setOpen(false)
            }}
          />
        )}
      </Modal>
    </div>
  )
}

interface MapDialogProps {
  initial: PlacePoint | null
  onCancel: () => void
  onDone: (point: PlacePoint, names: Partial<Record<ContentLanguage, string>>) => void
}

function MapDialog({ initial, onCancel, onDone }: MapDialogProps) {
  const { t } = useTranslation()
  const container = useRef<HTMLDivElement>(null)
  const lastLookup = useRef(0)
  const [point, setPoint] = useState<PlacePoint | null>(initial)
  const [names, setNames] = useState<Partial<Record<ContentLanguage, string>>>({})
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')

  useEffect(() => {
    if (!container.current) return
    let active = true

    const lookup = async (next: PlacePoint) => {
      const id = ++lastLookup.current
      const current = () => active && id === lastLookup.current
      setStatus('loading')
      try {
        const found: Partial<Record<ContentLanguage, string>> = {}
        // one language at a time: the free service allows about one request per second
        for (const language of LANGUAGES) {
          found[language] = await reverseGeocode(next, language)
          if (!current()) return
        }
        setNames(found)
        setStatus('idle')
      } catch {
        if (current()) setStatus('error')
      }
    }

    const map = L.map(container.current).setView(
      initial ? [initial.lat, initial.lng] : [START.lat, START.lng],
      initial ? 9 : 6,
    )
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap',
    }).addTo(map)
    const marker = L.circleMarker([0, 0], { radius: 9, color: '#c8642a', weight: 3 })
    if (initial) marker.setLatLng([initial.lat, initial.lng]).addTo(map)
    map.on('click', (event: L.LeafletMouseEvent) => {
      const next = { lat: event.latlng.lat, lng: event.latlng.lng }
      marker.setLatLng(event.latlng).addTo(map)
      setPoint(next)
      void lookup(next)
    })
    // the dialog is still opening when the map is created
    const timer = window.setTimeout(() => map.invalidateSize(), 50)
    return () => {
      active = false
      window.clearTimeout(timer)
      map.remove()
    }
  }, [initial])

  return (
    <div className={styles.dialog}>
      <div ref={container} className={styles.map} />
      <p className={styles.found} aria-live="polite">
        {!point
          ? t('admin.place.clickMap')
          : status === 'loading'
            ? t('admin.place.looking')
            : status === 'error'
              ? t('admin.place.notFound')
              : (names.ru ?? names.en ?? names.ky ?? '')}
      </p>
      <div className={styles.buttons}>
        <Button variant="secondary" onClick={onCancel}>
          {t('admin.common.cancel')}
        </Button>
        <Button
          disabled={!point || status === 'loading'}
          onClick={() => point && onDone(point, names)}
        >
          {t('admin.place.done')}
        </Button>
      </div>
    </div>
  )
}
