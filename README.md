# TIMILIA – sito della pizzeria

Sito di **Timilia – Pizza di Sicilia**, Via Maqueda 221, Palermo → [pizzeriatimilia.com](https://pizzeriatimilia.com)

Fatto con Next.js 14 (App Router), Tailwind CSS, Framer Motion e GSAP.
Pubblicato su **Vercel**: ogni push su `main` va online; ogni altro ramo crea un'anteprima.

## Pagine

| Pagina | Cosa contiene |
| --- | --- |
| `/` | Home: intro video, storia, esperienza, TERA, pizza, fondatore, recensioni, mappa |
| `/la-nostra-pizza` | Il racconto della pizza, con la Bufalina che si compone scorrendo |
| `/tera` | Il progetto senza glutine TERA |
| `/faq`, `/privacy`, `/cookie`, `/termini` | Pagine informative |
| `/account`, `/admin` | Area clienti e pannello amministratore (Supabase) |
| `/newsletter` | Conferma dell'iscrizione alla newsletter |

## Lavorarci in locale

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # controlla che tutto compili prima di pubblicare
npm run lint
```

## Variabili d'ambiente (su Vercel → Settings → Environment Variables)

| Nome | A cosa serve |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Area clienti |
| `SUPABASE_SERVICE_ROLE_KEY` | API del server (admin, recensioni, newsletter) |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `ADMIN_EMAIL` | Invio email |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Shop TERA (al momento spento) |
| `NEWSLETTER_SECRET` *(facoltativa)* | Firma i link di conferma newsletter; se manca usa la service role key |

Senza le variabili Supabase il sito si vede lo stesso: manca solo l'area clienti.

## Database (Supabase → SQL Editor)

- `supabase_security_fix.sql` – **da eseguire**: impedisce agli utenti di modificare il proprio profilo dal browser (compreso `is_admin`).
- `supabase_optimization.sql` – indici e regole di accesso.
- `supabase_favorites.sql` – colonna preferiti.

## Cartelle

- `public/images` – solo le immagini usate dal sito.
- `archivio/` – foto non usate, conservate ma non pubblicate (vedi `archivio/LEGGIMI.md`).
