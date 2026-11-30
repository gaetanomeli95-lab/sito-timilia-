import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { readNewsletterToken } from "@/lib/newsletter-token";

export async function GET(request: NextRequest) {
  const e = request.nextUrl.searchParams.get("e") || "";
  const t = request.nextUrl.searchParams.get("t") || "";
  const email = readNewsletterToken(e, t);
  const done = new URL("/newsletter", request.nextUrl.origin);

  if (!email) {
    done.searchParams.set("esito", "scaduto");
    return NextResponse.redirect(done, 303);
  }

  try {
    const { error } = await supabaseAdmin
      .from("newsletter_subscribers")
      .upsert({ email }, { onConflict: "email" });
    done.searchParams.set("esito", error ? "errore" : "ok");
  } catch {
    done.searchParams.set("esito", "errore");
  }
  return NextResponse.redirect(done, 303);
}
