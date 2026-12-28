"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AddressFields, addressLine, blankDetails, type Details } from "./AddressFields";
import { GoogleLocationDialog } from "./GoogleLocationDialog";
import { buttonClass } from "@/components/Button";
import { CloseIcon, MapPinIcon, Spinner } from "@/components/Icons";
import type { Dict } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";
import type { LimousineAirport } from "@/lib/types";

type Props = {
  fieldError?: (id: string) => string | undefined;
  details?: Details;
  id: string;
  label: string;
  placeholder: string;
  address: string;
  lat: number | null;
  lng: number | null;
  airportId: string | null;
  airports: LimousineAirport[];
  locale: Locale;
  t: Dict["limousine"]["wizard"];
  error?: string;
  onChange: (next: {
    details?: Details;
    address: string;
    lat: number | null;
    lng: number | null;
    airportId: string | null;
  }) => void;
};

const QUICK_HUBS: { nameEn: string; nameAr: string; lat: number; lng: number }[] = [
  { nameEn: "Downtown Cairo", nameAr: "وسط البلد، القاهرة", lat: 30.0444, lng: 31.2357 },
  { nameEn: "New Cairo / 5th Settlement", nameAr: "القاهرة الجديدة / التجمع الخامس", lat: 30.0074, lng: 31.4913 },
  { nameEn: "Sheikh Zayed / 6th of October", nameAr: "الشيخ زايد / 6 أكتوبر", lat: 30.0444, lng: 30.976 },
  { nameEn: "Alexandria (Smouha)", nameAr: "الإسكندرية (سموحة)", lat: 31.2156, lng: 29.9553 },
  { nameEn: "Hurghada", nameAr: "الغردقة", lat: 27.2579, lng: 33.8116 },
  { nameEn: "Sharm El Sheikh", nameAr: "شرم الشيخ", lat: 27.9158, lng: 34.33 },
];

const TILE_SIZE = 256;

function latLngToWorld(lat: number, lng: number, zoom: number) {
  const n = Math.pow(2, zoom);
  const x = ((lng + 180) / 360) * n * TILE_SIZE;
  const latRad = (lat * Math.PI) / 180;
  const y =
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) *
    n *
    TILE_SIZE;
  return { x, y };
}

function worldToLatLng(x: number, y: number, zoom: number) {
  const n = Math.pow(2, zoom);
  const lng = (x / (n * TILE_SIZE)) * 360 - 180;
  const mercN = Math.PI * (1 - (2 * y) / (n * TILE_SIZE));
  const lat = (Math.atan(Math.sinh(mercN)) * 180) / Math.PI;
  return { lat: Number(lat.toFixed(5)), lng: Number(lng.toFixed(5)) };
}

export function LocationMapPicker({
  id,
  fieldError,
  details,
  label,
  placeholder,
  address,
  lat,
  lng,
  airportId,
  airports,
  locale,
  t,
  error,
  onChange,
}: Props) {
  const [modalOpen, setModalOpen] = useState(false);

  const [fallback, setFallback] = useState(false);
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim();

  function selectAirport(a: LimousineAirport) {
    const displayName = locale === "ar" ? a.nameAr : a.nameEn;
    onChange({
      address: `${displayName} (${a.code})`,
      lat: a.lat,
      lng: a.lng,
      airportId: a.id,
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold text-navy">
          {label} <span className="text-error">*</span>
        </label>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 py-1.5 bg-turquoise/10 text-xs font-semibold text-navy transition-[transform,background-color] duration-150 ease-out hover:bg-turquoise/10 active:scale-[0.97]"
        >
          <MapPinIcon size={14} />
          {t.pickOnMap}
        </button>
      </div>

      {details ? (
        <AddressFields fieldError={fieldError} id={id} value={details} locale={locale} onChange={next => {
          const changedArea = (details.governorate && details.governorate !== next.governorate) ||
            (details.city && details.city !== next.city);
          onChange({ details: next, address: addressLine(next, locale), airportId: null,
            lat: changedArea ? null : lat, lng: changedArea ? null : lng });
        }} />
      ) : (
      <div className="relative">
        <input
          id={id}
          type="text"
          value={address}
          onChange={(e) =>
            onChange({
              address: e.target.value,
              lat: airportId || !e.target.value.trim() ? null : lat,
              lng: airportId || !e.target.value.trim() ? null : lng,
              airportId: null,
            })
          }
          placeholder={placeholder}
          className={`min-h-12 w-full rounded-btn border bg-white px-4 text-sm text-navy placeholder:text-ink-muted/60 focus:border-turquoise focus:outline-none ${
            error ? "border-error" : "border-line"
          }`}
        />
      </div>
      )}

      {lat != null && lng != null && (
        <p dir="ltr" className="tabular tabular-nums text-start text-xs text-ink-muted">
          {t.mapPinned
            .replace("{lat}", lat.toFixed(4))
            .replace("{lng}", lng.toFixed(4))}
        </p>
      )}

      {airports.length > 0 && (
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-ink-muted">{t.airportsQuickLabel}</span>
          {airports.map((a) => {
            const active = airportId === a.id;
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => selectAirport(a)}
                className={`min-h-9 rounded-full border px-3 py-1.5 text-xs font-medium transition-[transform,background-color,border-color,color] duration-150 ease-out active:scale-[0.97] ${
                  active
                    ? "border-turquoise bg-turquoise text-navy"
                    : "border-line bg-bg-light text-navy hover:border-turquoise/60"
                }`}
              >
                {locale === "ar" ? a.nameAr : a.nameEn} ({a.code})
              </button>
            );
          })}
        </div>
      )}

      {error && <p className="text-xs font-medium text-error">{error}</p>}

      {modalOpen && createPortal(
        key && !fallback ? (
          <GoogleLocationDialog
            apiKey={key}
            initial={{ lat, lng, address, airportId, details }}
            locale={locale}
            t={t}
            onFallback={() => setFallback(true)}
            onClose={() => setModalOpen(false)}
            onConfirm={picked => {
              onChange(picked);
              setModalOpen(false);
            }}
          />
        ) : (
        <MapPinModal
          initialLat={lat ?? 30.0444}
          initialLng={lng ?? 31.2357}
          initialAddress={address}
          airports={airports}
          locale={locale}
          t={t}
          onClose={() => setModalOpen(false)}
          onConfirm={(picked) => {
            onChange(details ? { ...picked, details: { ...blankDetails, street: picked.address } } : picked);
            setModalOpen(false);
          }}
        />
        ), document.body
      )}
    </div>
  );
}

function MapPinModal({
  initialLat,
  initialLng,
  initialAddress,
  airports,
  locale,
  t,
  onClose,
  onConfirm,
}: {
  initialLat: number;
  initialLng: number;
  initialAddress: string;
  airports: LimousineAirport[];
  locale: Locale;
  t: Dict["limousine"]["wizard"];
  onClose: () => void;
  onConfirm: (next: {
    address: string;
    lat: number;
    lng: number;
    airportId: string | null;
  }) => void;
}) {
  const [center, setCenter] = useState({ lat: initialLat, lng: initialLng });
  const [pin, setPin] = useState({ lat: initialLat, lng: initialLng });
  const [zoom, setZoom] = useState(11);
  const [addr, setAddr] = useState(initialAddress);
  const [pickedAirportId, setPickedAirportId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<
    { display_name: string; lat: string; lon: string }[]
  >([]);

  const mapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 560, h: 300 });

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const updateSize = () => {
      if (mapRef.current) {
        setSize({
          w: mapRef.current.clientWidth || 560,
          h: mapRef.current.clientHeight || 300,
        });
      }
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("resize", updateSize);
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!query.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=eg&q=${encodeURIComponent(query.trim())}`,
        { headers: { "Accept-Language": locale } },
      );
      if (res.ok) {
        const json = await res.json();
        setResults(Array.isArray(json) ? json : []);
      }
    } catch {
      setResults([]);
    }
    setSearching(false);
  }

  async function reverseGeocode(latVal: number, lngVal: number) {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latVal}&lon=${lngVal}`,
        { headers: { "Accept-Language": locale } },
      );
      if (res.ok) {
        const json = await res.json();
        if (json?.display_name) setAddr(json.display_name);
      }
    } catch {
      /* keep coordinate fallback */
    }
  }

  function handleMapClick(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    const centerWorld = latLngToWorld(center.lat, center.lng, zoom);
    const worldX = centerWorld.x - size.w / 2 + clickX;
    const worldY = centerWorld.y - size.h / 2 + clickY;
    const next = worldToLatLng(worldX, worldY, zoom);
    setPin(next);
    setPickedAirportId(null);
    if (!addr.trim()) {
      setAddr(`${next.lat.toFixed(4)}, ${next.lng.toFixed(4)}`);
    }
    void reverseGeocode(next.lat, next.lng);
  }

  // Compute visible OSM tiles
  const centerWorld = latLngToWorld(center.lat, center.lng, zoom);
  const topLeftX = centerWorld.x - size.w / 2;
  const topLeftY = centerWorld.y - size.h / 2;
  const startTileX = Math.floor(topLeftX / TILE_SIZE);
  const startTileY = Math.floor(topLeftY / TILE_SIZE);
  const endTileX = Math.floor((topLeftX + size.w) / TILE_SIZE);
  const endTileY = Math.floor((topLeftY + size.h) / TILE_SIZE);
  const maxTile = Math.pow(2, zoom);

  const tiles: { x: number; y: number; left: number; top: number; url: string }[] = [];
  for (let tx = startTileX; tx <= endTileX; tx++) {
    for (let ty = startTileY; ty <= endTileY; ty++) {
      if (ty < 0 || ty >= maxTile) continue;
      const wrappedX = ((tx % maxTile) + maxTile) % maxTile;
      tiles.push({
        x: tx,
        y: ty,
        left: tx * TILE_SIZE - topLeftX,
        top: ty * TILE_SIZE - topLeftY,
        url: `https://tile.openstreetmap.org/${zoom}/${wrappedX}/${ty}.png`,
      });
    }
  }

  const pinWorld = latLngToWorld(pin.lat, pin.lng, zoom);
  const pinLeft = pinWorld.x - topLeftX;
  const pinTop = pinWorld.y - topLeftY;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center" role="presentation">
      <button
        type="button"
        tabIndex={-1}
        aria-label={t.mapModalTitle}
        onClick={onClose}
        className="absolute inset-0 bg-navy/60"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.mapModalTitle}
        className="modal-enter relative m-3 flex max-h-[90vh] w-full max-w-2xl flex-col gap-4 overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-6"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-navy">{t.mapModalTitle}</h3>
          <button
            type="button"
            onClick={onClose}
            className="flex size-11 items-center justify-center rounded-full text-ink-muted transition-[transform,background-color,color] duration-150 ease-out hover:bg-bg-light hover:text-navy active:scale-95"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            dir={locale === "ar" ? "rtl" : "ltr"} placeholder={t.mapSearchPlaceholder}
            className="min-h-11 flex-1 rounded-btn border border-line px-3.5 text-sm text-navy focus:border-turquoise focus:outline-none"
          />
          <button type="submit" disabled={searching} className={buttonClass("outline", "min-h-11 px-4 text-sm")}>
            {searching ? <Spinner size={16} /> : t.mapSearchBtn}
          </button>
        </form>

        {results.length > 0 && (
          <ul className="max-h-36 divide-y divide-line overflow-y-auto rounded-btn border border-line bg-bg-light text-sm">
            {results.map((r, idx) => (
              <li key={idx}>
                <button
                  type="button"
                  onClick={() => {
                    const next = { lat: Number(r.lat), lng: Number(r.lon) };
                    setCenter(next);
                    setPin(next);
                    setZoom(14);
                    setAddr(r.display_name);
                    setPickedAirportId(null);
                    setResults([]);
                  }}
                  className="w-full px-3.5 py-2 text-start text-navy hover:bg-white"
                >
                  {r.display_name}
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Quick hubs & airports */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-ink-muted">{t.mapQuickHubs}:</span>
          {airports.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                const next = { lat: a.lat, lng: a.lng };
                setCenter(next);
                setPin(next);
                setZoom(13);
                setAddr(`${locale === "ar" ? a.nameAr : a.nameEn} (${a.code})`);
                setPickedAirportId(a.id);
              }}
              className="rounded-full border border-turquoise/40 bg-turquoise/10 px-2.5 py-1 text-xs font-medium text-navy hover:bg-turquoise/20"
            >
              {a.code}
            </button>
          ))}
          {QUICK_HUBS.map((h) => (
            <button
              key={h.nameEn}
              type="button"
              onClick={() => {
                const next = { lat: h.lat, lng: h.lng };
                setCenter(next);
                setPin(next);
                setZoom(12);
                setAddr(locale === "ar" ? h.nameAr : h.nameEn);
                setPickedAirportId(null);
              }}
              className="rounded-full border border-line bg-bg-light px-2.5 py-1 text-xs font-medium text-navy hover:border-turquoise"
            >
              {locale === "ar" ? h.nameAr : h.nameEn}
            </button>
          ))}
        </div>

        {/* Interactive OSM Tile Map */}
        <div className="relative overflow-hidden rounded-2xl border border-line bg-bg-light">
          <div
            ref={mapRef}
            onClick={handleMapClick}
            className="relative h-64 w-full cursor-crosshair select-none overflow-hidden sm:h-72"
          >
            {tiles.map((tile) => (
              // eslint-disable-next-line @next/next/no-img-element -- OpenStreetMap slippy tiles
              <img
                key={`${zoom}-${tile.x}-${tile.y}`}
                src={tile.url}
                alt=""
                draggable={false}
                style={{
                  position: "absolute",
                  left: tile.left,
                  top: tile.top,
                  width: TILE_SIZE,
                  height: TILE_SIZE,
                }}
                className="pointer-events-none max-w-none"
              />
            ))}

            {/* Pin marker */}
            <div
              style={{ left: pinLeft, top: pinTop }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-full"
            >
              <div className="flex size-9 items-center justify-center rounded-full border-2 border-white bg-navy text-turquoise shadow-lg">
                <MapPinIcon size={18} />
              </div>
            </div>
          </div>

          {/* Zoom controls */}
          <div className="absolute end-3 top-3 flex flex-col gap-1.5">
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => setZoom((z) => Math.min(16, z + 1))}
              className="flex size-11 items-center justify-center rounded-lg border border-line bg-white text-base font-bold text-navy shadow-sm transition-[transform,background-color] duration-150 ease-out hover:bg-bg-light active:scale-95"
            >
              +
            </button>
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => setZoom((z) => Math.max(6, z - 1))}
              className="flex size-11 items-center justify-center rounded-lg border border-line bg-white text-base font-bold text-navy shadow-sm transition-[transform,background-color] duration-150 ease-out hover:bg-bg-light active:scale-95"
            >
              −
            </button>
          </div>

          <span className="absolute bottom-1.5 start-2 rounded bg-white/85 px-1.5 py-0.5 text-[10px] text-ink-muted">
            © OpenStreetMap
          </span>
        </div>

        <p className="text-xs text-ink-muted">{t.mapHint}</p>

        {/* Address & coords preview */}
        <div className="flex flex-col gap-2">
          <input
            type="text"
            value={addr}
            onChange={(e) => {
              setAddr(e.target.value);
              setPickedAirportId(null);
            }}
            className="min-h-11 w-full rounded-btn border border-line px-3.5 text-sm text-navy focus:border-turquoise focus:outline-none"
          />
          <p dir="ltr" className="tabular text-start text-xs text-ink-muted">
            {pin.lat.toFixed(5)}, {pin.lng.toFixed(5)}
          </p>
        </div>

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={buttonClass("outline", "min-h-11 px-5 text-sm")}>
            {t.back}
          </button>
          <button
            type="button"
            onClick={() =>
              onConfirm({
                address: addr.trim() || `${pin.lat.toFixed(4)}, ${pin.lng.toFixed(4)}`,
                lat: pin.lat,
                lng: pin.lng,
                airportId: pickedAirportId,
              })
            }
            className={buttonClass("primary", "min-h-11 px-6 text-sm")}
          >
            {t.mapConfirm}
          </button>
        </div>
      </div>
    </div>
  );
}
