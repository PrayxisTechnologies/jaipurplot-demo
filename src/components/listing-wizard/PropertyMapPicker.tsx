import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Crosshair, MapPin, Search } from 'lucide-react';
import { LOCATION_AUTOCOMPLETE_SUGGESTIONS } from '@/features/listing-wizard/listingFormTypes';
import type { PlotCoordinates } from '@/types/property';
import { cn } from '@/utils/cn';

interface LeafletLatLng {
  lat: number;
  lng: number;
}

interface LeafletMarkerInstance {
  setLatLng: (coords: [number, number]) => void;
  getLatLng: () => LeafletLatLng;
  on: (event: string, handler: () => void) => void;
}

interface LeafletMapInstance {
  setView: (coords: [number, number], zoom: number) => void;
  on: (event: string, handler: (evt: { latlng: LeafletLatLng }) => void) => void;
  remove: () => void;
  invalidateSize: () => void;
}

interface LeafletGlobal {
  map: (
    container: HTMLElement,
    options?: { center: [number, number]; zoom: number },
  ) => LeafletMapInstance;
  tileLayer: (
    url: string,
    options?: { attribution?: string; maxZoom?: number },
  ) => { addTo: (map: LeafletMapInstance) => void };
  circleMarker?: unknown;
  marker: (
    coords: [number, number],
    options?: { draggable?: boolean },
  ) => LeafletMarkerInstance & { addTo: (map: LeafletMapInstance) => LeafletMarkerInstance };
}

declare global {
  interface Window {
    L?: LeafletGlobal;
  }
}

let leafletLoaderPromise: Promise<LeafletGlobal> | null = null;

function ensureLeafletLoaded(): Promise<LeafletGlobal> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window unavailable'));
  }
  if (window.L) {
    return Promise.resolve(window.L);
  }
  if (leafletLoaderPromise) {
    return leafletLoaderPromise;
  }

  leafletLoaderPromise = new Promise<LeafletGlobal>((resolve, reject) => {
    const existingCss = document.getElementById('leaflet-cdn-css');
    if (!existingCss) {
      const link = document.createElement('link');
      link.id = 'leaflet-cdn-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.async = true;
    script.onload = () => {
      if (window.L) {
        resolve(window.L);
      } else {
        reject(new Error('Leaflet failed to initialize'));
      }
    };
    script.onerror = () => {
      reject(new Error('Unable to load Leaflet map script'));
    };
    document.head.appendChild(script);
  });

  return leafletLoaderPromise;
}

interface PropertyMapPickerProps {
  coordinates: PlotCoordinates;
  locationConfirmed: boolean;
  searchContextText: string;
  error?: string;
  onChangeCoordinates: (coords: PlotCoordinates) => void;
  onConfirmLocation: (coords: PlotCoordinates) => void;
}

interface SearchResultCandidate {
  label: string;
  lat: number;
  lng: number;
}

export function PropertyMapPicker({
  coordinates,
  locationConfirmed,
  searchContextText,
  error,
  onChangeCoordinates,
  onConfirmLocation,
}: PropertyMapPickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMapInstance | null>(null);
  const markerRef = useRef<LeafletMarkerInstance | null>(null);

  const [mapReady, setMapReady] = useState(false);
  const [mapUnavailable, setMapUnavailable] = useState(false);
  const [mapQuery, setMapQuery] = useState(searchContextText);
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResultCandidate[]>([]);
  const [searchMessage, setSearchMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let mapInstance: LeafletMapInstance | null = null;

    ensureLeafletLoaded()
      .then((L) => {
        if (!active || !containerRef.current) return;
        mapInstance = L.map(containerRef.current, {
          center: [coordinates.lat, coordinates.lng],
          zoom: 13,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
          maxZoom: 19,
        }).addTo(mapInstance);

        const marker = L.marker([coordinates.lat, coordinates.lng], {
          draggable: true,
        }).addTo(mapInstance);

        marker.on('dragend', () => {
          const pos = marker.getLatLng();
          onChangeCoordinates({
            lat: Number(pos.lat.toFixed(6)),
            lng: Number(pos.lng.toFixed(6)),
          });
        });

        mapInstance.on('click', (evt) => {
          const next = {
            lat: Number(evt.latlng.lat.toFixed(6)),
            lng: Number(evt.latlng.lng.toFixed(6)),
          };
          marker.setLatLng([next.lat, next.lng]);
          onChangeCoordinates(next);
        });

        mapRef.current = mapInstance;
        markerRef.current = marker;
        setMapReady(true);
        setMapUnavailable(false);

        window.setTimeout(() => {
          mapInstance?.invalidateSize();
        }, 120);
      })
      .catch(() => {
        if (active) {
          setMapUnavailable(true);
        }
      });

    return () => {
      active = false;
      if (mapInstance) {
        mapInstance.remove();
      }
      mapRef.current = null;
      markerRef.current = null;
    };
    // Initialize map once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (markerRef.current && mapRef.current) {
      markerRef.current.setLatLng([coordinates.lat, coordinates.lng]);
      mapRef.current.setView([coordinates.lat, coordinates.lng], 14);
    }
  }, [coordinates.lat, coordinates.lng]);

  const handleGeocodeSearch = async () => {
    const query = mapQuery.trim();
    if (!query) return;

    setSearching(true);
    setSearchMessage(null);

    const localMatches: SearchResultCandidate[] = LOCATION_AUTOCOMPLETE_SUGGESTIONS.filter(
      (item) => item.label.toLowerCase().includes(query.toLowerCase()),
    ).map((item) => ({
      label: item.label,
      lat: item.lat,
      lng: item.lng,
    }));

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&countrycodes=in&limit=4&q=${encodeURIComponent(
          query,
        )}`,
      );
      if (response.ok) {
        const json = (await response.json()) as Array<{
          display_name: string;
          lat: string;
          lon: string;
        }>;
        const osmResults: SearchResultCandidate[] = json.map((item) => ({
          label: item.display_name,
          lat: Number(Number(item.lat).toFixed(6)),
          lng: Number(Number(item.lon).toFixed(6)),
        }));
        const combined = [...osmResults, ...localMatches].slice(0, 5);
        setSearchResults(combined);
        if (combined.length > 0) {
          onChangeCoordinates({ lat: combined[0].lat, lng: combined[0].lng });
          setSearchMessage(
            'Preview updated from search. Drag or click the pin if needed, then click "Use This Location".',
          );
        } else {
          setSearchMessage('No exact match found. Click or drag the pin on the map manually.');
        }
      } else if (localMatches.length > 0) {
        setSearchResults(localMatches);
        onChangeCoordinates({ lat: localMatches[0].lat, lng: localMatches[0].lng });
        setSearchMessage('Centered using Jaipur locality index. Click "Use This Location" to confirm.');
      } else {
        setSearchResults([]);
        setSearchMessage('Geocoding unavailable — click directly on the map or enter coordinates.');
      }
    } catch {
      setSearchResults(localMatches);
      if (localMatches.length > 0) {
        onChangeCoordinates({ lat: localMatches[0].lat, lng: localMatches[0].lng });
        setSearchMessage('Offline locality match selected. Click "Use This Location" to confirm.');
      } else {
        setSearchMessage('Geocoding unreachable. Drop pin manually and click "Use This Location".');
      }
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="rounded-lg border border-[#E5EAE7] bg-[#F5F7F6] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#18231F]">
            <MapPin className="h-4 w-4 text-[#08745B]" aria-hidden="true" />
            <span>Interactive Plot Pin &amp; Coordinates</span>
          </h3>
          <p className="text-xs text-[#6B7771]">
            Search an area, click anywhere on the map, or drag the marker, then confirm with{' '}
            <strong>&quot;Use This Location&quot;</strong>.
          </p>
        </div>

        {locationConfirmed ? (
          <span className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-[#08745B]">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Location Confirmed
          </span>
        ) : (
          <span className="rounded border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
            Confirmation Required
          </span>
        )}
      </div>

      {/* Map Search Input */}
      <div className="mb-3 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B7771]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={mapQuery}
            onChange={(e) => setMapQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void handleGeocodeSearch();
              }
            }}
            placeholder="Search locality, landmark, or city on map (e.g., Jagatpura Jaipur)"
            className="w-full rounded-md border border-[#E5EAE7] bg-white py-2 pr-3 pl-9 text-xs text-[#18231F] outline-none focus:border-[#08745B] sm:text-sm"
          />
        </div>
        <button
          type="button"
          onClick={() => void handleGeocodeSearch()}
          disabled={searching}
          className="cursor-pointer rounded-md border border-[#08745B] bg-white px-4 py-2 text-xs font-semibold text-[#08745B] hover:bg-[#EBF5F2] disabled:opacity-50"
        >
          {searching ? 'Searching...' : 'Search Map'}
        </button>
      </div>

      {searchMessage && (
        <p className="mb-2 text-xs font-medium text-[#08745B]">{searchMessage}</p>
      )}

      {searchResults.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {searchResults.map((candidate, idx) => (
            <button
              key={`${candidate.lat}-${candidate.lng}-${idx}`}
              type="button"
              onClick={() =>
                onChangeCoordinates({ lat: candidate.lat, lng: candidate.lng })
              }
              className="max-w-full cursor-pointer truncate rounded border border-[#E5EAE7] bg-white px-2.5 py-1 text-[11px] font-medium text-[#18231F] hover:border-[#08745B]"
            >
              {candidate.label}
            </button>
          ))}
        </div>
      )}

      {/* Map Viewport (Leaflet or Interactive Offline Canvas Fallback) */}
      <div className="relative overflow-hidden rounded-md border border-[#E5EAE7] bg-white">
        {!mapUnavailable ? (
          <div
            ref={containerRef}
            className="h-64 w-full sm:h-72"
            aria-label="Interactive OpenStreetMap plot location picker"
          />
        ) : (
          <button
            type="button"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratioX = (e.clientX - rect.left) / rect.width - 0.5;
              const ratioY = (e.clientY - rect.top) / rect.height - 0.5;
              onChangeCoordinates({
                lat: Number((26.85 - ratioY * 0.25).toFixed(6)),
                lng: Number((75.8 + ratioX * 0.3).toFixed(6)),
              });
            }}
            className="relative flex h-64 w-full cursor-crosshair flex-col items-center justify-center bg-[#EBF5F2] p-4 text-center sm:h-72"
          >
            <Crosshair className="h-8 w-8 text-[#08745B]" aria-hidden="true" />
            <p className="mt-2 text-xs font-semibold text-[#18231F]">
              Offline Manual Pin Canvas (Click anywhere to set plot coordinates)
            </p>
            <p className="mt-1 text-[11px] text-[#6B7771]">
              Current pin: {coordinates.lat.toFixed(5)}, {coordinates.lng.toFixed(5)}
            </p>
          </button>
        )}

        {!mapReady && !mapUnavailable && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white/80 text-xs font-medium text-[#6B7771]">
            Loading interactive OpenStreetMap...
          </div>
        )}
      </div>

      {/* Lat / Lng Controls + Confirm Action */}
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
        <div className="sm:col-span-4">
          <label
            htmlFor="wizard-lat"
            className="mb-1 block text-[11px] font-semibold text-[#6B7771]"
          >
            Latitude
          </label>
          <input
            id="wizard-lat"
            type="number"
            step="0.000001"
            value={coordinates.lat}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (Number.isFinite(val)) {
                onChangeCoordinates({ lat: val, lng: coordinates.lng });
              }
            }}
            className="w-full rounded-md border border-[#E5EAE7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#18231F] outline-none focus:border-[#08745B]"
          />
        </div>

        <div className="sm:col-span-4">
          <label
            htmlFor="wizard-lng"
            className="mb-1 block text-[11px] font-semibold text-[#6B7771]"
          >
            Longitude
          </label>
          <input
            id="wizard-lng"
            type="number"
            step="0.000001"
            value={coordinates.lng}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (Number.isFinite(val)) {
                onChangeCoordinates({ lat: coordinates.lat, lng: val });
              }
            }}
            className="w-full rounded-md border border-[#E5EAE7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#18231F] outline-none focus:border-[#08745B]"
          />
        </div>

        <div className="sm:col-span-4">
          <button
            type="button"
            onClick={() => onConfirmLocation(coordinates)}
            className={cn(
              'w-full cursor-pointer rounded-md px-3 py-2 text-xs font-semibold transition-colors',
              locationConfirmed
                ? 'border border-[#08745B] bg-[#EBF5F2] text-[#08745B]'
                : 'bg-[#08745B] text-white hover:bg-[#123C32]',
            )}
          >
            {locationConfirmed ? 'Location Confirmed ✓' : 'Use This Location'}
          </button>
        </div>
      </div>

      {error && <p className="mt-2 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
