/* GitHub Pages serves 404.html for any path it does not recognise, so a deep
   link like /ceos-app/leave would otherwise show a 404 page instead of the
   app.

   The generated 404.html stashes the requested URL in sessionStorage and
   sends the browser to the app root. The small script in index.html then
   restores that path with history.replaceState before React boots, so the
   original screen loads.

   Two things are removed from the copy:
   - The restore script. On the error page there is nothing to restore yet,
     and running it first would consume the value the redirect is about to
     write.
   - The app bundle. A module script tag pointing at the bundle would be
     fetched as the error page's script, so the browser would try to run the
     HTML as JavaScript and fail with "Unexpected token '<'".

   The build marks both regions so they can be removed without guessing at
   the surrounding markup. */

import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const repo = process.env.PAGES_REPO;
const base = repo ? `/${repo}/` : "/";

const dist = resolve(process.cwd(), "dist");
const html = await readFile(resolve(dist, "index.html"), "utf8");

/* Remove the whole <script> element that carries the given marker. */
function removeScript(source, marker) {
  const markerAt = source.indexOf(marker);
  if (markerAt === -1) {
    throw new Error(`Could not find "${marker}" in dist/index.html`);
  }
  const openAt = source.lastIndexOf("<script", markerAt);
  const closeAt = source.indexOf("</script>", markerAt);
  if (openAt === -1 || closeAt === -1) {
    throw new Error(`Could not find the script element for "${marker}"`);
  }
  return source.slice(0, openAt) + source.slice(closeAt + "</script>".length);
}

let fallback = removeScript(html, "Restore a deep link that GitHub Pages served as 404.html.");
fallback = removeScript(fallback, 'crossorigin src="/');

/* The error page only needs to stash the URL and go to the app root. */
fallback = fallback.replace(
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

console.log(`Generated dist/404.html and dist/.nojekyll (base ${base})`);
