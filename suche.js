// Schlagwortsuche für die Prompts auf der Seite „Richtig fragen“.
(() => {
  // Zusätzliche Schlagworte je Prompt (Teil des Namens: Worte).
  const KEYS = {
    "Denkpartner": "idee entscheidung meinung kritik prüfen",
    "80/20": "schnell anfangen arbeit machen",
    "Problemlöser": "problem fehler ursache arbeit",
    "Faktencheck": "prüfen quellen wahr politik news",
    "Schreibstil": "schreiben text mail nachricht post social",
    "KVP": "arbeit lean prozess produktion verbessern",
    "KI-Coach": "lernen erklären verstehen",
    "Perspektivwechsel": "idee problem kreativ blockade",
    "Umsetzer": "idee plan konzept projekt arbeit",
    "Sparringspartner": "idee kreativ kritik",
    "Mindchange": "idee gewohnheit neu kreativ",
    "Demonstrator": "produktion vorführen präsentation arbeit"
  };
  const CHIPS = ["Idee", "Arbeit", "Problem", "Schreiben", "Lernen", "Prüfen"];

  const box = document.getElementById("fragen");
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
  };
  const input = el("input", { type: "search", placeholder: "z. B. Idee, Mail, Problem", ariaLabel: "Prompt suchen" });
  const info = el("small");
  info.setAttribute("role", "status");
  const chips = CHIPS.map(word => el("button", { type: "button", textContent: word, onclick: () => {
    input.value = input.value === word ? "" : word;
    filter();
  } }));
  const search = el("div", { className: "card" }, el("b", { textContent: "🔎 Prompt suchen" }), input, el("div", { className: "row" }, ...chips), info);
  // Direkt unter die Einleitung setzen.
  box.insertBefore(search, box.children[2]);

  function filter() {
    const q = input.value.trim().toLowerCase();
    let hits = 0;
    [...box.children].slice(3).forEach(node => {
      const isPrompt = node.classList.contains("card") && node.querySelector("button.p");
      let show = !q;
      if (q && isPrompt) {
        const name = node.querySelector("h3").textContent;
        const extra = Object.entries(KEYS).find(([part]) => name.includes(part))?.[1] ?? "";
        show = (node.textContent + " " + extra).toLowerCase().includes(q);
        if (show) hits++;
      }
      node.hidden = !show;
    });
    chips.forEach(c => c.classList.toggle("on", c.textContent.toLowerCase() === q));
    info.textContent = !q ? "" : hits ? hits + " passende Prompts" : "Nichts gefunden. Probier ein anderes Wort.";
  }
  input.addEventListener("input", filter);
})();
