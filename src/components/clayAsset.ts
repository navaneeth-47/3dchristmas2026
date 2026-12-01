/**
 * Images for the soft clay 3D version live in src/assets/clay. They go through Vite so each file
 * gets a content hash in its name: the host caches files for a year, and a changed picture must get
 * a new URL to reach returning players. The bytes are copied as-is (no re-encoding).
 * Kept separate so screens can use it without loading three.js.
 */
const files = import.meta.glob<string>('../assets/clay/*.webp', { eager: true, query: '?url', import: 'default' })

const URLS: Record<string, string> = {}
for (const [path, url] of Object.entries(files)) URLS[path.slice(path.lastIndexOf('/') + 1, -'.webp'.length)] = url

export const clayAsset = (name: string) => {
  const url = URLS[name]
  if (!url && import.meta.env.DEV) console.warn(`Missing clay image: ${name}`)
  return url
}
