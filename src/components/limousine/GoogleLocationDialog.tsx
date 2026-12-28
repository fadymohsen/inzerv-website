"use client";

import { useEffect, useRef, useState } from "react";
import { importLibrary, setOptions } from "@googlemaps/js-api-loader";
import { buttonClass } from "@/components/Button";
import { CloseIcon } from "@/components/Icons";
import type { Dict } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";

type Point = google.maps.LatLngLiteral;
type Selection = Point & { address: string; airportId: string | null };
type Props = {
  apiKey: string;
  initial: { lat: number | null; lng: number | null; address: string; airportId: string | null };
  locale: Locale;
  t: Dict["limousine"]["wizard"];
  onConfirm: (selection: Selection) => void;
  onFallback: () => void;
  onClose: () => void;
};

let configured = false;

export function GoogleLocationDialog({ apiKey, initial, locale, t, onConfirm, onClose, onFallback }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLDivElement>(null);
  const [original] = useState(initial);
  const [point, setPoint] = useState<Point | null>(
    original.lat != null && original.lng != null ? { lat: original.lat, lng: original.lng } : null,
  );
  const [address, setAddress] = useState(original.address);
  const [airportId, setAirportId] = useState(original.airportId);
  const [status, setStatus] = useState<"loading" | "ready" | "busy" | "failed" | "retry">("loading");
  const ar = locale === "ar";

  useEffect(() => {
    const modal = dialog.current!;
    const container = canvas.current!;
    const host = search.current!;
    modal.showModal();
    let active = true;
    let version = 0;
    let dispose = () => {};
    const fail = () => { if (active) setStatus("failed"); };
    const timer = window.setTimeout(fail, 15000);
    const globals = window as Window & { gm_authFailure?: () => void };
    const previous = globals.gm_authFailure;
    globals.gm_authFailure = fail;

    async function start() {
      if (!configured) {
        setOptions({ key: apiKey, language: locale, region: "EG", v: "weekly" });
        configured = true;
      }
      const [{ Map }, { AdvancedMarkerElement }, { PlaceAutocompleteElement }, { Geocoder }] =
        await Promise.all([importLibrary("maps"), importLibrary("marker"),
          importLibrary("places"), importLibrary("geocoding")]);
      if (!active) return;
      const position = original.lat !== null && original.lng !== null
        ? { lat: original.lat, lng: original.lng } : undefined;
      const map = new Map(container, {
        center: position ?? { lat: 30.0444, lng: 31.2357 },
        zoom: position ? 16 : 8,
        mapId: process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || "DEMO_MAP_ID",
        mapTypeControl: false, streetViewControl: false, fullscreenControl: false,
        clickableIcons: false, gestureHandling: "greedy",
      });
      const marker = new AdvancedMarkerElement({ map, position, gmpDraggable: true, title: t.mapModalTitle });
      const geocoder = new Geocoder();
      const widget = new PlaceAutocompleteElement({ includedRegionCodes: ["eg"] });
      widget.placeholder = t.mapSearchPlaceholder;
      host.append(widget);
      widget.addEventListener("gmp-error", fail);
      function select(location: google.maps.LatLng, text: string) {
        marker.position = location;
        setPoint(location.toJSON());
        setAirportId(null);
        setAddress(text);
      }
      async function move(location: google.maps.LatLng) {
        const id = ++version;
        select(location, "");
        setStatus("busy");
        try {
          const { results } = await geocoder.geocode({ location, language: locale });
          if (active && version === id) setAddress(results[0]?.formatted_address ?? "");
        } catch {
          // A precise pin can still be saved with a manually entered address.
        } finally {
          if (active && version === id) setStatus("ready");
        }
      }
      const click = map.addListener("click", (e: google.maps.MapMouseEvent) => {
        if (e.latLng) void move(e.latLng);
      });
      const drag = marker.addListener("dragend", () => {
        if (marker.position) void move(new google.maps.LatLng(marker.position));
      });
      widget.addEventListener("gmp-select", async (event) => {
        const id = ++version;
        setStatus("busy");
        try {
          const place = (event as google.maps.places.PlacePredictionSelectEvent).placePrediction.toPlace();
          await place.fetchFields({ fields: ["location", "formattedAddress"] });
          if (!active || version !== id) return;
          if (!place.location) throw Error();
          select(place.location, place.formattedAddress ?? "");
          map.setCenter(place.location);
          map.setZoom(17);
          setStatus("ready");
        } catch {
          if (active && version === id) setStatus("retry");
        }
      });
      dispose = () => { click.remove(); drag.remove(); marker.map = null; };
      clearTimeout(timer);
      setStatus(current => current === "failed" ? current : "ready");
    }
    void start().catch(fail);
    return () => {
      active = false;
      clearTimeout(timer);
      globals.gm_authFailure = previous;
      dispose();
      host.replaceChildren();
      container.replaceChildren();
      modal.close();
    };
  }, [apiKey, locale, original, t]);

  return (
    <dialog ref={dialog} onCancel={onClose} aria-label={t.mapModalTitle}
      dir={ar ? "rtl" : "ltr"}
      className="m-auto max-h-[92dvh] w-[min(40rem,94vw)] rounded-2xl bg-white text-navy backdrop:bg-navy/60">
      <div className="flex items-center justify-between bg-navy px-5 py-3 text-white">
        <h3 className="font-semibold">{t.mapModalTitle}</h3>
        <button type="button" className="p-2" aria-label={t.back} onClick={onClose}><CloseIcon size={20} /></button>
      </div>
      <div className="grid gap-3 p-4">
        <div ref={search} />
        <p role="status" className="text-sm text-ink-muted">
          {status === "failed" ? (ar ? "تعذر تحميل خرائط Google" : "Google Maps is unavailable")
            : status === "retry" ? (ar ? "اختر نتيجة أخرى أو حدد نقطة على الخريطة" : "Choose another result or tap the map")
            : status !== "ready" ? t.mapSearching
            : ar ? "ابحث عن مكان أو اضغط على الخريطة واسحب الدبوس لضبط الموقع." : "Search or tap the map, then drag the pin to adjust."}
        </p>
        <div ref={canvas} hidden={status === "failed"} className="h-[38dvh] min-h-48 rounded-xl bg-bg-light" />
        <input aria-label={ar ? "العنوان" : "Address"} placeholder={ar ? "أدخل العنوان بالتفصيل" : "Enter street and building"}
          className="min-h-12 min-w-0 rounded-xl border border-line px-3" dir="auto"
          disabled={status !== "ready"} value={address} onChange={e => setAddress(e.target.value)} />
        <button type="button" className={buttonClass("primary", "disabled:opacity-50")}
          disabled={!point || !address.trim() || status !== "ready"}
          onClick={() => point && onConfirm({ ...point, address: address.trim(), airportId })}>
          {t.mapConfirm}
        </button>
        <button type="button" className="min-h-10 text-sm underline" onClick={onFallback}>
          {ar ? "استخدام خريطة بديلة" : "Use alternate map"}
        </button>
      </div>
    </dialog>
  );
}
