/* Memoria locale del ricettario: solo comodità per chi cucina.
   Nessun dato personale, nessun invio al server. Ogni accesso è protetto:
   in navigazione privata o con lo spazio pieno lo storage può fallire. */

const PREFIX = "tera-ricette:v1:";

export function readLocal<T>(key: string, validate: (value: unknown) => value is T): T | null {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    return validate(value) ? value : null;
  } catch {
    return null;
  }
}

export function writeLocal(key: string, value: unknown) {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage non disponibile: si continua senza memoria */
  }
}

export function removeLocal(key: string) {
  try {
    window.localStorage.removeItem(PREFIX + key);
  } catch {
    /* niente da fare */
  }
}
