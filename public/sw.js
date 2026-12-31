/**
 * Service worker for the installed web app (see docs/pwa.md). It runs only in production builds.
 * Online, pages always come from the network. Copies are used only when there is no connection, so nobody gets an old version.
 */
const PAGES = "kinplay-pages-v1", ASSETS = "kinplay-assets-v1", SAVED = "/__saved";
const ANY = { ignoreSearch: true, ignoreVary: true };

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name !== PAGES && name !== ASSETS) await caches.delete(name);
  await self.clients.claim();
})()));

const keep = async (cache, path, res) => (await caches.open(cache)).put(path, res);

/** Files under /_next/static never change (their names carry a hash), so a copy is as good as the original. */
async function fromStatic(req, path) {
  const hit = await caches.match(path, ANY);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.status === 200) await keep(ASSETS, path, res.clone());
  return res;
}
/** Network first, the copy when there is no connection. */
async function fromNetwork(e, cache, path) {
  try {
    const res = await fetch(e.request);
    if (res.status === 200 && !res.redirected) e.waitUntil(keep(cache, path, res.clone()));
    return res;
  } catch (err) {
    const hit = (await caches.match(path, ANY)) ?? (e.request.mode === "navigate" ? await caches.match("/", ANY) : undefined);
    if (hit) return hit;
    throw err;
  }
}

self.addEventListener("fetch", (e) => {
  const { request: req } = e, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || req.headers.has("range")) return;
  if (url.pathname.startsWith("/_next/static/")) e.respondWith(fromStatic(req, url.pathname));
  else if (req.mode === "navigate") e.respondWith(fromNetwork(e, PAGES, url.pathname));
  // Next's page data is not saved: without it Next loads the page itself, which is.
  else if (url.searchParams.has("_rsc") || req.headers.has("RSC")) return;
  else if (["image", "font", "manifest"].includes(req.destination) && !url.pathname.startsWith("/og")) e.respondWith(fromNetwork(e, ASSETS, url.pathname));
});

const filesIn = (text) => [...new Set(text.match(/\/_next\/static\/[\w\-./~%()[\]]+\.(?:js|css|woff2)/g) ?? [])];

/** Saves the home page, every game and the files they need. Does nothing if this version is saved already. */
async function saveGames() {
  const home = await fetch("/", { cache: "no-cache" });
  if (!home.ok) return;
  const html = await home.clone().text();
  const saved = await caches.match(SAVED);
  if (saved && (await saved.text()) === html) return;

  const pages = await caches.open(PAGES), assets = await caches.open(ASSETS), needed = new Set(filesIn(html));
  const get = async (path) => { const res = await fetch(path); if (!res.ok) throw new Error(`${path}: ${res.status}`); return res; };
  /** A few at a time, so the game being played keeps its bandwidth. */
  const each = async (list, job) => { const queue = [...list]; await Promise.all([1, 2, 3, 4].map(async () => { while (queue.length) await job(queue.shift()); })); };

  await pages.put("/", home);
  await each(new Set([...html.matchAll(/href="(\/play\/[\w-]+)"/g)].map((m) => m[1])), async (path) => {
    const res = await get(path);
    filesIn(await res.clone().text()).forEach((f) => needed.add(f));
    await pages.put(path, res);
  });
  const store = async (path) => {
    if (!(await assets.match(path, ANY))) await assets.put(path, await get(path));
    // Fonts and pictures named in a stylesheet, which may be relative to it.
    if (path.endsWith(".css")) return [...(await (await assets.match(path, ANY)).text()).matchAll(/url\(["']?([^"')]+)/g)].map((m) => new URL(m[1], location.origin + path)).filter((u) => u.origin === location.origin).map((u) => u.pathname);
    return [];
  };
  const more = new Set(["/logo.svg", "/icon-192.png"]);
  await each(needed, async (path) => (await store(path)).forEach((f) => more.add(f)));
  await each(more, store);

  // Everything is here, so files only older versions used can go.
  for (const req of await assets.keys()) {
    const { pathname } = new URL(req.url);
    if (pathname.startsWith("/_next/static/") && !needed.has(pathname) && !more.has(pathname)) await assets.delete(req);
  }
  await pages.put(SAVED, new Response(html));
}

let saving;
self.addEventListener("message", (e) => {
  if (e.data !== "save-games") return;
  saving ??= saveGames().catch((err) => console.warn("Kinplay: games not saved for offline play", err)).finally(() => { saving = undefined; });
  e.waitUntil(saving);
});
