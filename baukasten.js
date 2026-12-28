// Auftrags-Baukasten: erst die Art wählen, dann passende AUFTRAG-Fragen. Alles bleibt im Browser.
(() => {
  const KEYS = ["Auftrag", "Umfeld", "Format", "Tonfall", "Rahmen", "Angaben"];
  // Satzanfänge im fertigen Auftrag, gleiche Reihenfolge wie KEYS.
  const STARTS = ["Ich brauche deine Hilfe bei Folgendem:", "Zum Hintergrund:", "Als Ergebnis wünsche ich mir Folgendes:",
    "Zum Stil:", "Bitte halte dich an diese Vorgaben:", "Außerdem wichtig:"];
  // Je Art: passende KI und sechs Fragen [Frage, Beispiel, Vorschläge].
  const KINDS = {
    "Text oder Nachricht": { tool: ["ChatGPT", "https://chatgpt.com"], steps: [
      ["Was soll geschrieben werden?", "Eine Nachricht an meinen Vermieter, weil die Heizung ausfällt", []],
      ["Wer liest es und was ist passiert?", "Vermieter, seit 3 Tagen kalt, schon einmal angerufen", []],
      ["Welche Art Text?", "Kurze E-Mail", ["E-Mail", "WhatsApp-Nachricht", "Brief", "Social-Media-Beitrag"]],
      ["Wie soll es klingen?", "Höflich, aber bestimmt", ["freundlich", "sachlich", "locker", "bestimmt"]],
      ["Gibt es Grenzen?", "Höchstens 8 Sätze, keine Drohungen", ["kurz halten", "einfache Sprache"]],
      ["Welche Daten gehören rein?", "Ausfall seit Montag, Antwort bis Freitag", []]
    ] },
    "Spiel oder App": { tool: ["Claude", "https://claude.ai"], steps: [
      ["Was für ein Spiel oder eine App willst du?", "Ein Spiel, bei dem man fallende Äpfel fängt", []],
      ["Wer soll es nutzen und wo?", "Meine Kinder, auf dem Handy", ["auf dem Handy", "am Computer", "für Kinder", "für Kollegen"]],
      ["Wie soll man es bekommen?", "Eine einzige HTML-Datei zum Öffnen", ["eine HTML-Datei", "eine Webseite", "erst nur ein Konzept"]],
      ["Wie soll es aussehen und sich anfühlen?", "Bunt, große Knöpfe, lustig", ["bunt", "schlicht", "lustig", "wie ein alter Spielautomat"]],
      ["Was ist dir wichtig oder verboten?", "Kostenlos, ohne Anmeldung, ohne Werbung", ["kostenlos", "ohne Anmeldung", "funktioniert ohne Internet"]],
      ["Was muss unbedingt drin sein?", "Punktestand, 3 Leben, es wird immer schneller", ["Punktestand", "mehrere Level", "Neustart-Knopf"]]
    ] },
    "Bild": { tool: ["ChatGPT", "https://chatgpt.com"], steps: [
      ["Was soll auf dem Bild zu sehen sein?", "Ein Fuchs, der Kaffee trinkt", []],
      ["Wofür brauchst du es?", "Geburtstagskarte für einen Kollegen", []],
      ["Welche Form?", "Hochformat", ["Hochformat", "Querformat", "quadratisch"]],
      ["Welcher Stil?", "Wie gezeichnet, warme Farben", ["Foto", "Zeichnung", "Comic", "Aquarell"]],
      ["Was soll nicht vorkommen?", "Kein Text im Bild", ["kein Text", "keine Menschen"]],
      ["Welche Details sind wichtig?", "Der Fuchs trägt eine Brille", []]
    ] },
    "Etwas anderes": { tool: ["ChatGPT", "https://chatgpt.com"], steps: [
      ["Was willst du erreichen?", "Einen Plan für den Umzug", []],
      ["Was ist die Lage?", "3 Zimmer, in 6 Wochen, wenig Helfer", []],
      ["Wie soll das Ergebnis aussehen?", "Liste mit Wochenplan", ["Liste", "Schritt-für-Schritt-Anleitung", "Tabelle"]],
      ["Wie soll erklärt werden?", "Einfach und knapp", ["einfach", "ausführlich", "locker"]],
      ["Gibt es Grenzen?", "Höchstens 500 Euro", ["wenig Geld", "wenig Zeit"]],
      ["Was muss die KI noch wissen?", "Ich habe kein eigenes Auto", []]
    ] }
  };

  const box = document.getElementById("bauen"), app = document.getElementById("app");
  let kind = null, step = 0, answers = {};
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
  };
  const button = (textContent, onclick, className = "") => el("button", { type: "button", textContent, onclick, className });
  const sentence = s => s.charAt(0).toUpperCase() + s.slice(1) + (/[.!?]$/.test(s) ? "" : ".");
  const restart = () => { kind = null; step = 0; answers = {}; draw(); };

  const choose = () => el("div", { className: "card" },
    el("h3", { textContent: "Worum geht es?" }),
    el("div", { className: "row" }, ...Object.keys(KINDS).map(name => button(name, () => { kind = name; draw(); }))));

  function question() {
    const key = KEYS[step], [text, example, ideas] = KINDS[kind].steps[step];
    const input = el("textarea", { rows: 3, value: answers[key] ?? "", placeholder: "z. B. " + example, ariaLabel: text });
    const info = el("small", { textContent: step ? "Darf leer bleiben." : "" });
    const go = dir => {
      answers[key] = input.value.trim();
      if (dir > 0 && !step && !answers[key]) { info.textContent = "Schreib kurz, was du vorhast."; return; }
      if (dir < 0 && !step) kind = null; else step += dir;
      draw();
    };
    // Vorschläge werden ergänzt, damit man mehrere antippen kann.
    const add = idea => { input.value = input.value ? input.value + ", " + idea : idea; };
    return el("div", { className: "card" },
      el("small", { textContent: `${kind} · Frage ${step + 1} von ${KEYS.length}` }),
      el("h3", { textContent: text }),
      input,
      el("div", { className: "row" }, ...ideas.map(idea => button(idea, () => add(idea)))),
      info,
      el("div", { className: "row" },
        button("Zurück", () => go(-1)),
        button(step === KEYS.length - 1 ? "Auftrag bauen" : "Weiter", () => go(1), "p")));
  }

  function result() {
    const prompt = [
      ...KEYS.map((key, i) => answers[key] ? `${STARTS[i]} ${sentence(answers[key])}` : "").filter(Boolean),
      "Prüfe dein Ergebnis am Ende selbst und nenne deine Annahmen und Unsicherheiten. Fehlt dir etwas Wichtiges, frag zuerst nach."
    ].join("\n\n");
    const [name, url] = KINDS[kind].tool;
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
        button("Neu anfangen", restart)));
  }

  function draw() {
    box.replaceChildren(
      el("h2", { textContent: "Auftrag bauen" }),
      el("p", { textContent: "Beantworte ein paar kurze Fragen, am Ende hast du einen fertigen Auftrag für die KI. Deine Eingaben werden nicht gespeichert." }),
      !kind ? choose() : step < KEYS.length ? question() : result());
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
