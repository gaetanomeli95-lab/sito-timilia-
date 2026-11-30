import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { rateLimit } from "@/lib/server-auth";
import { sendNewsletterConfirmationEmail } from "@/lib/email";
import { createNewsletterToken } from "@/lib/newsletter-token";

export async function POST(request: NextRequest) {
  try {
    if (!rateLimit(request, 5, 60_000)) {
      return NextResponse.json(
        { error: "Troppe richieste. Riprova tra qualche minuto." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json(
        { error: "Indirizzo email non valido" },
        { status: 400 }
      );
    }

    // Doppia conferma: prima mandiamo un'email con un link firmato,
    // l'indirizzo entra in lista solo quando la persona clicca.
    let confirmationSent = false;
    try {
      const { e, t } = createNewsletterToken(email);
      const confirmUrl = `${request.nextUrl.origin}/api/newsletter/confirm?e=${e}&t=${encodeURIComponent(t)}`;
      confirmationSent = await sendNewsletterConfirmationEmail(email, confirmUrl);
    } catch (err) {
      console.error("Newsletter confirmation error:", err);
    }

    if (confirmationSent) {
      return NextResponse.json(
        { success: true, pending: true, message: "Ti abbiamo scritto: conferma dall'email per completare l'iscrizione." },
        { status: 202 }
      );
    }

    // Se l'invio email non è disponibile, il modulo continua a funzionare come prima
    // (così nessuna iscrizione va persa) e lo segnaliamo nei log.
    console.warn("Newsletter: email di conferma non inviata, iscrizione diretta");
    const { error } = await supabaseAdmin
      .from("newsletter_subscribers")
      .upsert({ email }, { onConflict: "email" });

    if (error) {
      return NextResponse.json(
        { error: "Errore durante l'iscrizione" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, message: "Iscrizione completata!" },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Errore durante l'iscrizione" },
      { status: 500 }
    );
  }
}
