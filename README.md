# CineFlix — React + Vite Edition  Link: https://cineflixreact.netlify.app/

A React 19 + Vite 8 conversion of the original CineFlix HTML/CSS/JavaScript streaming frontend.

## Requirements

- Node.js 20.19+ (or 22.12+)
- npm

## Stack

- React 19.3.1
- Vite 8.4.x with `@vitejs/plugin-react`
- React Router DOM 7.18.x

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). Use `localhost` rather than opening `index.html` directly: Vite serves the app, and the browser's Web Crypto API is required by the demo account flow.

## Production build

```bash
npm run build
npm run preview
```

The production output is written to `dist/`.

## Main features

- Home, Movies, TV Shows, New & Popular, My List, Details, Watch, Sign In and Sign Up routes.
- Reusable `MovieCard` and `MovieRow` components; catalogue cards are rendered from JavaScript arrays with `.map()`.
- Search filtering, horizontal scrollers, responsive navigation and light/dark theme.
- My List persistence using the original `cineflix_my_list` Local Storage key and original string-array format.
- Theme persistence using the original `cineflix-theme` key.
- Frontend demonstration accounts stored in `cineflix_users`; the signed-in session uses `cineflix_session`.
- Passwords are salted and hashed with the browser Web Crypto API before Local Storage persistence. This is only a client-side academic demonstration; Local Storage is user-editable and is not a secure authentication system. Do not use real passwords or personal information.
- Promise-based catalogue loading from `public/data/catalogue.json`, with a bundled JSON fallback if the fetch fails.
- Image fallback handling for unavailable remote posters and the missing original hero image.
- HTML5 video playback with play/pause, seeking, volume, mute and fullscreen controls.

## Local Storage keys

| Key | Purpose | Format |
|---|---|---|
| `cineflix_my_list` | Saved movies/shows | JSON array of title strings (kept compatible with the original app) |
| `cineflix-theme` | Theme preference | `dark` or `light` |
| `cineflix_users` | Demo account records | JSON array with username, email, salt, password hash and creation date |
| `cineflix_session` | Current remembered demo login | JSON object containing username and email |

A user who unchecks **Remember me** is signed in for the current page session only; the account record remains stored for future logins.

## Project structure

```text
src/
  components/    Shared header, footer, cards, image fallback and row components
  context/       Shared application state with React Context
  data/          Bundled catalogue fallback JSON
  pages/         Route-level React pages
  styles/        Original CSS plus React-specific overrides
  App.jsx        Promise-based catalogue loader and route table
  main.jsx       React entry point and providers
public/
  assets/        Poster fallback, hero fallback and demo MP4
  data/          Fetchable catalogue JSON
```

## Notes about supplied assets

The original project referenced `assets/images/hero/interstellar-hero.webp`, but that file was not present in the uploaded ZIP. The React app uses a bundled SVG gradient fallback for that background. Remote Unsplash poster/backdrop URLs have been preserved; individual images fall back to `fallback-poster.svg` if a remote image fails. The provided `demo.mp4` is still used for all titles, matching the original demo-player behavior.

## Evaluation checklist — required React concepts

| Required concept | Where it is used |
|---|---|
| `useState()` | Shared theme, My List, signed-in user and search state in `src/context/AppContext.jsx`; form and video-player state in page components. |
| `useEffect()` | Theme/Local Storage synchronization, cross-tab storage events, scroll listener, Promise-based catalogue loading, and video lifecycle handling. |
| `useContext()` | `useApp()` reads shared application state from `AppContext`, so pages and cards use one consistent state source. |
| Images through Array | `catalogue.collections` stores movie/show objects and each page renders the matching array using `.map()`; each object carries its poster/backdrop URL. |
| Local Storage | Existing My List and theme keys are preserved; the new demo accounts and session use separate keys. |
| Promise | Catalogue loading uses a Promise chain with `.then()` / `.catch()` and a bundled fallback. Signup/login are also asynchronous because Web Crypto hashing returns Promises. |

Useful files to show during evaluation: `src/context/AppContext.jsx`, `src/App.jsx`, `src/components/MovieCard.jsx`, `src/components/MovieRow.jsx`, `src/pages/Signup.jsx`, `src/pages/Login.jsx`, and `src/pages/Watch.jsx`.

## TMDB REST API integration

This build includes a TMDB-powered popular-movies row on Home and a TMDB movie-details request when a TMDB card is opened. The app makes a batched popular-list request, not one metadata API request per MovieCard. Existing local catalogue content remains the fallback.

See [TMDB_SETUP.md](./TMDB_SETUP.md) for account registration, `.env.local` setup, Netlify configuration, verification, and attribution instructions.

