import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages serves the app from a repository sub-path, so assets must be
// referenced from that base. `BASE_URL` is set by Vite from the `base` option
// and is read by the router as its basename, keeping deep links working.
//
// PAGES_REPO holds the repository *name* rather than a path. Git Bash rewrites
// any argument or environment value that looks like an absolute POSIX path
// into a Windows path, so "/ceos-app/" would arrive here as
// "C:/Program Files/Git/ceos-app". A bare name survives untouched and the
// path is assembled here instead.
const repo = process.env.PAGES_REPO
const base = repo ? `/${repo}/` : '/'

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [react()],
})
