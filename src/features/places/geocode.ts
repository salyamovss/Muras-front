export interface PlacePoint {
  lat: number
  lng: number
}

// OpenStreetMap search is free but asks for no more than one request per second,
// which is fine for a person clicking on a map
const NOMINATIM = 'https://nominatim.openstreetmap.org'

interface NominatimAddress {
  city?: string
  town?: string
  village?: string
  hamlet?: string
  suburb?: string
  county?: string
  state?: string
  region?: string
  country?: string
}

function placeName(address: NominatimAddress | undefined, fallback: string) {
  if (!address) return fallback
  const locality =
    address.city ?? address.town ?? address.village ?? address.hamlet ?? address.suburb
  const area = address.state ?? address.region ?? address.county
  return [locality, area, address.country].filter(Boolean).join(', ') || fallback
}

// ky and the original languages often have no names in OpenStreetMap, Russian is the fallback
export async function reverseGeocode(point: PlacePoint, language: string) {
  const url = new URL('/reverse', NOMINATIM)
  url.search = new URLSearchParams({
    lat: String(point.lat),
    lon: String(point.lng),
    format: 'jsonv2',
    zoom: '10',
    'accept-language': language === 'ru' || language === 'en' ? language : `${language},ru`,
  }).toString()
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Geocoding failed: ${response.status}`)
  const data = (await response.json()) as { address?: NominatimAddress; display_name?: string }
  return placeName(data.address, data.display_name ?? '')
}

export const mapLink = (point: PlacePoint) =>
  `https://www.google.com/maps/search/?api=1&query=${point.lat},${point.lng}`
