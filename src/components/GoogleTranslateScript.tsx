"use client";

import { useEffect } from "react";

/**
 * Google Translate viene caricato SOLO se il visitatore ha scelto una lingua
 * diversa dall'italiano (cookie "googtrans" impostato dal LanguageSelector).
 * Chi naviga in italiano non scarica nulla da Google: pagina più leggera,
 * niente script di terze parti e niente controlli continui sulla pagina.
 */
function wantsTranslation(): boolean {
  return /googtrans=\/it\/[a-zA-Z-]+/.test(document.cookie);
}

export default function GoogleTranslateScript() {
  useEffect(() => {
    if (!wantsTranslation()) return;

    type TranslateWindow = Window & {
      googleTranslateElementInit?: () => void;
      google?: {
        translate?: {
          TranslateElement: {
            new (options: Record<string, unknown>, elementId: string): unknown;
            InlineLayout: { SIMPLE: unknown };
          };
        };
      };
    };
    const w = window as TranslateWindow;

    w.googleTranslateElementInit = () => {
      try {
        const TranslateElement = w.google?.translate?.TranslateElement;
        if (!TranslateElement) return;
        new TranslateElement(
          {
            pageLanguage: "it",
            includedLanguages: "it,en,fr,es,de,ja,zh-CN,ar,ru,pt",
            layout: TranslateElement.InlineLayout.SIMPLE,
            autoDisplay: false,
          },
          "google_translate_element",
        );
      } catch {
        // ignore
      }
    };

    if (!document.getElementById("google-translate-script-src")) {
      const script = document.createElement("script");
      script.id = "google-translate-script-src";
      script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.head.appendChild(script);
    }

    // Google inserisce una barra in cima alla pagina: la togliamo.
    // Osserviamo solo i figli diretti del body (non ogni animazione della pagina).
    const cleanUp = () => {
      document.querySelectorAll("body > iframe.goog-te-banner-frame, body > .goog-te-banner-frame").forEach((el) => el.remove());
      if (document.body.style.top) document.body.style.top = "";
    };
    const observer = new MutationObserver(cleanUp);
    observer.observe(document.body, { childList: true });
    const stopTimer = window.setTimeout(() => observer.disconnect(), 15_000);

    return () => {
      observer.disconnect();
      window.clearTimeout(stopTimer);
    };
  }, []);

  return (
    <>
      <div id="google_translate_element" style={{ display: "none" }} />
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .goog-te-banner-frame { display: none !important; }
        .goog-te-gadget { display: none !important; }
        .goog-logo-link { display: none !important; }
        .goog-te-spinner-pos { display: none !important; }
        body { top: 0 !important; position: static !important; }
        .goog-tooltip { display: none !important; }
        .goog-tooltip:hover { display: none !important; }
        .goog-text-highlight { background-color: transparent !important; box-shadow: none !important; }
        #goog-gt-tt { display: none !important; }
        .goog-te-balloon-frame { display: none !important; }
        iframe.goog-te-banner-frame { display: none !important; height: 0 !important; width: 0 !important; }
        .skiptranslate { display: none !important; }
        body > .skiptranslate { display: none !important; }
      `,
        }}
      />
    </>
  );
}
