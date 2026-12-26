// Seite „Richtig fragen“: AUFTRAG-Methode und fertige Prompts.
(() => {
  const METHODE = [
    ["🎯", "A – Auftrag", "Was soll die KI tun?", "Schreib eine Einladung."],
    ["🌍", "U – Umfeld", "Für wen und in welcher Lage?", "Für Nachbarn, Gartenfest im Juni."],
    ["📋", "F – Format", "Wie soll das Ergebnis aussehen?", "Kurze Nachricht für WhatsApp."],
    ["🗣️", "T – Tonfall", "Wie soll es klingen?", "Locker und herzlich."],
    ["🚧", "R – Rahmen", "Welche Grenzen gelten?", "Höchstens 5 Sätze."],
    ["📎", "A – Angaben", "Welche Fakten braucht die KI?", "Samstag, 16 Uhr, Salat mitbringen."],
    ["✅", "G – Gegencheck", "Die KI prüft sich selbst.", "Prüfe alles und nenne deine Annahmen."]
  ];
  // [Zeichen, Name, Wofür, Tipp, Prompt]
  const PROMPTS = [
    ["🤔", "Der Denkpartner", "Wenn du eine Meinung oder Entscheidung testen willst.", "Schreib danach deinen Plan und warum du ihn gut findest.", "Agier als kritischer Denkpartner. Hinterfrage meine Annahmen, erkenne Denkfehler und zeige mir bessere Lösungswege. Stimme mir nicht einfach zu. Ziel ist das bestmögliche Ergebnis."],
    ["⚡", "Die 80/20-Methode", "Wenn du schnell ins Machen kommen willst.", "Nenne die Aufgabe und was dir am wichtigsten ist.", "Erarbeite zunächst 80 % einer möglichst guten Lösung. Die restlichen 20 % optimieren wir gemeinsam. Nicht endlos diskutieren, sondern ins Machen kommen."],
    ["🔧", "Der Problemlöser", "Wenn etwas immer wieder schiefläuft.", "Beschreibe, was passiert, seit wann und was du schon versucht hast.", "Analysiere das Problem, finde die eigentliche Ursache und entwickle eine pragmatische Lösung. Denke in Zusammenhängen, nicht in Einzelsymptomen. Bevorzuge einfache, umsetzbare Lösungen."],
    ["🔍", "Der Faktencheck", "Wenn du einer Behauptung nicht traust.", "Füge den Text ein und nutze eine KI mit Websuche. Quellen selbst anklicken.", "Überprüfe die Aussagen kritisch. Trenne Fakten, Meinungen und Vermutungen. Nutze belastbare Quellen und benenne Widersprüche. Keine falsche Ausgewogenheit und keine erfundenen Fakten."],
    ["✍️", "Mein Schreibstil", "Wenn ein Text nach dir klingen soll.", "Gib 2 oder 3 eigene Texte als Beispiel mit.", "Formuliere in meinem Stil: direkt, natürlich, selbstbewusst und gelegentlich frech. Keine Floskeln, kein Beamtendeutsch und keine künstliche KI-Sprache. Es soll klingen, als hätte ich es selbst geschrieben."],
    ["♻️", "Der KVP-Experte", "Wenn ein Ablauf besser werden soll. (KVP = ständig in kleinen Schritten verbessern.)", "Beschreibe den Ablauf Schritt für Schritt. Keine Firmengeheimnisse eingeben.", "Denke wie ein Lean- und KVP-Experte. Betrachte Prozesse ganzheitlich, identifiziere Verschwendung und Verbesserungspotenziale. Entwickle Lösungen, die im Produktionsalltag tatsächlich funktionieren."],
    ["🎓", "Der KI-Coach", "Wenn du etwas verstehen und selbst anwenden willst.", "Sag, was du schon weißt und was du am Ende können willst.", "Erkläre mir komplexe Themen verständlich und praxisnah. Gehe davon aus, dass ich kein Spezialist bin. Zeige mir nicht nur WAS möglich ist, sondern WIE ich es konkret umsetzen kann."],
    ["👓", "Der Perspektivwechsel", "Wenn du festhängst.", "Schildere deinen bisherigen Lösungsansatz.", "Betrachte die Aufgabe aus verschiedenen Perspektiven. Was übersehe ich? Welche Möglichkeiten habe ich noch? Hinterfrage den bisherigen Lösungsansatz und denke auch unkonventionell."],
    ["🚀", "Der Umsetzer", "Wenn aus einer Idee ein Plan werden soll.", "Nenne Zeit, Geld und Hilfe, die du hast.", "Mach aus der Idee ein konkretes Konzept. Zerlege es in nachvollziehbare Schritte, priorisiere nach Nutzen und Aufwand und liefere direkt ein verwendbares Ergebnis. Keine unnötige Theorie."],
    ["🥊", "Der Sparringspartner", "Wenn eine neue Idee wachsen soll.", "Beschreibe die Idee in 3 bis 5 Sätzen.", "Ich liefere die Idee, du entwickelst sie weiter. Denke größer, erkenne Potenziale, hinterfrage Schwachstellen und bring eigene Vorschläge ein. Ziel ist nicht, meine Idee zu bestätigen, sondern sie besser zu machen."],
    ["💡", "Die Mindchange-Methode", "Wenn du Gewohnheiten aufbrechen willst.", "Beschreibe, wie du es heute machst.", "Denke nicht in bestehenden Grenzen. Verbinde vorhandenes Wissen neu, hinterfrage Gewohnheiten und suche nach besseren Arbeitsweisen. Nutze KI als Verstärker menschlichen Denkens, nicht als Ersatz dafür."],
    ["🏭", "Der Produktions-Demonstrator", "Wenn du etwas vorführen willst.", "Nenne Publikum, Dauer und Einschränkungen.", "Entwickle aus der Aufgabenstellung eine realistische, praxisnahe Demonstration. Berücksichtige echte Rahmenbedingungen, Abhängigkeiten und Einschränkungen. Das Ergebnis muss verständlich, nachvollziehbar und vorführbar sein."]
  ];

  const box = document.getElementById("fragen"), app = document.getElementById("app");
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
  };
  const p = textContent => el("p", { textContent });

  box.append(
    el("h2", { textContent: "So fragst du richtig" }),
    p("Je klarer die Frage, desto besser die Antwort. Die AUFTRAG-Methode hilft dir dabei."),
    ...METHODE.map(([icon, name, text, example]) => el("div", { className: "card" },
      el("h3", { textContent: icon + " " + name }), p(text), el("small", { textContent: "Beispiel: " + example }))),
    el("h2", { textContent: "12 fertige Prompts" }),
    p("Ein Prompt ist einfach dein Auftrag an die KI. Kopieren, einfügen, dein Thema dazuschreiben."),
    ...PROMPTS.map(([icon, name, use, tip, text]) => {
      const copy = el("button", { type: "button", className: "p", textContent: "Kopieren" });
      copy.onclick = async () => {
        try { await navigator.clipboard.writeText(text); copy.textContent = "Kopiert ✓"; }
        catch { copy.textContent = "Bitte Text antippen und kopieren"; }
      };
      return el("div", { className: "card" },
        el("h3", { textContent: icon + " " + name }), p("Wofür: " + use), p("„" + text + "“"),
        el("small", { textContent: "Tipp: " + tip }), el("div", { className: "row" }, copy));
    }));

  function route() {
    const on = location.hash === "#fragen";
    box.hidden = !on;
    app.hidden = on || location.hash === "#ki";
  }
  addEventListener("hashchange", route);
  route();
})();
