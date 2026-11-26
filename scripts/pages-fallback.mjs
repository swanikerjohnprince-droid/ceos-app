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

/* The error page only needs to hand the requested route to the app root.
   The route travels in the query string: it survives every browser and every
   redirect, whereas a storage write can be lost when the page navigates away
   in the same task. The navigation is deferred until the document has
   finished parsing, because a redirect issued from the head can be dropped
   by Safari while it is still loading the document. */
fallback = fallback.replace(
  "</head>",
  `    <script>
      // Hand the requested route to the app root, then go there.
      (function () {
        var base = ${JSON.stringify(base)};
        var basePath = base.endsWith("/") ? base.slice(0, -1) : base;
        var route = window.location.pathname;

        // Keep only the part below the repository path.
        if (route.indexOf(basePath) === 0) {
          route = route.slice(basePath.length) || "/";
        } else {
          route = "/";
        }
        route += window.location.search + window.location.hash;

        // The stored copy is a fallback for browsers that drop the query.
        try {
          sessionStorage.setItem("ceos-app:redirect", window.location.href);
        } catch (error) {
          // A blocked storage API must never stop the app from loading.
        }

        var target = base + "?_route=" + encodeURIComponent(route);
        function go() {
          window.location.replace(target);
        }
        if (document.readyState === "loading") {
          document.addEventListener("DOMContentLoaded", go);
        } else {
          go();
        }

        // If the navigation is dropped, which can happen while the document is
        // still loading, the page would sit here as a blank screen. Show a way
        // forward instead.
        window.setTimeout(function () {
          if (document.getElementById("ceos-fallback")) return;
          var note = document.createElement("div");
          note.id = "ceos-fallback";
          note.setAttribute("role", "status");
          note.style.cssText = "max-width:32rem;margin:18vh auto;padding:1.5rem;font:16px/1.5 -apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;color:#0B1730";
          note.innerHTML = '<p style="margin:0 0 1rem;font-weight:700">Taking you to the app</p>' +
            '<p style="margin:0 0 1rem;color:#61748F">If this does not continue, open the app directly.</p>' +
            '<a href="' + base + '" style="display:inline-block;padding:.7rem 1.1rem;border-radius:10px;background:#3986FF;color:#fff;font-weight:600;text-decoration:none">Open The CEO\\'s App</a>';
          document.body.appendChild(note);
        }, 2500);
      })();
    </script>
  </head>`,
);

await writeFile(resolve(dist, "404.html"), fallback, "utf8");
await writeFile(resolve(dist, ".nojekyll"), "", "utf8");

console.log(`Generated dist/404.html and dist/.nojekyll (base ${base})`);
