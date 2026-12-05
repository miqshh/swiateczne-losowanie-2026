const PEOPLE = ["Jagoda", "Sandra", "Wiktoria", "Piotr", "Mikołaj"];
const ORIGIN = "*"; // Publiczna aplikacja bez logowania; żądania nie zawierają cookies.
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "Access-Control-Allow-Origin": ORIGIN } });

function randomIndex(max) {
  const limit = Math.floor(4294967296 / max) * max;
  const value = new Uint32Array(1);
  do { crypto.getRandomValues(value); } while (value[0] >= limit);
  return value[0] % max;
}

export function derangement(people = PEOPLE) {
  if (people.length < 2) throw new Error("Potrzeba co najmniej dwóch osób");
  let shuffled;
  do {
    shuffled = [...people];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = randomIndex(i + 1);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
  } while (shuffled.some((person, i) => person === people[i]));
  return Object.fromEntries(people.map((person, i) => [person, shuffled[i]]));
}

async function draw(db, name, token) {
  // Unikalny klucz 1 zapewnia, że wszystkie równoczesne żądania użyją tej samej mapy.
  await db.prepare("INSERT OR IGNORE INTO draw_state(id, mapping) VALUES (1, ?)").bind(JSON.stringify(derangement())).run();
  // Klucz główny name pozwala tylko pierwszemu żądaniu ujawnić wynik.
  const claim = await db.prepare("INSERT OR IGNORE INTO claims(name, claimed_at, token) VALUES (?, ?, ?)").bind(name, new Date().toISOString(), token).run();
  if (claim.meta.changes !== 1) {
    const previous = await db.prepare("SELECT token FROM claims WHERE name = ?").bind(name).first();
    if (!previous || previous.token !== token) return json({ error: "Ta osoba już wylosowała. Sprawdź wynik na swoim telefonie." }, 409);
  }
  const row = await db.prepare("SELECT mapping FROM draw_state WHERE id = 1").first();
  return json({ recipient: JSON.parse(row.mapping)[name] });
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (request.method === "OPTIONS" && path.startsWith("/api/")) return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": ORIGIN, "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" } });
    if (!env.DB) return json({ error: "Baza danych nie jest podłączona." }, 503);
    try {
      if (request.method === "GET" && path === "/api/status") {
        const { results } = await env.DB.prepare("SELECT name FROM claims").all();
        return json({ claimed: results.map(row => row.name).filter(name => PEOPLE.includes(name)) });
      }
      if (request.method === "POST" && path === "/api/draw") {
        let body;
        try { body = await request.json(); } catch { return json({ error: "Nieprawidłowe dane." }, 400); }
        if (!PEOPLE.includes(body?.name)) return json({ error: "Wybierz imię z listy." }, 400);
        if (typeof body.token !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.token)) return json({ error: "Nieprawidłowy identyfikator losowania." }, 400);
        return await draw(env.DB, body.name, body.token);
      }
      return json({ error: "Nie znaleziono." }, 404);
    } catch (error) {
      console.error("Draw failed", error);
      return json({ error: "Problem z serwerem. Spróbuj ponownie za chwilę." }, 500);
    }
  }
};
