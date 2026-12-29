import 'maplibre-gl/dist/maplibre-gl.css'
import Dexie from 'dexie'
import maplibregl from 'maplibre-gl'
import { Protocol, PMTiles, FileSource } from 'pmtiles'
import { useRef, useState, useEffect } from 'react'

export const maps = new Dexie('lifehub-maps')

export const protocol = new Protocol()

export function OfflineMap({ route }) {
  const box = useRef(),
    [file, setFile] = useState()
  useEffect(() => {
    maps.files.get('map').then((r) => r && setFile(r.file))
  }, [])
  useEffect(() => {
    if (!file) return
    const p = new PMTiles(new FileSource(file))
    protocol.add(p)
    let map, gone
    p.getHeader().then((h) => {
      if (gone) return
      const L = (id, type, color) => ({
        id,
        type,
        source: 'base',
        'source-layer': id,
        paint: { [type + '-color']: color },
      })
      const raster = h.tileType !== 1
      map = new maplibregl.Map({
        container: box.current,
        center: route?.[0] || [h.centerLon, h.centerLat],
        zoom: Math.min(14, h.maxZoom),
        attributionControl: { customAttribution: '© OpenStreetMap contributors' },
        style: {
          version: 8,
          sources: {
            base: {
              type: raster ? 'raster' : 'vector',
              url: 'pmtiles://' + file.name,
              tileSize: 256,
            },
          },
          layers: raster
            ? [{ id: 'base', type: 'raster', source: 'base' }]
            : [
                L('earth', 'fill', '#EFF7EC'),
                L('water', 'fill', '#A9D3EA'),
                L('buildings', 'fill', '#DCEDD6'),
                L('roads', 'line', '#8a9a8d'),
              ],
        },
      })
      map.on('load', () => {
        if (!route?.length) return
        map.addSource('r', {
          type: 'geojson',
          data: { type: 'Feature', geometry: { type: 'LineString', coordinates: route } },
        })
        map.addLayer({
          id: 'r',
          type: 'line',
          source: 'r',
          paint: { 'line-color': '#F28C45', 'line-width': 5 },
        })
      })
    })
    return () => {
      gone = true
      map?.remove()
    }
  }, [file, route])
  return (
    <section>
      <h2>Offline map</h2>
      <label>
        Load a .pmtiles map of your area
        <input
          type="file"
          accept=".pmtiles"
          onChange={async (e) => {
            const f = e.target.files[0]
            if (f) {
              await maps.files.put({ id: 'map', file: f })
              setFile(f)
            }
          }}
        />
      </label>
      {file && <div ref={box} style={{ height: 260, borderRadius: 16 }} />}
    </section>
  )
}

maps.version(1).stores({ files: 'id' })

maplibregl.addProtocol('pmtiles', protocol.tile)
