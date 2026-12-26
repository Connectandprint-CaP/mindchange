const TOPICS = ["Arbeit", "Alltag", "Familie", "Gesundheit", "Gesellschaft", "Technik"];
const $app = document.getElementById("app"), $nav = document.getElementById("nav");
const db = CONFIG.url && CONFIG.key ? supabase.createClient(CONFIG.url, CONFIG.key) : null;
let user = null, filter = "";

// Kleiner DOM-Helfer: Texte landen nie als HTML in der Seite (Schutz vor XSS).
function el(tag, props = {}, ...kids) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids.flat().filter(Boolean));
  return n;
}
const btn = (text, onclick, className = "") => el("button", { type: "button", textContent: text, onclick, className });
const field = (name, placeholder, o = {}) => el(o.tag || "input", { name, placeholder, required: true, ariaLabel: placeholder, ...o, tag: undefined });
// Feld mit sichtbarer Frage darüber und grauem Beispiel darin.
const question = (name, label, example, o = {}) => el("label", {}, el("b", { textContent: label }),
  field(name, label, { tag: "textarea", placeholder: example, ...o }));
// Öffnet in neuem Tab, damit das ausgefüllte Formular erhalten bleibt.
const pageLink = (page, text) => el("a", { href: "#" + page, target: "_blank", textContent: text });

function form(fields, label, submit) {
  return el("form", { onsubmit: async e => {
    e.preventDefault();
    const b = e.submitter; b.disabled = true;
    await run(() => submit(Object.fromEntries(new FormData(e.target))));
    b.disabled = false;
  } }, fields, el("button", { className: "p", textContent: label }));
}
async function run(action) {
  try { const r = await action(); if (r?.error) throw r.error; return true; }
  catch (e) { alert("Das hat nicht geklappt: " + e.message); return false; }
}
const act = async query => { if (await run(() => query)) render(); };
const go = hash => { if (location.hash === hash) render(); else location.hash = hash; };

const PAGES = {
  regeln: ["Regeln", "Ab 16 Jahren.\nSchreib über dein eigenes Umdenken.\nWidersprich der Sache, nicht der Person.\nKeine Beleidigungen, Hetze, Werbung oder fremden Daten.\nGemeldete Beiträge können gelöscht werden."],
  datenschutz: ["Datenschutz (Entwurf)", "Gespeichert werden: E-Mail, Anzeigename, deine Beiträge, Antworten, Reaktionen und Meldungen.\nDienste: Supabase (Datenbank, Anmeldung), GitHub Pages (Webseite), jsDelivr (Programmbibliothek). Dabei fällt deine IP-Adresse an.\nKeine Werbung, kein Tracking. Dein Konto samt Inhalten kannst du unter „Konto“ löschen.\nVerantwortlich: siehe Impressum."],
  impressum: ["Impressum", CONFIG.impressum || "Noch nicht eingetragen."]
};

const authView = () => el("div", { className: "card" },
  el("h2", { textContent: "Mitmachen" }),
  form([field("name", "Anzeigename", { minLength: 2, maxLength: 30 }), field("email", "E-Mail", { type: "email" }),
    field("password", "Passwort (mind. 8 Zeichen)", { type: "password", minLength: 8 }),
    el("label", {}, el("input", { type: "checkbox", required: true }), " Ich bin mindestens 16, akzeptiere die ",
      pageLink("regeln", "Regeln"), " und habe den ", pageLink("datenschutz", "Datenschutz"), " verstanden.")],
    "Konto erstellen", async d => {
      const r = await db.auth.signUp({ email: d.email, password: d.password, options: { data: { name: d.name }, emailRedirectTo: location.href.split("#")[0] } });
      if (!r.error && !r.data.session) alert("Fast fertig: Bitte bestätige den Link in deiner E-Mail.");
      return r;
    }),
  el("h3", { textContent: "Schon dabei?" }),
  form([field("email", "E-Mail", { type: "email" }), field("password", "Passwort", { type: "password" })], "Anmelden",
    d => db.auth.signInWithPassword(d)),
  btn("Passwort vergessen", async () => {
    const mail = prompt("Deine E-Mail-Adresse:");
    if (mail && await run(() => db.auth.resetPasswordForEmail(mail, { redirectTo: location.href.split("#")[0] }))) alert("E-Mail ist unterwegs.");
  }));

const composer = () => el("div", { className: "card" }, form([
  el("select", { name: "topic", ariaLabel: "Thema" }, TOPICS.map(t => el("option", { textContent: t }))),
  question("before", "Früher dachte ich …", "z. B. KI macht die ganze Arbeit allein.", { maxLength: 280 }),
  question("after", "Heute denke ich …", "z. B. Sie schafft viel, aber den Rest muss ich selbst machen.", { maxLength: 280 }),
  question("why", "Was hat es geändert? (freiwillig)", "z. B. Ich habe es selbst ausprobiert.", { maxLength: 1000, required: false })
], "Umdenken teilen", async d => {
  const r = await db.from("posts").insert(d);
  if (!r.error) render();
  return r;
}));

function postView(p) {
  const mine = p.user_id === user?.id, liked = p.reactions.some(r => r.user_id === user?.id);
  const needLogin = () => alert("Bitte melde dich zuerst an.");
  const report = async () => {
    const reason = prompt("Warum meldest du diesen Beitrag?");
    if (reason && await run(() => db.from("reports").insert({ post_id: p.id, reason: reason.slice(0, 500) }))) alert("Danke, die Meldung ist gespeichert.");
  };
  const replies = p.replies.sort((a, b) => a.created_at.localeCompare(b.created_at)).map(r => el("div", {},
    el("p", {}, el("b", { textContent: r.profiles.name + ": " }), r.body),
    r.user_id === user?.id && btn("Antwort löschen", () => act(db.from("replies").delete().eq("id", r.id)))));
  return el("article", { className: "card" },
    el("small", { textContent: `${p.topic} · ${p.profiles.name} · ${new Date(p.created_at).toLocaleDateString("de-DE")}` }),
    el("p", { className: "before", textContent: p.before }),
    el("p", { className: "after", textContent: p.after }),
    p.why && el("p", { textContent: p.why }),
    el("div", { className: "row" },
      btn(`↻ Bringt mich zum Umdenken · ${p.reactions.length}`, () => !user ? needLogin() : act(liked
        ? db.from("reactions").delete().match({ post_id: p.id, user_id: user.id })
        : db.from("reactions").insert({ post_id: p.id })), liked ? "on" : ""),
      user && (mine ? btn("Löschen", () => confirm("Beitrag löschen?") && act(db.from("posts").delete().eq("id", p.id))) : btn("Melden", report))),
    el("details", {}, el("summary", { textContent: `Antworten (${p.replies.length})` }), replies,
      user && form([field("body", "Deine Antwort", { maxLength: 500 })], "Senden", async d => {
        const r = await db.from("replies").insert({ post_id: p.id, ...d });
        if (!r.error) render();
        return r;
      })));
}

const account = () => el("div", { className: "card" }, el("h2", { textContent: "Konto" }), el("p", { textContent: user.email }),
  form([field("password", "Neues Passwort", { type: "password", minLength: 8 })], "Passwort ändern", async d => {
    const r = await db.auth.updateUser(d); if (!r.error) alert("Passwort geändert."); return r;
  }),
  btn("Konto endgültig löschen", async () => {
    if (confirm("Konto und alle Inhalte unwiderruflich löschen?") && await run(() => db.rpc("delete_account"))) { await db.auth.signOut(); go("#"); }
  }));

let turn = 0;
async function render() {
  const mine = ++turn, page = location.hash.slice(1);
  $nav.replaceChildren(...(user ? [btn("Konto", () => go("#konto")), btn("Abmelden", () => db.auth.signOut())] : []));
  if (PAGES[page]) return $app.replaceChildren(el("div", { className: "card" }, el("h2", { textContent: PAGES[page][0] }), el("p", { textContent: PAGES[page][1] })));
  if (!db) return $app.replaceChildren(el("p", { textContent: "Die Datenbank ist noch nicht verbunden (config.js)." }));
  if (page === "konto" && user) return $app.replaceChildren(account());
  let q = db.from("posts").select("*, profiles!posts_user_id_fkey(name), reactions(user_id), replies(id,body,created_at,user_id,profiles!replies_user_id_fkey(name))")
    .order("created_at", { ascending: false }).limit(50);
  if (filter) q = q.eq("topic", filter);
  const { data, error } = await q;
  if (mine !== turn) return; // veraltete Antwort verwerfen
  const hero = el("h1", {}, el("s", { textContent: "Ich hatte recht." }), el("br"), "Ich habe dazugelernt.");
  $app.replaceChildren(hero, user ? composer() : authView(),
    el("div", { className: "row" }, ["", ...TOPICS].map(t => btn(t || "Alle", () => { filter = t; render(); }, t === filter ? "on" : ""))),
    ...(error ? [el("p", { textContent: "Laden fehlgeschlagen: " + error.message })]
      : data.length ? data.map(postView) : [el("p", { textContent: "Hier steht noch nichts. Mach den Anfang." })]));
}

addEventListener("hashchange", render);
if (db) db.auth.onAuthStateChange((event, session) => {
  const changed = user?.id !== session?.user?.id;
  user = session?.user ?? null;
  if (event === "PASSWORD_RECOVERY") location.hash = "#konto";
  if (changed || event === "INITIAL_SESSION" || event === "PASSWORD_RECOVERY") setTimeout(render);
});
else render();
