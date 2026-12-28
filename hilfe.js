// Startseite „Was hast du gerade?“: ein Alltagsfall, eine kurze Anleitung.
(() => {
  const GPT = ["ChatGPT", "https://chatgpt.com"], GEM = ["Gemini", "https://gemini.google.com"];
  // [Zeichen, Fall, KI, vorher tun, Satz zum Kopieren, Achtung]
  const CASES = [
    ["📄", "Ich verstehe einen Brief nicht", GPT, "Mach ein Foto vom Brief. Deck vorher Name, Adresse und Nummern ab.", "Erkläre mir diesen Brief in einfachen Worten. Was will man von mir, bis wann, und was passiert, wenn ich nichts tue?", "Fristen selbst im Brief prüfen. Im Zweifel beraten lassen."],
    ["😤", "Ich muss mich beschweren oder widersprechen", GPT, "Schreib in Stichpunkten auf, was passiert ist und was du willst.", "Schreib daraus eine höfliche, aber bestimmte Beschwerde. Frag zuerst nach, wenn etwas Wichtiges fehlt: ", "Bei Amt, Kündigung oder Geld: Frist prüfen und beraten lassen."],
    ["✉️", "Ich muss etwas Schwieriges schreiben", GPT, "Überleg, an wen es geht und was am Ende rauskommen soll.", "Hilf mir, freundlich und ehrlich abzusagen oder um etwas zu bitten. Hier ist die Lage: ", ""],
    ["🍳", "Was koche ich heute?", GPT, "Fotografiere den Kühlschrank oder zähl auf, was da ist.", "Nenne mir 3 einfache Gerichte aus diesen Zutaten, unter 30 Minuten: ", "Allergien immer dazuschreiben und selbst prüfen."],
    ["🔧", "Etwas funktioniert nicht", GEM, "Mach ein Foto vom Gerät oder der Fehlermeldung.", "Das funktioniert nicht. Führe mich Schritt für Schritt durch die Fehlersuche, immer nur ein Schritt: ", "Finger weg von Strom, Gas und Bremsen: Fachmann rufen."],
    ["📚", "Mein Kind hängt bei den Hausaufgaben", GPT, "Mach ein Foto der Aufgabe.", "Erkläre diese Aufgabe kindgerecht. Verrate die Lösung nicht, sondern gib Tipps Schritt für Schritt.", "Setzt euch zusammen davor."],
    ["🎉", "Ich brauche was für einen Anlass", GPT, "Überleg: Wer feiert, was feiert ihr, was mag die Person?", "Gib mir Ideen für Einladung, kurze Rede und Geschenk. Der Anlass: ", ""],
    ["💼", "Bewerbung oder Gespräch mit dem Chef", GPT, "Notier deine Stärken und was du erreichen willst.", "Spiel meinen Gesprächspartner und stell mir eine Frage nach der anderen. Danach gib mir ehrliches Feedback. Darum geht es: ", "Keine Firmengeheimnisse eingeben."],
    ["🖼️", "Ich will ein Foto verbessern", GEM, "Lad dein Foto hoch. Das Original behalten.", "Verbessere Licht, Farben und Schärfe. Verändere keine Gesichter und nichts am Motiv.", "Nur eigene Fotos oder mit Erlaubnis. Gesichter danach genau vergleichen."],
    ["🎵", "Song zum Geburtstag", ["Suno", "https://suno.com"], "Sammle Vorname, Alter und zwei Dinge, die die Person liebt.", "Fröhliches deutsches Geburtstagslied, Pop, Refrain zum Mitsingen. Für: ", "Gratis-Lieder nur für private Zwecke."],
    ["💐", "Ein besonderer Gruß", GPT, "Denk an eine gemeinsame Erinnerung.", "Schreib einen persönlichen Gruß, herzlich und ohne Kitsch, höchstens 5 Sätze. Für wen und unsere Erinnerung: ", ""],
    ["🔍", "Stimmt das wirklich? (Faktencheck)", ["Perplexity", "https://www.perplexity.ai"], "Kopier die Behauptung oder den Link.", "Prüfe diese Behauptung. Trenne Fakten, Meinungen und Vermutungen und nenne Quellen: ", "Quellen selbst anklicken, auch eine KI irrt."]
  ];

  const box = document.getElementById("hilfe"), app = document.getElementById("app");
  let open = null;
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
  };

  function detail([icon, title, [name, url], before, text, warn]) {
    const copy = el("button", { type: "button", className: "p", textContent: "Satz kopieren" });
    copy.onclick = async () => {
      try { await navigator.clipboard.writeText(text); copy.textContent = "Kopiert ✓"; }
      catch { copy.textContent = "Bitte Text antippen und kopieren"; }
    };
    return [
      el("button", { type: "button", textContent: "← Zurück", onclick: () => { open = null; draw(); } }),
      el("h2", { textContent: icon + " " + title }),
      el("div", { className: "card" }, el("h3", { textContent: "1. Vorbereiten" }), el("p", { textContent: before })),
      el("div", { className: "card" }, el("h3", { textContent: "2. Kopieren" }), el("p", { textContent: text }), copy),
      el("div", { className: "card" }, el("h3", { textContent: "3. Einfügen" }),
        el("p", {}, "Öffne ", el("a", { href: url, target: "_blank", rel: "noopener", textContent: name }), ", füg den Satz ein und ergänze deine Angaben.")),
      ...(warn ? [el("p", { textContent: "⚠️ " + warn })] : [])
    ];
  }

  function draw() {
    if (open) box.replaceChildren(...detail(open));
    else box.replaceChildren(
      el("h2", { textContent: "Was hast du gerade?" }),
      el("p", { textContent: "Tipp auf dein Anliegen. Mehr musst du nicht wissen." }),
      ...CASES.map(c => el("button", { type: "button", className: "case", textContent: c[0] + "  " + c[1], onclick: () => { open = c; draw(); scrollTo(0, 0); } })));
  }

  function route() {
    const on = location.hash === "#hilfe";
    box.hidden = !on;
    app.hidden = ["#hilfe", "#bauen", "#ki", "#fragen"].includes(location.hash);
    if (on) { open = null; draw(); }
  }
  addEventListener("hashchange", route);
  route();
})();
