"use client";
import { useId, useRef, useState } from "react";
import "./booking-pickers.css";

function Required() {
  return <span className="text-error" aria-hidden="true"> *</span>;
}

const pad = (n: number) => String(n).padStart(2, "0");

export function DateField({
  label, value, error, min: minProp, today, onChange, lang,
}: {
  today: string; label: string; value: string; error?: string; min?: string;
  onChange: (v: string) => void; lang: "ar" | "en";
}) {
  const errorId = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const sel = value ? new Date(value + "T12:00") : null;
  const minD = minProp ? new Date(minProp + "T12:00") : null;
  const todayD = new Date(today + "T12:00");
  const [vy, setVy] = useState(2000);
  const [vm, setVm] = useState(0);
  const ar = lang === "ar";
  const months = lang === "ar"
    ? ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"]
    : ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const dows = lang === "ar"
    ? ["أح","إث","ثل","أر","خم","جم","سب"]
    : ["S","M","T","W","T","F","S"];
  const toggleOpen = () => {
    const d = sel && (!minD || sel >= minD) ? sel : minD ?? todayD;
    setVy(d.getFullYear());
    setVm(d.getMonth());
    ref.current?.showModal();
  };
  const daysInMonth = new Date(vy, vm + 1, 0).getDate();
  const startDow = new Date(vy, vm, 1).getDay();
  const cells: (number | null)[] = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  const prevM = () => { if (vm === 0) { setVm(11); setVy((y) => y - 1); } else setVm((m) => m - 1); };
  const nextM = () => { if (vm === 11) { setVm(0); setVy((y) => y + 1); } else setVm((m) => m + 1); };
  const selectDay = (d: number) => { onChange(`${vy}-${pad(vm + 1)}-${pad(d)}`); ref.current?.close(); };
  const isDisabled = (d: number) => !!minD && new Date(vy, vm, d, 12) < minD;
  const isSel = (d: number) => !!sel && sel.getFullYear() === vy && sel.getMonth() === vm && sel.getDate() === d;
  const isToday = (d: number) => todayD.getFullYear() === vy && todayD.getMonth() === vm && todayD.getDate() === d;
  const display = sel ? `${pad(sel.getDate())}/${pad(sel.getMonth() + 1)}/${sel.getFullYear()}` : "";
  return (
    <div className="rq-field">
      <span>{label}<Required /></span>
      <button type="button" data-invalid={!!error} aria-describedby={error ? errorId : undefined} className="rq-input rq-date-trigger" onClick={toggleOpen} aria-haspopup="dialog" aria-label={label + " " + display}>
        <span style={{ flex: 1, textAlign: "start" }}>
          {display || <span style={{ color: "#526879", fontWeight: 400 }}>{ar ? "اختر التاريخ" : "Choose date"}</span>}
        </span>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="2.5" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      </button>
      {error && <span id={errorId} className="rq-field-error" role="status">{error}</span>}
      <dialog ref={ref} className="rq-cal-pop" aria-label={label} dir={ar ? "rtl" : "ltr"}
        onClick={e => { if (e.target === e.currentTarget) ref.current?.close(); }}>
        <div className="rq-picker-body">
          <div className="rq-cal-header">
            <button type="button" className="rq-cal-nav" disabled={!!minD && new Date(vy, vm, 1, 12) <= minD} aria-label={ar ? "الشهر السابق" : "Previous month"} onClick={prevM}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
            </button>
            <span aria-live="polite" dir={ar ? "rtl" : "ltr"}>{months[vm]} {vy}</span>
            <button type="button" className="rq-cal-nav" aria-label={ar ? "الشهر التالي" : "Next month"} onClick={nextM}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
            </button>
          </div>
          <div className="rq-cal-grid">
            {dows.map((d, i) => <span key={i} className="rq-cal-dow">{d}</span>)}
            {cells.map((d, i) =>
              d ? (
                <button key={i} type="button" aria-pressed={isSel(d)} disabled={isDisabled(d)} onClick={() => selectDay(d)}
                  className={`rq-cal-day${isSel(d) ? " rq-cal-sel" : ""}${isToday(d) && !isSel(d) ? " rq-cal-today" : ""}`}
                >{d}</button>
              ) : <span key={i} />
            )}
          </div>
          <div className="rq-cal-footer">
            <button type="button" className="rq-cal-foot-btn" onClick={() => { onChange(""); ref.current?.close(); }}>
              {lang === "ar" ? "مسح" : "Clear"}
            </button>
            <button type="button" className="rq-cal-foot-btn" disabled={!!minProp && today < minProp}
              onClick={() => { onChange(today); ref.current?.close(); }}>
              {ar ? "اليوم" : "Today"}
            </button>
            <button type="button" className="rq-cal-foot-btn" onClick={() => ref.current?.close()}>
              {ar ? "إلغاء" : "Cancel"}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}

export function TimeField({
  label, value, error, min: minTime, onChange, lang,
}: {
  label: string; value: string; error?: string; min?: string;
  onChange: (v: string) => void; lang: "ar" | "en";
}) {
  const errorId = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState("12:00");
  const ar = lang === "ar";
  const minimum = minTime || "00:00";
  const [hour, minute] = draft.split(":").map(Number);
  const period = hour >= 12 ? 12 : 0;
  const periods = ar ? ["صباحًا", "مساءً"] : ["AM", "PM"];
  const format = (v: string) => {
    const h = Number(v.slice(0, 2));
    return (h % 12 || 12) + v.slice(2) + " " + periods[Number(h >= 12)];
  };
  const display = value ? format(value) : "";
  const openPicker = () => {
    const initialTime = value || "12:00";
    setDraft(initialTime < minimum ? minimum : initialTime);
    ref.current?.showModal();
    requestAnimationFrame(() => {
      ref.current?.querySelectorAll(".rq-time-sel").forEach(el => el.scrollIntoView({block: "center"}));
    });
  };
  const column = (size: number, selected: number, candidate: (i: number) => string,
    title: (i: number) => string, unavailable: (i: number) => boolean) => (
    <div className="rq-time-col">
      {Array.from({ length: size }, (_, i) => (
        <button type="button" key={i} aria-pressed={selected === i} disabled={unavailable(i)}
          className={selected === i ? "rq-time-btn rq-time-sel" : "rq-time-btn"}
          onClick={() => setDraft(candidate(i) < minimum ? minimum : candidate(i))}>
          {title(i)}
        </button>
      ))}
    </div>
  );
  return (
    <div className="rq-field">
      <span>{label}<Required /></span>
      <button type="button" data-invalid={!!error} aria-describedby={error ? errorId : undefined} className="rq-input rq-time-trigger" onClick={openPicker}
        aria-haspopup="dialog" aria-label={label + " " + display}>
        <span style={{ flex: 1, textAlign: "start" }}>
          {display ? <bdi dir="ltr">{display}</bdi> : <span style={{color: "#526879"}}>{ar ? "اختر الوقت" : "Choose time"}</span>}
        </span>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15.5 12" />
        </svg>
      </button>
      {error && <span id={errorId} className="rq-field-error" role="status">{error}</span>}
      <dialog ref={ref} className="rq-time-pop" aria-label={label}
        onClick={e => { if (e.target === e.currentTarget) ref.current?.close(); }}>
        <div className="rq-picker-body">
          <div className="rq-cal-header">
            <strong>{label}</strong>
            {minimum !== "24:00" && <bdi dir="ltr">{format(draft)}</bdi>}
          </div>
          {minimum === "24:00" ? <p>{ar ? "اختر يومًا لاحقًا للعودة" : "Choose a later return date"}</p> : <>
            <div className="rq-time-col-labels" dir="ltr">
              <span>{ar ? "الساعة" : "Hour"}</span>
              <span>{ar ? "الدقيقة" : "Minute"}</span>
              <span>{ar ? "الفترة" : "Period"}</span>
            </div>
            <div className="rq-time-cols" dir="ltr">
              {column(12, hour % 12, i => pad(period+i)+":"+pad(minute), i => pad(i || 12), i => pad(period+i)+":59" < minimum)}
              {column(60, minute, i => pad(hour)+":"+pad(i), pad, i => pad(hour)+":"+pad(i) < minimum)}
              {column(2, period / 12, i => pad(hour%12+i*12)+":"+pad(minute), i => periods[i], i => i === 0 && minimum >= "12:00")}
            </div>
            <button type="button" className="rq-time-done" disabled={draft < minimum}
              onClick={() => { onChange(draft); ref.current?.close(); }}>
              {ar ? "تأكيد الوقت" : "Confirm time"}
            </button>
          </>}
          <div className="rq-cal-footer">
            <button type="button" className="rq-cal-foot-btn" onClick={() => { onChange(""); ref.current?.close(); }}>{ar ? "مسح" : "Clear"}</button>
            <button type="button" className="rq-cal-foot-btn" onClick={() => ref.current?.close()}>{ar ? "إلغاء" : "Cancel"}</button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
