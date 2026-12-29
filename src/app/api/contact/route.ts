import { NextResponse } from "next/server";
import { Resend } from "resend";
import { backend, isSameOrigin } from "@/lib/server/backend";

const ADMIN_EMAIL = "hello@inzerv.com";
const FROM_EMAIL = "Inzerv <hello@inzerv.com>";

type Lang = "ar" | "en";

const i18n = {
  en: {
    subject: "We received your message — Inzerv",
    greeting: (name: string) => `Hi ${name},`,
    body: "Thank you for contacting Inzerv. We've received your message, and our customer service team will review it and respond during our working hours: 9:00 AM–9:00 PM, Cairo time.",
    followUp: 'If you would like to add details to your enquiry, you can reply to this email or contact us through the <a href="https://inzerv.com/en/contact" style="color:#06676d;text-decoration:underline">Contact Us</a> page on the Inzerv website.',
    refLabel: "Reference:",
    topicLabel: "Topic:",
    orderRefLabel: "Order Reference:",
    messageLabel: "Your message:",
    regards: "Best regards,",
    team: "The Inzerv Team",
    company: "Inzerv Group for Digital Marketing and Brokerage",
    dir: "ltr" as const,
    lang: "en",
  },
  ar: {
    subject: "استلمنا رسالتك — إنزيرف",
    greeting: (name: string) => `مرحبًا ${name}،`,
    body: "شكرًا لتواصلك مع إنزيرف. تم استلام رسالتك بنجاح، وسيقوم فريق خدمة العملاء بمراجعتها والرد عليك خلال ساعات العمل الرسمية: من الساعة ٩ صباحًا حتى ٩ مساءً بتوقيت القاهرة.",
    followUp: 'إذا رغبت في إضافة أي تفاصيل أخرى إلى استفسارك، يمكنك الرد على هذه الرسالة أو التواصل معنا عبر صفحة <a href="https://inzerv.com/ar/contact" style="color:#06676d;text-decoration:underline">تواصل معنا</a> على موقع إنزيرف.',
    refLabel: "رقم المرجع:",
    topicLabel: "موضوع الرسالة:",
    orderRefLabel: "رقم الطلب المرجعي:",
    messageLabel: "رسالتك:",
    regards: "مع خالص التحية،",
    team: "فريق إنزيرف",
    company: "إنزيرف جروب للتسويق الرقمي والوساطة",
    dir: "rtl" as const,
    lang: "ar",
  },
} as const;

export async function POST(req: Request) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Service unavailable." }, { status: 503 });
  }
  const resend = new Resend(apiKey);
  try {
    const body = await req.json();
    const { name, email, topic, orderRef, message, locale } = body ?? {};

    const service = body?.source === "services";
    const validText = (v: unknown, max: number) =>
      typeof v === "string" && v.trim().length > 0 && v.length <= max;

    if (
      !validText(name, 100) ||
      !validText(email, 254) ||
      !validText(message, 4000) ||
      ((service || topic) && !validText(topic, 100)) ||
      (orderRef && !validText(orderRef, 40))
    ) {
      return NextResponse.json({ error: "Invalid input." }, { status: 400 });
    }

    const cleanEmail = email.trim();
    if (!/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(cleanEmail)) {
      return NextResponse.json({ error: "Invalid email address." }, { status: 400 });
    }

    const lang: Lang = locale === "ar" ? "ar" : "en";
    const ticketRef = generateTicketRef();
    const savedTicket = await backend("/support/tickets/intake", {
      method: "POST",
      body: {
        name: name.trim(),
        email: cleanEmail.toLowerCase(),
        topic: topic ? String(topic).trim() : (lang === "ar" ? "استفسار عام" : "General enquiry"),
        message: message.trim(),
        orderRef: orderRef ? String(orderRef).trim() : "",
        ticketRef,
        locale: lang,
        source: service ? "services" : "contact",
      },
    });
    if (!savedTicket.ok) {
      console.error("Support ticket persistence failed", savedTicket.status);
      return NextResponse.json({ error: "We could not save your enquiry. Please try again." }, { status: 503 });
    }

    const safeName = escapeHtml(name.trim());
    const safeEmail = escapeHtml(cleanEmail);
    const safeTopic = escapeHtml(topic ? String(topic).trim() : "General");
    const safeOrderRef = orderRef ? escapeHtml(String(orderRef).trim()) : "";
    const safeMessage = escapeHtml(message.trim()).replace(/\n/g, "<br />");

    const t = i18n[lang];
    const heading = service ? "New service enquiry" : "New contact message";
    const confirmation = service
      ? (lang === "ar" ? "استلمنا استفسارك عن الخدمة" : "We received your service enquiry")
      : t.subject;
    const { data, error } = await resend.batch.send([
      {
        from: FROM_EMAIL,
        to: ADMIN_EMAIL,
        subject: `[${ticketRef}] ${heading}`,
        html: adminEmail(ticketRef, safeName, safeEmail, safeTopic, safeOrderRef, safeMessage, service, lang),
        text: [heading, ticketRef, name.trim(), cleanEmail, topic, orderRef, message.trim()].filter(Boolean).join("\n"),
        replyTo: cleanEmail,
      },
      {
        from: FROM_EMAIL,
        to: cleanEmail,
        subject: `[${ticketRef}] ${confirmation}`,
        // Keep free-form input out of the customer receipt.
        html: userEmail(t, ticketRef, confirmation),
        text: [confirmation, t.body, `${t.refLabel} ${ticketRef}`, t.followUp.replace(/<[^>]+>/g, ""), t.team].join("\n\n"),
        replyTo: ADMIN_EMAIL,
      },
    ], { batchValidation: "strict" });

    if (error || data?.data?.length !== 2 || !data.data.every(item => item.id)) {
      console.error("Resend contact batch failed", error?.name ?? "Incomplete response");
      return NextResponse.json({ error: "Failed to send message." }, { status: 502 });
    }

    return NextResponse.json({ ok: true, ticketRef });
  } catch (err) {
    console.error("Contact form error:", err);
    return NextResponse.json({ error: "Failed to send message." }, { status: 500 });
  }
}

/* ── Shared layout wrapper ─────────────────────────────────── */

function layout(body: string, dir: "ltr" | "rtl" = "ltr", lang = "en"): string {
  const align = dir === "rtl" ? "right" : "left";
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body style="margin:0;padding:0;background-color:#F5F7F9;font-family:'Inter','Segoe UI','Helvetica Neue',Arial,sans-serif;-webkit-font-smoothing:antialiased">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F5F7F9" dir="${dir}">
    <tr><td align="center" style="padding:40px 16px">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%">

        <!-- Header -->
        <tr><td style="background-color:#FFFFFF;padding:24px 16px;border-radius:16px 16px 0 0;border-left:1px solid #E8ECF0;border-right:1px solid #E8ECF0;border-top:5px solid #10B7BE" align="center">
          <img src="https://inzerv.com/logo_email.png" alt="Inzerv — Designed with purpose. Built on trust. Made for you." width="220" style="display:block;max-width:220px;height:auto" />
        </td></tr>

        <!-- Body -->
        <tr><td style="background-color:#FFFFFF;padding:12px 24px 28px;overflow-wrap:anywhere;border-left:1px solid #E8ECF0;border-right:1px solid #E8ECF0;text-align:${align}">
          ${body}
        </td></tr>

        <!-- Footer -->
        <tr><td style="background-color:#FFFFFF;padding:0 24px 24px;border-left:1px solid #E8ECF0;border-right:1px solid #E8ECF0;border-bottom:1px solid #E8ECF0;border-radius:0 0 16px 16px;text-align:${align}">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr><td style="border-top:1px solid #E8ECF0;padding-top:18px;text-align:center">
              <a href="https://www.inzerv.com/${lang}" style="color:#06676d;font-weight:bold;text-decoration:none">inzerv.com</a> &nbsp; · &nbsp; <a href="mailto:${ADMIN_EMAIL}" style="color:#06676d">${ADMIN_EMAIL}</a>
            </td></tr>
          </table>
        </td></tr>

        <!-- Bottom bar -->
        <tr><td align="center" style="padding:24px 16px 0">
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

/* ── Admin notification email ──────────────────────────────── */

function adminEmail(ticketRef: string, name: string, email: string, topic: string, orderRef: string, message: string, service: boolean, lang: Lang): string {
  return layout(`
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:600;color:#062544">${service ? "New service enquiry" : "New contact message"}</h1>
    <p style="margin:0 0 24px;font-size:14px;color:#667785" dir="ltr">${ticketRef}</p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F5F7F9;border-radius:12px;margin-bottom:24px">
      <tr><td style="padding:20px 24px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="padding:6px 0;font-size:13px;font-weight:500;color:#667785;width:80px;vertical-align:top">Name</td>
            <td style="padding:6px 0;font-size:15px;color:#062544;font-weight:600" dir="auto">${name}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;font-size:13px;font-weight:500;color:#667785;vertical-align:top">Email</td>
            <td style="padding:6px 0;font-size:15px;color:#062544"><a href="mailto:${email}" style="color:#06676d;text-decoration:none">${email}</a></td>
          </tr>
          <tr>
            <td style="padding:6px 0;font-size:13px;font-weight:500;color:#667785;vertical-align:top">${service ? "Service" : "Topic"}</td>
            <td style="padding:6px 0;font-size:15px;color:#062544" dir="auto">${topic}</td>
          </tr>
          ${orderRef ? `<tr>
            <td style="padding:6px 0;font-size:13px;font-weight:500;color:#667785;vertical-align:top">Order Ref</td>
            <td style="padding:6px 0;font-size:15px;color:#062544;font-weight:600" dir="ltr">${orderRef}</td>
          </tr>` : ""}
        </table>
      </td></tr>
    </table>

    <h2 style="margin:0 0 12px;font-size:14px;font-weight:600;color:#062544;text-transform:uppercase;letter-spacing:0.5px">Message</h2>
    <div dir="auto" style="background-color:#F5F7F9;border-left:4px solid #10B7BE;border-radius:0 12px 12px 0;padding:20px 24px;font-size:15px;line-height:1.7;color:#062544">
      ${message}
    </div>
    <p style="color:#46596a;font-size:14px">Reply to this email to contact the customer in ${lang === "ar" ? "Arabic" : "English"}.</p>
  `);
}

/* ── User confirmation email ───────────────────────────────── */

function userEmail(t: (typeof i18n)["en"] | (typeof i18n)["ar"], ticketRef: string, heading: string): string {
  return layout(`
    <h1 style="margin:0 0 16px;font-size:23px;color:#062544">${heading}</h1>
    <p style="margin:0 0 28px;font-size:15px;line-height:1.8;color:#062544">${t.body}</p>

    <!-- Ticket reference -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px">
      <tr><td style="background-color:#062544;border-radius:12px;padding:16px 20px">
        <p style="margin:0 0 2px;font-size:12px;color:rgba(255,255,255,0.6)">${t.refLabel}</p>
        <p style="margin:0;font-size:18px;font-weight:700;color:#FFFFFF;letter-spacing:1px" dir="ltr">${ticketRef}</p>
      </td></tr>
    </table>

    <p style="margin:0 0 28px;font-size:14px;line-height:1.6;color:#667785">${t.followUp}</p>

    <!-- Sign-off -->
    <p style="margin:0 0 4px;font-size:15px;color:#667785">${t.regards}</p>
    <p style="margin:0 0 24px;font-size:15px;font-weight:600;color:#062544">${t.team}</p>

    <div style="border-top:1px solid #E8ECF0;padding-top:20px">
      <p style="margin:0;font-size:13px;color:#667785">${t.company}</p>
    </div>
  `, t.dir, t.lang);
}

/* ── Utility ───────────────────────────────────────────────── */

/** Generates a ticket reference like CS-20261109-A3F7 */
function generateTicketRef(): string {
  const now = new Date();
  const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `CS-${date}-${rand}`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
