const people = ["Jagoda", "Sandra", "Wiktoria", "Piotr", "Mikołaj"];
const api = (window.DRAW_API_URL || "").replace(/\/$/, "");
const $ = (id) => document.getElementById(id);
const storageKey = "swiateczne-losowanie-2026-v1";
const pendingKey = "swiateczne-losowanie-2026-pending";
let claimed = [];

function savedResult() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    return people.includes(data?.name) && people.includes(data?.recipient) && data.name !== data.recipient ? data : null;
  } catch { return null; }
}
function pendingResult() {
  try { const data = JSON.parse(localStorage.getItem(pendingKey)); return people.includes(data?.name) && typeof data.token === "string" ? data : null; }
  catch { return null; }
}

function showMessage(message) { $("message").textContent = message; $("message").hidden = false; }
function clearMessage() { $("message").hidden = true; }

function render(saved = savedResult()) {
  $("loading").hidden = true;
  $("picker").hidden = !!saved;
  $("returning").hidden = !saved;
  $("result").hidden = true;
  const select = $("person");
  select.replaceChildren(new Option("Wybierz imię", ""));
  for (const name of people) {
    if (!claimed.includes(name)) select.add(new Option(name, name));
  }
  $("draw").disabled = true;
  $("progress").textContent = `${claimed.length} z 5 osób wylosowało`;
  if (!saved && claimed.length === people.length) showMessage("Wszyscy już wylosowali.");
}

async function refresh() {
  if (!api) throw new Error("Serwer losowania nie jest jeszcze podłączony.");
  const res = await fetch(`${api}/api/status`, { cache: "no-store" });
  if (!res.ok) throw new Error("Nie udało się połączyć z losowaniem. Spróbuj ponownie.");
  const data = await res.json();
  claimed = Array.isArray(data.claimed) ? data.claimed.filter(n => people.includes(n)) : [];
  render();
  const pending = pendingResult();
  if (pending && !savedResult()) await claim(pending.name, pending.token);
}

$("person").addEventListener("change", () => { $("draw").disabled = !$("person").value; clearMessage(); });
async function claim(name, token) {
  $("draw").disabled = true;
  clearMessage();
  try {
    const res = await fetch(`${api}/api/draw`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, token }) });
    const data = await res.json();
    if (!res.ok) {
      if (res.status === 409) {
        try { localStorage.removeItem(pendingKey); } catch {}
        claimed = [...new Set([...claimed, name])];
        render();
      }
      throw new Error(data.error || "Nie udało się wylosować. Spróbuj ponownie.");
    }
    if (!people.includes(data.recipient) || data.recipient === name) throw new Error("Serwer zwrócił nieprawidłowy wynik.");
    try { localStorage.setItem(storageKey, JSON.stringify({ name, recipient: data.recipient })); } catch {}
    try { localStorage.removeItem(pendingKey); } catch {}
    if (!claimed.includes(name)) claimed.push(name);
    $("picker").hidden = true;
    $("returning").hidden = true;
    $("recipient").textContent = data.recipient;
    $("result").hidden = false;
    $("progress").textContent = `${claimed.length} z 5 osób wylosowało`;
  } catch (error) {
    showMessage(error.message + (pendingResult() ? " Odśwież stronę, aby ponowić próbę." : ""));
    $("draw").disabled = false;
  }
}
$("draw").addEventListener("click", async () => {
  const name = $("person").value;
  if (!people.includes(name) || savedResult()) return;
  const token = crypto.randomUUID();
  try { localStorage.setItem(pendingKey, JSON.stringify({ name, token })); } catch {}
  await claim(name, token);
});
$("show-result").addEventListener("click", () => {
  const saved = savedResult();
  if (!saved) return;
  $("recipient").textContent = saved.recipient;
  $("returning").hidden = true;
  $("result").hidden = false;
});
$("hide-result").addEventListener("click", () => { $("result").hidden = true; $("returning").hidden = false; });
refresh().catch(error => { $("loading").hidden = true; showMessage(error.message); if (savedResult()) render(); });
