import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Newsletter | TIMILIA",
  robots: { index: false, follow: false },
};

const messages: Record<string, { title: string; text: string }> = {
  ok: {
    title: "Iscrizione confermata.",
    text: "Grazie! Da ora riceverai le novità di Timilia. Promettiamo di scriverti solo quando abbiamo qualcosa di buono da raccontare.",
  },
  scaduto: {
    title: "Il link non è più valido.",
    text: "Il link di conferma è scaduto o incompleto. Puoi iscriverti di nuovo dal fondo di qualsiasi pagina del sito.",
  },
  errore: {
    title: "Qualcosa non ha funzionato.",
    text: "Non siamo riusciti a completare l'iscrizione. Riprova tra qualche minuto dal fondo di qualsiasi pagina del sito.",
  },
};

export default function NewsletterPage({ searchParams }: { searchParams: { esito?: string } }) {
  const message = messages[searchParams.esito ?? ""] ?? messages.scaduto;
  return (
    <main className="flex min-h-[100svh] items-center justify-center bg-background px-6 text-center">
      <div className="max-w-md">
        <span className="text-[11px] font-medium uppercase tracking-[0.3em] text-gold">Newsletter TIMILIA</span>
        <h1 className="mt-5 text-3xl font-light text-white md:text-4xl">{message.title}</h1>
        <p className="mt-5 text-sm font-light leading-relaxed text-white/60">{message.text}</p>
        <Link
          href="/"
          className="mt-10 inline-block border border-gold/40 px-7 py-3.5 text-[11px] uppercase tracking-[0.22em] text-gold transition-colors hover:bg-gold/10"
        >
          Torna al sito
        </Link>
      </div>
    </main>
  );
}
