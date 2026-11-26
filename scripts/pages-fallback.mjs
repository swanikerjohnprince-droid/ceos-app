/* GitHub Pages serves 404.html for any path it does not recognise, so a deep
   link like /ceos-app/leave would otherwise show a 404 page instead of the
   app.

   The generated 404.html stashes the requested URL in sessionStorage and
   sends the browser to the app root. The small script in index.html then
   restores that path with history.replaceState before React boots, so the
   original screen loads.

   The restore script is stripped from this copy: on the error page there is
   nothing to restore yet, and running it first would consume the stash that
   the redirect is about to write. */

import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const repo = process.env.PAGES_REPO;
const base = repo ? `/${repo}/` : "/";

// The restore script sits in index.html between these markers.
const RESTORE_START = "      // Restore a deep link that GitHub Pages served as 404.html.";
const RESTORE_END = "      })();\n    </script>";

const dist = resolve(process.cwd(), "dist");
const html = await readFile(resolve(dist, "index.html"), "utf8");

const start = html.indexOf(RESTORE_START);
const end = html.indexOf(RESTORE_END, start);

if (start === -1 || end === -1) {
  throw new Error("Could not find the restore script in dist/index.html");
}

const withoutRestore =
  html.slice(0, start) + html.slice(end + RESTORE_END.length);

/* The error page must not load the app bundle. GitHub serves this file for
   unmatched paths, and a module script tag pointing at the bundle would be
   fetched as the document's script, so the browser would try to run the HTML
   as JavaScript and fail with "Unexpected token '<'". */
const withoutBundle = withoutRestore.replace(
  /<script type="module"[^>]*><\/script>\s*/g,
  "",
);

if (withoutBundle === withoutRestore) {
  throw new Error("Could not find the module script tag in dist/index.html");
}

const fallback = withoutBundle.replace(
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
