import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { contactSchema, fieldErrors } from "@/lib/validation";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { notifyAdmin, sendMail } from "@/lib/email";
import { SITE_URL } from "@/lib/format";

export async function POST(req: Request) {
  const rl = rateLimit(`contact:${clientIp(req.headers)}`, 6, 60_000);
  if (!rl.ok) {
    return NextResponse.json({ error: "Too many messages sent. Please wait a minute and try again." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  if (typeof body.companyWebsite === "string" && body.companyWebsite.trim().length > 0) {
    return NextResponse.json({ ok: true, id: "received" });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the highlighted fields.", fields: fieldErrors(parsed.error) }, { status: 400 });
  }

  const data = parsed.data;
  const record = await db.contactMessage.create({
    data: {
      name: data.name,
      email: data.email,
      subject: data.subject,
      message: data.message,
      status: "NEW",
    },
  });

  await Promise.all([
    notifyAdmin(
      `Contact Message — ${data.subject}`,
      `From: ${data.name} <${data.email}>\nSubject: ${data.subject}\n\n${data.message}\n\nOpen in admin: ${SITE_URL}/admin/messages/${record.id}`,
      data.email,
    ),
    sendMail({
      to: data.email,
      subject: "Message received — PRO1.",
      text: `Hi ${data.name},\n\nThanks for getting in touch with PRO1. We've received your message regarding "${data.subject}" and will reply within 1 business day.\n\n— PRO1. Studio`,
    }),
  ]);

  return NextResponse.json({ ok: true, id: record.id }, { status: 201 });
}
