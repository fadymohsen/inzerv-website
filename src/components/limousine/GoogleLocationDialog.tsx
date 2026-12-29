"use client";

import { useEffect, useRef, useState } from "react";
import { importLibrary, setOptions } from "@googlemaps/js-api-loader";
import { AddressFields, addressLine, blankDetails, fromMap, type Details } from "./AddressFields";
import { buttonClass } from "@/components/Button";
import "./location-dialog.css";
import { CheckIcon, MapPinIcon, CloseIcon, Spinner } from "@/components/Icons";
import type { Dict } from "@/dictionaries/en";
import type { Locale } from "@/lib/i18n";

type Point = google.maps.LatLngLiteral;
type Selection = Point & { address: string; airportId: string | null; details?: Details };
type Props = {
  apiKey: string;
  initial: { lockedGovernorate?: string; lat: number | null; lng: number | null; address: string; airportId: string | null; details?: Details };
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
  const [draft, setDetails] = useState(original.details);
  const locked = original.lockedGovernorate;
  const mismatch = !!(locked && draft?.governorate && draft.governorate !== locked);
  const details = draft && locked
    ? { ...draft, governorate: locked, city: mismatch ? "" : draft.city }
    : draft;
  const [address, setAddress] = useState(original.address);
  const [airportId, setAirportId] = useState(original.airportId);
  const [status, setStatus] = useState<"loading" | "ready" | "busy" | "failed" | "retry">("loading");
  const locate = useRef<() => void>(() => {});
  const [locationError, setLocationError] = useState("");
  const ar = locale === "ar";

  useEffect(() => {
    if (status === "failed") onFallback();
  }, [status, onFallback]);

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
      const [{ Map }, { AdvancedMarkerElement, PinElement }, { PlaceAutocompleteElement }, { Geocoder }] =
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
      marker.append(new PinElement({
        background: "#10b7be", borderColor: "#062544", glyphColor: "#062544", scale: 1.18,
      }));
      const geocoder = new Geocoder();
      const widget = new PlaceAutocompleteElement({ includedRegionCodes: ["eg"] });
      widget.placeholder = t.mapSearchPlaceholder;
      host.append(widget);
      widget.addEventListener("gmp-error", fail);
      function select(location: google.maps.LatLng, text: string) {
        setLocationError("");
        marker.position = location;
        setPoint(location.toJSON());
        setAirportId(null);
        setAddress(text);
        if (original.details) setDetails(blankDetails);
      }
      async function move(location: google.maps.LatLng) {
        const id = ++version;
        select(location, "");
        setStatus("busy");
        try {
          const { results } = await geocoder.geocode({ location, language: locale });
          if (active && version === id) {
            setAddress(results[0]?.formatted_address ?? "");
            if (original.details) setDetails(fromMap(results.flatMap(result => result.address_components.filter(c =>
              result === results[0] || c.types.some(type => type.startsWith("administrative_area_") || type === "locality")))
              .map(c => ({ types: c.types, text: c.long_name }))));
          }
        } catch {
          // A precise pin can still be saved with a manually entered address.
        } finally {
          if (active && version === id) setStatus("ready");
        }
      }
      locate.current = () => {
        const id = ++version;
        const unavailable = (error?: GeolocationPositionError) => {
          if (!active || id !== version) return;
          setStatus("ready");
          setLocationError(error?.code === 1
            ? (locale === "ar" ? "اسمح بالوصول إلى موقعك من إعدادات المتصفح أو اختر نقطة على الخريطة." : "Allow location access in your browser or tap the map.")
            : (locale === "ar" ? "تعذر تحديد موقعك. حاول مرة أخرى أو اختر نقطة على الخريطة." : "Location unavailable. Try again or tap the map."));
        };
        if (!navigator.geolocation) return unavailable();
        setLocationError("");
        setStatus("busy");
        navigator.geolocation.getCurrentPosition(({ coords }) => {
          if (!active || id !== version) return;
          const location = new google.maps.LatLng(coords.latitude, coords.longitude);
          map.setCenter(location);
          map.setZoom(17);
          void move(location);
        }, unavailable, { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 });
      };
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
          await place.fetchFields({ fields: ["location", "formattedAddress", "addressComponents"] });
          if (!active || version !== id) return;
          if (!place.location) throw Error();
          select(place.location, place.formattedAddress ?? "");
          if (original.details) {
            const next = fromMap((place.addressComponents ?? []).map(c => ({ types: c.types, text: c.longText ?? "" })));
            setDetails({ ...next, street: next.street || (event as google.maps.places.PlacePredictionSelectEvent).placePrediction.mainText?.text || "" });
          }
          map.setCenter(place.location);
          map.setZoom(17);
          setStatus("ready");
        } catch {
          if (active && version === id) setStatus("retry");
        }
      });
      dispose = () => {
        click.remove();
        drag.remove();
        // Google may destroy the map internally after authentication fails.
        try { marker.map = null; } catch { marker.remove(); }
      };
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
      className="location-dialog m-auto w-[min(42rem,96vw)] overscroll-contain rounded-2xl bg-white text-navy shadow-2xl backdrop:bg-navy/60">
      <header className="flex items-center gap-3 bg-navy px-4 py-3 text-white sm:px-5">
        <span className="text-turquoise"><MapPinIcon size={23} /></span>
        <h3 className="flex-1 text-lg font-semibold">{t.mapModalTitle}</h3>
        <button type="button" className="grid size-10 place-items-center rounded-full bg-white/10 hover:bg-white/20" aria-label={t.back} onClick={onClose}>
          <CloseIcon size={18} />
        </button>
      </header>
      <div className="location-body min-w-0">
        <div ref={search} className="min-h-12 min-w-0" />
        <div className="location-tools flex items-center justify-between gap-2">
          <button type="button" onClick={() => locate.current()} disabled={status === "loading" || status === "busy"}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#dcf7f5] px-3 text-sm font-semibold hover:bg-[#c4efed] disabled:opacity-60">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" fill="currentColor" />
              <path d="M12 1v3m0 16v3M1 12h3m16 0h3" />
            </svg>
            {ar ? "استخدم موقعي الحالي" : "Use my location"}
          </button>
          <p role="status" className="flex items-center gap-2 text-xs text-ink-muted sm:text-sm">
            {status === "retry" ? (ar ? "اختر نتيجة أخرى أو حدد نقطة على الخريطة" : "Choose another result or tap the map")
              : status !== "ready" ? <><Spinner size={16} />{t.mapSearching}</>
              : point ? (ar ? "اسحب الدبوس لضبط الموقع" : "Drag the pin to adjust")
              : (ar ? "اضغط على الخريطة لتحديد الموقع" : "Tap the map to place a pin")}
          </p>
        </div>
        {locationError && <p role="alert" className="text-sm text-error">{locationError}</p>}
        <div ref={canvas} className="location-map rounded-xl bg-bg-light" />
        {details ? (
          <fieldset disabled={mismatch || status !== "ready"} className="min-w-0">
            <legend className="mb-2 text-sm font-semibold">{ar ? "العنوان بالتفصيل" : "Address details"}</legend>
            {mismatch && <p className="text-sm text-error" role="alert">
              {ar ? "اختر موقعًا داخل المحافظة المحددة أو غيّر المسار في الخطوة الأولى." : "Choose a pin in the selected governorate or change your route in Step 1."}
            </p>}
            <AddressFields lockedGovernorate={locked} id="map-street" value={details} locale={locale}
              onChange={next => { if (!mismatch) setDetails(next); }} />
          </fieldset>
        ) : (
        <label className="grid gap-1.5 text-sm font-semibold">
          {ar ? "العنوان بالتفصيل" : "Street address"}
          <textarea rows={2} aria-label={ar ? "العنوان" : "Address"} placeholder={ar ? "أضف اسم الشارع ورقم المبنى" : "Add street and building number"}
            className="w-full resize-y rounded-xl border border-[#baccd6] bg-[#f8fafc] px-3 py-2 text-base font-normal leading-6 focus:border-turquoise focus:outline-none focus:ring-2 focus:ring-turquoise/20"
            dir={ar ? "rtl" : "ltr"} disabled={status !== "ready"} value={address} onChange={e => setAddress(e.target.value)} />
        </label>
        )}
        <div className="location-actions flex items-center gap-3">
          <button type="button" className={buttonClass("primary", "flex-1 disabled:opacity-50")}
            disabled={!point || status !== "ready" || (details ? !details.street.trim() || !details.governorate || !details.city : !address.trim())}
            onClick={() => point && onConfirm({ ...point, address: details ? addressLine(details, locale) : address.trim(), airportId, details })}>
            <CheckIcon size={18} />{t.mapConfirm}
          </button>
          <button type="button" className="min-h-11 px-2 text-sm text-ink-muted hover:underline" onClick={onFallback}>
            {ar ? "خريطة بديلة" : "Alternate map"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
