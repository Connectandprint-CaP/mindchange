// KI-Bibliothek: feste Vorschläge, ohne Datenbank und ohne Kosten.
(() => {
  const STAND = "Dezember 2026";
  const LIB = {
    "Texte": {
      tools: [
        ["Claude", "https://claude.ai", "Stark bei langen Texten und Dokumenten."],
        ["ChatGPT", "https://chatgpt.com", "Allrounder für Mails, Ideen und kurze Fragen."],
        ["Gemini", "https://gemini.google.com", "Praktisch, wenn du Google-Dienste nutzt."]
      ],
      prompts: [
        "Schreib eine freundliche Mail an [Name]. Ich möchte [Anliegen]. Höchstens 8 Sätze.",
        "Mach diesen Text kürzer und leichter verständlich: [Text]"
      ]
    },
    "Social Media": {
      tools: [
        ["Muse", "https://muse.ai", "KI-Assistent von Meta (ab 18): entwirft Beiträge und Stories und plant mit dir, besonders für Instagram und Facebook. Vor dem Veröffentlichen selbst prüfen; Datenfreigaben in den Einstellungen ansehen."],
        ["ChatGPT", "https://chatgpt.com", "Ideen, Bildunterschriften und Wochenpläne."],
        ["Claude", "https://claude.ai", "Texte in deinem eigenen Tonfall."]
      ],
      prompts: [
        "Plane 5 Beiträge für eine Woche zum Thema [Thema] für [Zielgruppe]. Je Beitrag: Idee, Text, Bildvorschlag, beste Uhrzeit. Nichts ohne meine Freigabe veröffentlichen.",
        "Mach aus diesem Text je einen Beitrag für Instagram, Facebook und LinkedIn: [Text]"
      ]
    },
    "Bilder": {
      tools: [
        ["ChatGPT", "https://chatgpt.com", "Bilder per Beschreibung, gratis nur begrenzt."],
        ["Gemini", "https://gemini.google.com", "Bilder erstellen und ändern, gratis nur begrenzt."]
      ],
      prompts: [
        "Erstelle ein Bild: [Motiv], Stil [Foto oder Zeichnung], Stimmung [warm], Hochformat.",
        "Entwirf eine Geburtstagskarte für [Person], die [Hobby] liebt."
      ]
    },
    "Apps bauen": {
      tools: [
        ["Claude", "https://claude.ai", "Baut kleine Apps und erklärt die Schritte."],
        ["ChatGPT", "https://chatgpt.com", "Hilft bei Code und Fehlersuche."],
        ["Lovable", "https://lovable.dev", "Macht aus einer Beschreibung eine Web-App, gratis mit Guthaben."]
      ],
      prompts: [
        "Baue eine einfache App als eine HTML-Datei: [Zweck]. Große Knöpfe, fürs Handy.",
        "Ich bekomme diesen Fehler: [Fehler]. Erkläre ihn für Laien und zeig die Lösung."
      ]
    },
    "Lernen": {
      tools: [
        ["Gemini Notebook", "https://notebooklm.google", "Beantwortet Fragen zu deinen eigenen Unterlagen (früher NotebookLM)."],
        ["ChatGPT", "https://chatgpt.com", "Erklärt Schritt für Schritt und fragt dich ab."]
      ],
      prompts: [
        "Erkläre mir [Thema] so, dass es ein Kind versteht, mit einem Beispiel.",
        "Stell mir 5 Fragen zu [Thema], eine nach der anderen, und korrigiere mich."
      ]
    },
    "Recherche": {
      tools: [
        ["Perplexity", "https://www.perplexity.ai", "Antworten mit Quellen zum Nachprüfen."],
        ["Gemini", "https://gemini.google.com", "Mit Deep Research für ausführliche Berichte."]
      ],
      prompts: [
        "Was spricht für und was gegen [These]? Nenne Quellen.",
        "Vergleiche [A] und [B] nach Preis, Vorteilen und Nachteilen. Nenne Quellen."
      ]
    },
    "Übersetzen": {
      tools: [
        ["DeepL", "https://www.deepl.com", "Sehr gut beim Übersetzen, gratis mit Mengengrenze."],
        ["ChatGPT", "https://chatgpt.com", "Übersetzt und erklärt den Tonfall."]
      ],
      prompts: [
        "Übersetze ins [Sprache], locker und natürlich: [Text]"
      ]
    },
    "Musik": {
      tools: [
        ["Suno", "https://suno.com", "Ganze Lieder mit Gesang. Gratis nur für private Zwecke."]
      ],
      prompts: [
        "Ein fröhliches Geburtstagslied für [Name], deutsch, Pop, mit Refrain zum Mitsingen."
      ]
    }
  };

  const box = document.getElementById("ki"), app = document.getElementById("app");
  let current = "Texte";
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
  };

  function draw() {
    const entry = LIB[current];
    const tabs = Object.keys(LIB).map(name => el("button", {
      type: "button", textContent: name, className: name === current ? "on" : "",
      onclick: () => { current = name; draw(); }
    }));
    const tools = entry.tools.map(([name, url, text]) => el("div", { className: "card" },
      el("h3", {}, el("a", { href: url, target: "_blank", rel: "noopener", textContent: name })),
      el("p", { textContent: text })));
    const prompts = entry.prompts.map(text => {
      const copy = el("button", { type: "button", className: "p", textContent: "Kopieren" });
      copy.onclick = async () => {
        try { await navigator.clipboard.writeText(text); copy.textContent = "Kopiert ✓"; }
        catch { copy.textContent = "Bitte Text antippen und kopieren"; }
      };
      return el("div", { className: "card" }, el("p", { textContent: text }), copy);
    });
    box.replaceChildren(
      el("h2", { textContent: "Welche KI wofür?" }),
      el("p", { textContent: "Was hast du vor?" }),
      el("div", { className: "row" }, ...tabs),
      ...tools,
      el("h3", { textContent: "Fertige Aufträge zum Kopieren" }),
      el("p", { textContent: "Ersetze die [Klammern] durch deine Angaben." }),
      ...prompts,
      el("small", { textContent: "Stand " + STAND + ". Alle genannten Dienste haben eine Gratis-Stufe mit Grenzen; Angebote ändern sich oft." }));
  }

  function route() {
    const on = location.hash === "#ki";
    box.hidden = !on;
    app.hidden = on;
    if (on) draw();
  }
  addEventListener("hashchange", route);
  route();
})();
