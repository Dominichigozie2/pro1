import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { customRequestSchema, fieldErrors } from "@/lib/validation";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { notifyAdmin, sendMail } from "@/lib/email";
import { SITE_URL } from "@/lib/format";

export async function POST(req: Request) {
  const rl = rateLimit(`custom:${clientIp(req.headers)}`, 5, 60_000);
  if (!rl.ok) {
    return NextResponse.json({ error: "Too many submissions. Please wait a minute and try again." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  // Silent honeypot check
  if (typeof body.companyWebsite === "string" && body.companyWebsite.trim().length > 0) {
    return NextResponse.json({ ok: true, id: "received" });
  }

  const parsed = customRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the highlighted fields.", fields: fieldErrors(parsed.error) }, { status: 400 });
  }

  const data = parsed.data;
  const record = await db.customRequest.create({
    data: {
      fullName: data.fullName,
      email: data.email,
      businessName: data.businessName ?? null,
      websiteType: data.websiteType,
      description: data.description,
      budget: data.budget,
      timeline: data.timeline,
      referenceUrl: data.referenceUrl ?? null,
      status: "NEW",
    },
  });

  await Promise.all([
    notifyAdmin(
      `New Custom Website Request — ${data.websiteType}`,
      `From: ${data.fullName} <${data.email}>\nBusiness: ${data.businessName || "—"}\nType: ${data.websiteType}\nBudget: ${data.budget}\nTimeline: ${data.timeline}\nReference: ${data.referenceUrl || "—"}\n\nBrief:\n${data.description}\n\nManage in admin: ${SITE_URL}/admin/requests/${record.id}`,
      data.email,
    ),
    sendMail({
      to: data.email,
      subject: "We received your custom website brief — PRO1.",
      text: `Hi ${data.fullName},\n\nThanks for reaching out to PRO1. We've received your custom project brief (${data.websiteType}, ${data.budget}, ${data.timeline}).\n\nA senior designer & engineer from our studio will review your scope and get back to you within 1 business day with thoughts and next steps.\n\nReference ID: ${record.id}\n\n— PRO1. Studio`,
    }),
  ]);

  return NextResponse.json({ ok: true, id: record.id }, { status: 201 });
}
