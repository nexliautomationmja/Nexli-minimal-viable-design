import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getDb } from "@/lib/db";
import { leads } from "@/lib/leads-schema";
import { resolvePartnerRef } from "@/lib/partner-ref-server";
import { scoreLead } from "@/lib/lead-scoring";
import { sendCAPIEvent } from "@/lib/meta-capi";

const GHL_WEBHOOK_URL =
  process.env.GHL_AUDIT_WEBHOOK_URL ||
  "https://services.leadconnectorhq.com/hooks/yamjttuJWWdstfF9N0zu/webhook-trigger/c08ab845-6f7c-4016-bdf0-bbcb6b5782e6";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`form-audit:${ip}`, 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();

    const name =
      typeof body.name === "string" ? body.name.trim().slice(0, 200) : "";
    const email =
      typeof body.email === "string" ? body.email.trim().slice(0, 200) : "";
    const websiteUrl =
      typeof body.websiteUrl === "string"
        ? body.websiteUrl.trim().slice(0, 500)
        : "";
    const firmType =
      typeof body.firmType === "string" ? body.firmType.trim().slice(0, 100) : "";
    const phone =
      typeof body.phone === "string" ? body.phone.trim().slice(0, 30) : "";
    const eventId =
      typeof body.event_id === "string" ? body.event_id : null;

    if (!name || !email || !firmType) {
      return NextResponse.json(
        { error: "Name, email, and firm type are required." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: "Invalid email." }, { status: 400 });
    }

    // Attribution data from client
    const attribution = body.attribution || {};
    // A partner's code (lib/partner-ref): the visitor's own cookie, else the body's.
    const partnerRef = await resolvePartnerRef(attribution);
    const userAgent = req.headers.get("user-agent") || "";

    // Split name into first/last for DB and CAPI
    const nameParts = name.split(" ");
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || "";

    // Score the lead
    const scoring = scoreLead({
      email,
      firstName,
      lastName,
      formSource: "audit",
    });

    // Send to GHL webhook
    const res = await fetch(GHL_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        email,
        websiteUrl,
        firmType,
        phone,
        marketingSmsOptIn: !!body.marketingSmsOptIn,
        nonMarketingSmsOptIn: !!body.nonMarketingSmsOptIn,
        // Attribution for GHL
        utm_source: attribution.utm_source || null,
        utm_medium: attribution.utm_medium || null,
        utm_campaign: attribution.utm_campaign || null,
        fbclid: attribution.fbclid || null,
        landing_page: attribution.landing_page || null,
        // GoHighLevel's Partner field: this route reaches GHL only by its webhook.
        partner: partnerRef,
      }),
    });

    if (!res.ok) {
      console.error("GHL audit webhook failed:", res.status);
      return NextResponse.json(
        { error: "Submission failed." },
        { status: 502 }
      );
    }

    // Insert into leads table (non-blocking)
    const db = getDb();
    if (db) {
      db.insert(leads)
        .values({
          email,
          firstName,
          lastName,
          phone,
          firmName: null,
          websiteUrl,
          firmType,
          leadScore: scoring.classification,
          disqualifyReason:
            scoring.classification === "disqualified" ? scoring.reason : null,
          formSource: "audit",
          fbclid: attribution.fbclid || null,
          fbp: attribution.fbp || null,
          fbc: attribution.fbc || null,
          utmSource: attribution.utm_source || null,
          utmMedium: attribution.utm_medium || null,
          utmCampaign: attribution.utm_campaign || null,
          utmTerm: attribution.utm_term || null,
          utmContent: attribution.utm_content || null,
          landingPage: attribution.landing_page || null,
          referrer: attribution.referrer || null,
          partnerRef,
          metaEventId: eventId,
          ipAddress: ip,
          userAgent,
          marketingSmsOptIn: !!body.marketingSmsOptIn,
          nonMarketingSmsOptIn: !!body.nonMarketingSmsOptIn,
        })
        .catch(() => {
          console.error("[Audit] DB insert failed");
        });
    }

    // Fire CAPI Lead event (deduplicates with browser pixel via event_id)
    if (eventId) {
      sendCAPIEvent({
        event_name: "Lead",
        event_time: Math.floor(Date.now() / 1000),
        event_id: eventId,
        action_source: "website",
        event_source_url: attribution.landing_page || "https://www.nexli.net",
        user_data: {
          em: email,
          ph: phone || undefined,
          fn: firstName || undefined,
          ln: lastName || undefined,
          fbp: attribution.fbp || undefined,
          fbc: attribution.fbc || undefined,
          client_ip_address: ip !== "unknown" ? ip : undefined,
          client_user_agent: userAgent || undefined,
        },
        custom_data: {
          content_name: "Website Brand Audit",
          lead_score: scoring.classification,
          firm_type: firmType,
        },
      }).catch(() => {});
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Audit form error:", error);
    return NextResponse.json(
      { error: "Submission failed." },
      { status: 500 }
    );
  }
}
