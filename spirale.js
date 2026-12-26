// GPDCAST-Spirale auf der Seite „Richtig fragen“.
(() => {
  // [Buchstabe, Zeichen, Name, Erklärung, Beispiel]
  const STEPS = [
    ["G", "🚦", "Go", "Aus einer Vermutung wird ein Versuch: die Hypothese in die Umsetzung bringen.", "„Ein fester Platz spart Sucherei. Wir probieren das.“"],
    ["P", "🗺️", "Plan", "Ziel, Schritte und Zuständige festlegen.", "Welches Werkzeug, welcher Platz, wer macht was?"],
    ["D", "🛠️", "Do", "Im Kleinen ausprobieren.", "Eine Werkbank eine Woche lang umstellen."],
    ["C", "🔍", "Check", "Prüfen: Hat es gebracht, was wir dachten?", "Wird weniger gesucht?"],
    ["A", "🔁", "Act", "Nachbessern oder verwerfen.", "Ein Haken hängt zu hoch: tiefer setzen."],
    ["S", "📏", "Standardisieren", "Das Gute als neue Regel festhalten.", "Foto vom Sollzustand an die Werkbank."],
    ["T", "🎓", "Trainieren", "Allen zeigen und üben, damit es bleibt.", "Kurz einweisen, auch die nächste Schicht."]
  ];
  const svg = (tag, attrs, text = "") => {
    const n = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    n.textContent = text;
    return n;
  };
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
  };
  // Punkt auf der Spirale: i = 0 ist Go (innen), i = 6 ist Trainieren (außen).
  const point = i => {
    const a = (-90 + i * 55) * Math.PI / 180, r = 55 + i * 15;
    return [r * Math.cos(a), r * Math.sin(a)];
  };

  const chart = svg("svg", { viewBox: "-175 -175 350 350", width: "100%", role: "img", "aria-label": "Spirale: Go, Plan, Do, Check, Act, Standardisieren, Trainieren" });
  const line = [];
  for (let i = -0.6; i <= 6.5; i += 0.1) line.push(point(i).join(","));
  chart.append(svg("polyline", { points: line.join(" "), fill: "none", stroke: "var(--acc)", "stroke-width": 5, "stroke-linecap": "round" }));
  STEPS.forEach(([letter, icon], i) => {
    const [x, y] = point(i);
    chart.append(
      svg("circle", { cx: x, cy: y, r: 23, fill: "var(--card)", stroke: "var(--ink)", "stroke-width": 2 }),
      svg("text", { x, y: y - 1, "text-anchor": "middle", "font-size": 18 }, icon),
      svg("text", { x, y: y + 16, "text-anchor": "middle", "font-size": 13, "font-weight": 800, fill: "var(--ink)" }, letter));
  });

  const section = el("section", {},
    el("h2", { textContent: "Die GPDCAST-Spirale" }),
    el("p", { textContent: "Eine Abwandlung des PDCA-Zyklus. Nach „Trainieren“ beginnt die nächste Runde, eine Stufe besser." }),
    chart,
    ...STEPS.map(([letter, icon, name, text, example]) => el("div", { className: "card" },
      el("h3", { textContent: `${icon} ${letter} – ${name}` }),
      el("p", { textContent: text }),
      el("small", { textContent: "Beispiel: " + example }))));

  // Vor die Prompts setzen (zweite Überschrift der Seite).
  const box = document.getElementById("fragen");
  box.insertBefore(section, box.querySelectorAll("h2")[1]);
})();
