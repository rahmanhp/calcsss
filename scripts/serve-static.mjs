/**
 * `npm run start`: serves the static export in `out/` the way Vercel does, for the e2e tests and a local look. URLs have
 * no `.html` (one with it is a 404), redirects come from `vercel.json`, and an unknown URL gets `404.html` with status 404.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const flag = process.argv.findIndex((arg) => arg === "-p" || arg === "--port");
const port = Number(flag > 0 ? process.argv[flag + 1] : (process.env.PORT ?? 3000));
const root = path.resolve("out");
if (!fs.existsSync(root)) throw new Error("No out/ folder. Run `npm run build` first.");

// Only the pattern vercel.json uses is supported: a trailing `/:name*`, the rest of the path.
const redirects = JSON.parse(fs.readFileSync("vercel.json", "utf8")).redirects.map(({ source, destination, permanent }) => ({
  match: new RegExp(`^${source.replace(/\/:(\w+)\*$/, "(?:/(?<$1>.*))?")}$`),
  destination,
  status: permanent ? 308 : 307,
}));

const TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
};

const isFile = (file) => fs.statSync(file, { throwIfNoEntry: false })?.isFile();

http
  .createServer((request, response) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    } catch {
      response.writeHead(400).end();
      return;
    }
    const redirect = redirects.find(({ match }) => match.test(pathname));
    if (redirect) {
      const parts = redirect.match.exec(pathname).groups;
      const location = redirect.destination.replace(/:(\w+)\*/g, (_, name) => parts[name] ?? "");
      response.writeHead(redirect.status, { Location: encodeURI(location) }).end();
      return;
    }
    const wanted = path.join(root, pathname === "/" ? "index" : pathname);
    const candidates = wanted.endsWith(".html") ? [] : [wanted, `${wanted}.html`];
    const found = wanted.startsWith(root + path.sep) && candidates.find(isFile);
    const file = found || path.join(root, "404.html");
    response.writeHead(found ? 200 : 404, {
      "Content-Length": fs.statSync(file).size,
      "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream",
      "Cache-Control": pathname.startsWith("/_next/static/") ? "public, max-age=31536000, immutable" : "public, max-age=0, must-revalidate",
    });
    if (request.method === "HEAD") response.end();
    else fs.createReadStream(file).on("error", () => response.destroy()).pipe(response);
  })
  .listen(port, () => console.log(`Serving out/ on http://localhost:${port}`));
