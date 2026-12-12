import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { SITE_URL } from "./format";

type Mail = { to: string; subject: string; text: string; html?: string; replyTo?: string };

let transport: Transporter | null = null;

function getTransport() {
  if (!process.env.SMTP_HOST) return null;
  if (!transport) {
    const port = Number(process.env.SMTP_PORT || 587);
    transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
  }
  return transport;
}

export async function sendMail(mail: Mail) {
  const t = getTransport();
  const from = process.env.MAIL_FROM || "PRO1. Studio <studio@pro1.studio>";
  if (!t) {
    console.info(`[mail:dev] (SMTP not configured) → ${mail.to} | ${mail.subject}\n${mail.text}`);
    return;
  }
  try {
    await t.sendMail({ from, ...mail, html: mail.html ?? wrapHtml(mail.subject, mail.text) });
  } catch (err) {
    // Email failure must never break the user flow — log and continue
    console.error("[mail] failed to send", err);
  }
}

export async function notifyAdmin(subject: string, text: string, replyTo?: string) {
  const to = process.env.ADMIN_NOTIFY_EMAIL;
  if (!to) return;
  await sendMail({ to, subject: `[PRO1.] ${subject}`, text, replyTo });
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function wrapHtml(title: string, text: string) {
  const body = escapeHtml(text).replace(/\n/g, "<br/>");
  return `<!doctype html><html><body style="margin:0;background:#1E1E1E;color:#D8CBB3;font-family:Inter,Arial,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:40px 24px">
<div style="max-width:560px;margin:0 auto;border:1px solid rgba(216,203,179,.2);padding:32px">
<div style="font-family:monospace;font-size:11px;letter-spacing:.2em;color:#2F6BFF">PRO1. / ${escapeHtml(title).toUpperCase()}</div>
<div style="font-size:15px;line-height:1.7;margin-top:24px">${body}</div>
<div style="margin-top:32px;font-family:monospace;font-size:11px;opacity:.6"><a style="color:#D8CBB3" href="${SITE_URL}">${SITE_URL.replace(/^https?:\/\//, "")}</a></div>
</div></td></tr></table></body></html>`;
}
