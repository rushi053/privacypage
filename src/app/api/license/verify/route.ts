import { after, NextRequest, NextResponse } from "next/server";
import { sendLicenseLookupEmail } from "@/lib/email";
import { readLicenseRequest } from "@/lib/license-request";
import { checkLicenseVerifyRateLimit, getClientIp } from "@/lib/rate-limit";
import { sbSelect } from "@/lib/supabase-server";

const EMAIL_LOOKUP_MESSAGE = "If that email has a purchase, we've sent the license key to it.";

export async function POST(req: NextRequest) {
  if (!(await checkLicenseVerifyRateLimit(getClientIp(req)))) {
    return NextResponse.json(
      { error: "rate_limited", message: "Too many license lookups. Please try again in a minute." },
      { status: 429 }
    );
  }

  const parsed = await readLicenseRequest(req);
  if (!parsed.ok) {
    return NextResponse.json(parsed.body, { status: parsed.status });
  }

  try {
    // purchases is RLS-locked with no policies, so this must go through the
    // service-role helpers - the anon key would silently return zero rows.
    let query = "select=doc_type,license_key,created_at";
    if (parsed.lookup.by === "licenseKey") {
      query += `&license_key=eq.${encodeURIComponent(parsed.lookup.licenseKey)}`;
    } else {
      query += `&email=eq.${encodeURIComponent(parsed.lookup.email)}&order=created_at.desc`;
    }

    const purchases = await sbSelect<{ doc_type: string; license_key: string; created_at: string }>(
      "purchases",
      query
    );

    if (parsed.lookup.by === "email") {
      // Email-only lookups never return keys: anyone can type an address, so
      // the keys go to that address and the response is identical whether or
      // not it has purchases. The send runs after the response so timing
      // does not give the answer away either.
      if (purchases.length > 0) {
        const email = parsed.lookup.email;
        const toSend = purchases.map((p) => ({ docType: p.doc_type, licenseKey: p.license_key }));
        after(() => sendLicenseLookupEmail({ to: email, purchases: toSend }));
      }
      return NextResponse.json({ ok: true, message: EMAIL_LOOKUP_MESSAGE });
    }

    if (purchases.length === 0) {
      return NextResponse.json({ found: false, error: "No purchase found" }, { status: 404 });
    }

    const docTypes = purchases.map((p) => ({
      docType: p.doc_type,
      licenseKey: p.license_key,
      createdAt: p.created_at,
    }));

    return NextResponse.json({ found: true, purchases: docTypes });
  } catch (error) {
    console.error("License verify error:", error);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
