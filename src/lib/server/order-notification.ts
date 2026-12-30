import "server-only";
import { Resend } from "resend";

const ADMIN_EMAIL = "hello@inzerv.com";
const FROM_EMAIL = "Inzerv <hello@inzerv.com>";

type OrderKind = "Government documents" | "Airport service" | "Limousine";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]!);
}

function printable(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return String(value);
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return "[unavailable]";
  }
}

function getReference(order: Record<string, unknown> | null) {
  if (!order) return "Not returned";
  for (const key of ["referenceNumber", "reference", "orderNumber", "id"]) {
    const value = order[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "Not returned";
}

export async function sendOrderNotification({
  kind,
  payload,
  order,
}: {
  kind: OrderKind;
  payload: Record<string, unknown>;
  order: Record<string, unknown> | null;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY is not configured");

  const reference = getReference(order);
  const isArabic = payload.lang === "ar";
  const direction = isArabic ? "rtl" : "ltr";
  const entries = Object.entries(payload).filter(([key]) =>
    !/(password|secret|token|authorization|cardnumber|cvv)/i.test(key),
  );
  const rows = entries.map(([key, value]) => `
    <tr>
      <th style="padding:10px 12px;border-bottom:1px solid #e2eaf0;text-align:${isArabic ? "right" : "left"};color:#526779;font-size:13px;font-weight:600;vertical-align:top">${escapeHtml(key)}</th>
      <td style="padding:10px 12px;border-bottom:1px solid #e2eaf0;color:#062544;font-size:14px;white-space:pre-wrap;overflow-wrap:anywhere">${escapeHtml(printable(value))}</td>
    </tr>`).join("");
  const text = [
    `New Inzerv order: ${kind}`,
    `Reference: ${reference}`,
    "",
    ...entries.map(([key, value]) => `${key}: ${printable(value)}`),
  ].join("\n");

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: ADMIN_EMAIL,
    subject: `[New order] ${kind} · ${reference}`,
    text,
    html: `<!doctype html>
<html lang="${isArabic ? "ar" : "en"}" dir="${direction}"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body dir="${direction}" style="margin:0;padding:32px 12px;background:#f3f6f8;font-family:Arial,Helvetica,sans-serif;color:#062544;text-align:${isArabic ? "right" : "left"}">
  <main style="max-width:680px;margin:auto;background:#fff;border:1px solid #dbe6eb;border-radius:18px;overflow:hidden">
    <header style="padding:22px 26px;background:#062544;border-top:5px solid #10b7be;color:#fff">
      <p style="margin:0 0 6px;color:#72e4df;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase">Inzerv order notification</p>
      <h1 style="margin:0;font-size:22px">New ${escapeHtml(kind)} order</h1>
    </header>
    <section style="padding:22px 26px">
      <p style="margin:0 0 18px;color:#526779">A new order was submitted and saved in the dashboard.</p>
      <p style="margin:0 0 18px;padding:14px 16px;background:#e7f8f6;border-radius:12px"><strong>Order reference:</strong> <span dir="ltr">${escapeHtml(reference)}</span></p>
      <table dir="${direction}" role="presentation" style="width:100%;border-collapse:collapse">${rows}</table>
    </section>
    <footer style="padding:16px 26px;background:#f3f6f8;color:#526779;font-size:12px">Inzerv · <a href="mailto:${ADMIN_EMAIL}" style="color:#08777b">${ADMIN_EMAIL}</a></footer>
  </main>
</body></html>`,
  });
  if (error) throw new Error(`Resend rejected admin order notification: ${error.name}`);

  const customerEmail = typeof payload.email === "string" ? payload.email.trim() : "";
  if (!customerEmail) throw new Error("Customer email is required to send booking confirmation");
  const customerResult = await resend.emails.send({
    from: FROM_EMAIL,
    to: customerEmail,
    subject: `تم استلام طلبك · ${reference}`,
    text: `عميلنا العزيز،

استلمنا طلبك لدى إنزيرف بنجاح.
رقم الطلب: ${reference}

سيتواصل معك فريق إنزيرف لتأكيد التفاصيل.
شكرًا لثقتك بنا.`,
    html: `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head><body dir="${direction}" style="margin:0;padding:32px 12px;background:#f3f6f8;font-family:Arial,Helvetica,sans-serif;color:#062544;text-align:${isArabic ? "right" : "left"}"><main style="max-width:620px;margin:auto;background:#fff;border:1px solid #dbe6eb;border-radius:18px;overflow:hidden"><header style="padding:24px;background:#062544;border-top:5px solid #10b7be;color:#fff"><div style="color:#72e4df;font-weight:700">INZERV</div><h1 style="margin:10px 0 0;font-size:24px">استلمنا طلبك بنجاح</h1></header><section style="padding:24px"><p>عميلنا العزيز،</p><p>شكرًا لثقتك بإنزيرف. استلمنا طلبك وسيتواصل معك فريقنا لتأكيد التفاصيل.</p><p style="padding:16px;background:#e7f8f6;border-radius:12px">رقم الطلب: <strong dir="ltr">${escapeHtml(reference)}</strong></p><p style="color:#526779">لا يلزم الدفع الآن. سنوافيك بأي تحديث على بيانات التواصل المسجلة.</p></section><footer style="padding:16px 24px;background:#f3f6f8;color:#526779;font-size:13px">للمساعدة: <a href="mailto:${ADMIN_EMAIL}" style="color:#08777b">${ADMIN_EMAIL}</a> · إنزيرف</footer></main></body></html>`,
  });
  if (customerResult.error) throw new Error(`Resend rejected customer confirmation: ${customerResult.error.name}`);

  const passengerEmail = typeof payload.guestEmail === "string" ? payload.guestEmail.trim() : "";
  const notifications = payload.notifications && typeof payload.notifications === "object"
    ? payload.notifications as { tripUpdates?: unknown }
    : undefined;
  const passengerSelected = Array.isArray(notifications?.tripUpdates)
    ? notifications.tripUpdates.includes("passenger")
    : Boolean(passengerEmail);
  if (passengerSelected && passengerEmail && passengerEmail.toLowerCase() !== customerEmail.toLowerCase()) {
    const passengerName = typeof payload.guestName === "string" ? payload.guestName : "عميلنا العزيز";
    const passengerResult = await resend.emails.send({
      from: FROM_EMAIL,
      to: passengerEmail,
      subject: `تفاصيل رحلتك مع إنزيرف · ${reference}`,
      text: `${passengerName}،\n\nتم تسجيل طلب رحلة باسمك لدى إنزيرف.\nرقم الطلب: ${reference}\nسيتواصل معك فريق إنزيرف لإرسال التحديثات وبيانات السائق عند توفرها.\n\nلا تتضمن هذه الرسالة تفاصيل السعر أو البيانات المالية.`,
      html: `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head><body dir="${direction}" style="margin:0;padding:32px 12px;background:#f3f6f8;font-family:Arial,Helvetica,sans-serif;color:#062544;text-align:${isArabic ? "right" : "left"}"><main style="max-width:620px;margin:auto;background:#fff;border:1px solid #dbe6eb;border-radius:18px;overflow:hidden"><header style="padding:24px;background:#062544;border-top:5px solid #10b7be;color:#fff"><div style="color:#72e4df;font-weight:700">INZERV</div><h1 style="margin:10px 0 0;font-size:24px">تفاصيل رحلتك</h1></header><section style="padding:24px"><p>${escapeHtml(passengerName)}،</p><p>تم تسجيل طلب رحلة باسمك لدى إنزيرف. سيتواصل معك فريقنا لإرسال التحديثات وبيانات السائق عند توفرها.</p><p style="padding:16px;background:#e7f8f6;border-radius:12px">رقم الطلب: <strong dir="ltr">${escapeHtml(reference)}</strong></p></section><footer style="padding:16px 24px;background:#f3f6f8;color:#526779;font-size:13px">للمساعدة: <a href="mailto:${ADMIN_EMAIL}" style="color:#08777b">${ADMIN_EMAIL}</a> · إنزيرف</footer></main></body></html>`,
    });
    if (passengerResult.error) throw new Error(`Resend rejected passenger details: ${passengerResult.error.name}`);
  }
}
