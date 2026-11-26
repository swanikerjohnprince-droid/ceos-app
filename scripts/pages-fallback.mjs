/* GitHub Pages serves 404.html for any path it does not recognise, so a deep
   link like /meridian-ceo-app/leave would otherwise show a 404 page instead
   of the app.

   The generated 404.html stashes the requested URL in sessionStorage and
   sends the browser to the app root. The small script in index.html then
   restores that path with history.replaceState before React boots, so the
   original screen loads. */

import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const repo = process.env.PAGES_REPO;
const base = repo ? `/${repo}/` : "/";
const basePath = base.endsWith("/") ? base.slice(0, -1) : base;

const dist = resolve(process.cwd(), "dist");
const html = await readFile(resolve(dist, "index.html"), "utf8");

const fallback = html.replace(
  "</head>",
  `    <script>
      // Stash the requested route, then send the browser to the app root.
      (function () {
        try {
          sessionStorage.setItem("ceos-app:redirect", window.location.href);
        } catch (error) {
          // A blocked storage API must never stop the app from loading.
        }
        window.location.replace(${JSON.stringify(base)});
      })();
    </script>
  </head>`,
);

await writeFile(resolve(dist, "404.html"), fallback, "utf8");
await writeFile(resolve(dist, ".nojekyll"), "", "utf8");

console.log(`Generated dist/404.html and dist/.nojekyll (base ${basePath})`);
