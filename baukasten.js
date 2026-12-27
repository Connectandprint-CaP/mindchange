// Auftrags-Baukasten: fragt nach AUFTRAG und baut daraus den Prompt. Alles bleibt im Browser.
(() => {
  // [Schlüssel, Frage, Beispiel, Antippen-Vorschläge, Satzanfang im fertigen Auftrag]
  const STEPS = [
    ["Auftrag", "Was soll die KI für dich tun?", "z. B. Schreib meinem Vermieter, dass die Heizung ausfällt.", [], "Ich brauche deine Hilfe bei Folgendem:"],
    ["Umfeld", "Für wen ist es und was ist die Lage?", "z. B. Seit 3 Tagen kalt, ich habe schon einmal angerufen.", [], "Zum Hintergrund:"],
    ["Format", "Wie soll das Ergebnis aussehen?", "z. B. Kurze E-Mail", ["E-Mail", "WhatsApp-Nachricht", "Liste", "Schritt-für-Schritt-Anleitung"], "Als Ergebnis wünsche ich mir Folgendes:"],
    ["Tonfall", "Wie soll es klingen?", "z. B. höflich, aber bestimmt", ["freundlich", "sachlich", "locker", "bestimmt"], "Der Ton soll so sein:"],
    ["Rahmen", "Gibt es Grenzen oder Vorgaben?", "z. B. Höchstens 8 Sätze, keine Drohungen.", ["kurz halten", "einfache Sprache"], "Bitte halte dich an diese Vorgaben:"],
    ["Angaben", "Welche Fakten muss die KI kennen?", "z. B. Ausfall seit Montag, Termin bis Freitag.", [], "Diese Fakten sind dabei wichtig:"]
  ];
  // [Stichworte, KI, Adresse]; ohne Treffer gilt der letzte Eintrag.
  const TOOLS = [
    [/bild|foto|logo|zeichn/i, "ChatGPT", "https://chatgpt.com"],
    [/\bapp\b|code|webseite|programm/i, "Claude", "https://claude.ai"],
    [/übersetz/i, "DeepL", "https://www.deepl.com"],
    [/\blied\b|song|musik/i, "Suno", "https://suno.com"],
    [/recherch|quelle|vergleich|stimmt/i, "Perplexity", "https://www.perplexity.ai"],
    [/./, "ChatGPT", "https://chatgpt.com"]
  ];

  const box = document.getElementById("bauen"), app = document.getElementById("app");
  let step = 0, answers = {};
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
  };
  const button = (textContent, onclick, className = "") => el("button", { type: "button", textContent, onclick, className });
  // Stichpunkt zu einem sauberen Satz: groß beginnen, mit Satzzeichen enden.
  const sentence = s => s.charAt(0).toUpperCase() + s.slice(1) + (/[.!?]$/.test(s) ? "" : ".");

  function question() {
    const [key, text, example, ideas] = STEPS[step];
    const input = el("textarea", { rows: 3, value: answers[key] ?? "", placeholder: example, ariaLabel: text });
    const info = el("small", { textContent: step ? "Darf leer bleiben." : "" });
    const go = dir => {
      answers[key] = input.value.trim();
      if (dir > 0 && !step && !answers[key]) { info.textContent = "Schreib kurz, was du vorhast."; return; }
      step += dir;
      draw();
    };
    return el("div", { className: "card" },
      el("small", { textContent: `Frage ${step + 1} von ${STEPS.length} · ${key}` }),
      el("h3", { textContent: text }),
      input,
      el("div", { className: "row" }, ...ideas.map(idea => button(idea, () => { input.value = idea; }))),
      info,
      el("div", { className: "row" },
        ...(step ? [button("Zurück", () => go(-1))] : []),
        button(step === STEPS.length - 1 ? "Auftrag bauen" : "Weiter", () => go(1), "p")));
  }

  function result() {
    const prompt = [
      ...STEPS.filter(([key]) => answers[key]).map(([key, , , , start]) => `${start} ${sentence(answers[key])}`),
      "Prüfe dein Ergebnis am Ende selbst und nenne deine Annahmen und Unsicherheiten. Fehlt dir etwas Wichtiges, frag zuerst nach."
    ].join("\n\n");
    const [, name, url] = TOOLS.find(([words]) => words.test(answers.Auftrag));
    const output = el("textarea", { rows: 12, value: prompt, ariaLabel: "Dein fertiger Auftrag" });
    const copy = button("Kopieren", async () => {
      try { await navigator.clipboard.writeText(output.value); copy.textContent = "Kopiert ✓"; }
      catch { output.select(); copy.textContent = "Text ist markiert, bitte kopieren"; }
    }, "p");
    return el("div", { className: "card" },
      el("h3", { textContent: "Dein fertiger Auftrag" }),
      el("small", { textContent: "Du kannst den Text hier noch ändern." }),
      output,
      el("div", { className: "row" }, copy),
      el("p", {}, "Passt gut dazu: ", el("a", { href: url, target: "_blank", rel: "noopener", textContent: name + " öffnen" })),
      el("div", { className: "row" },
        button("Antworten ändern", () => { step = 0; draw(); }),
        button("Neu anfangen", () => { step = 0; answers = {}; draw(); })));
  }

  function draw() {
    box.replaceChildren(
      el("h2", { textContent: "Auftrag bauen" }),
      el("p", { textContent: "Beantworte ein paar kurze Fragen, am Ende hast du einen fertigen Auftrag für die KI. Deine Eingaben werden nicht gespeichert." }),
      step < STEPS.length ? question() : result());
  }

  function route() {
    const on = location.hash === "#bauen";
    box.hidden = !on;
    app.hidden = on || ["#ki", "#fragen"].includes(location.hash);
  }
  addEventListener("hashchange", route);
  draw();
  route();
})();
