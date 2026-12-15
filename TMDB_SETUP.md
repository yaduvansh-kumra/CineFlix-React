# TMDB integration setup

This project uses **one external movie-data provider (TMDB) and two REST endpoints**:

1. `GET /3/movie/popular` — one batched request when the Home page loads, returning a page of popular movies for the TMDB row.
2. `GET /3/movie/{movie_id}?append_to_response=credits` — one request only when a user opens the Details page for a TMDB movie.

MovieCard does **not** make movie-data API requests. It receives normalized movie objects as props. Poster and backdrop images are separate CDN image downloads, not metadata API calls.

## 1. Create a TMDB developer API key

1. Open https://www.themoviedb.org/signup on a desktop browser and create/verify an account.
2. Sign in, open your profile menu, then **Settings → API**.
3. Request an API key and select the Developer option for a non-commercial academic project.
4. Complete the application details and accept TMDB's terms.
5. Copy the **API Key (v3 auth)**. This code expects the v3 API key, not the API Read Access Token.

Official instructions: https://developer.themoviedb.org/docs/getting-started and https://developer.themoviedb.org/docs/authentication-application

## 2. Add the key locally

In the project root (the same folder as `package.json`), create `.env.local`:

```env
VITE_TMDB_API_KEY=paste_your_v3_api_key_here
```

Do not include quotes or spaces around `=`. The `.gitignore` already excludes `.env`, `.env.local`, and `.env.*.local`. Never commit your real key or paste it into source code.

After editing the env file, stop and restart Vite:

```bash
npm run dev
```

Vite reads environment files when the dev server starts. Variables prefixed with `VITE_` are included in browser-side code, so this client-side key is visible to users in the built JavaScript/network requests. This is acceptable only as a public app key for this academic frontend demo; it is **not a secret**. For stronger protection, move the API call to a serverless/backend proxy.

## 3. Verify the API key before opening the app

Open this URL in a browser after replacing `YOUR_V3_API_KEY`:

```text
https://api.themoviedb.org/3/movie/popular?api_key=YOUR_V3_API_KEY&language=en-US&page=1
```

A successful response is JSON with a `results` array containing objects with fields such as `id`, `title`, `poster_path`, `backdrop_path`, `release_date`, `overview`, and `vote_average`.

Then test a movie-details URL using a real `id` from the `results` array:

```text
https://api.themoviedb.org/3/movie/MOVIE_ID?api_key=YOUR_V3_API_KEY&language=en-US&append_to_response=credits
```

Expected response: a movie object with `title`, `overview`, `genres`, `runtime`, `release_date`, and a `credits` object.

Do not share these URLs with the real key still visible in them.

## 4. Verify inside CineFlix

1. Open the Home page.
2. A **Popular Movies · Live from TMDB** row should appear after the hero section.
3. Open browser DevTools → Network → filter by `api.themoviedb.org`.
4. On Home load, expect one request to `/3/movie/popular` (React development StrictMode is guarded by an in-memory request cache).
5. Click a movie in the TMDB row. Expect one request to `/3/movie/{id}` with `append_to_response=credits`.
6. The Details page should show the API title, poster, backdrop, rating, year, overview, runtime, genres, director and cast when provided.
7. Add the TMDB title to My List, open My List and refresh. Its poster/metadata should remain available through the separate `cineflix_tmdb_saved_metadata` cache while the original `cineflix_my_list` string-array format remains unchanged.
8. Confirm that the original CineFlix movie rows, login/signup, theme, local search, My List, routing and demo player still work.

The poster/backdrop image files load from `image.tmdb.org`. Those image requests are expected and are not one API metadata request per card.

## 5. Deploy to Netlify

1. Open the CineFlix Netlify site dashboard.
2. Go to **Site configuration → Environment variables**.
3. Add `VITE_TMDB_API_KEY` with your TMDB v3 API key as its value.
4. Trigger a new production deploy (clear cache if the previous build used a missing/incorrect key).
5. Open the deployed site and repeat the Network checks above.

The key is compiled into the frontend at build time because it uses the `VITE_` prefix. Setting it in Netlify after a deployment does not modify an already-built bundle; redeploy after adding/changing it.

## 6. TMDB attribution

TMDB requires attribution for non-commercial use. Keep this notice visible in the application:

> This product uses the TMDB API but is not endorsed or certified by TMDB.

TMDB also asks apps to use one of its approved logos in an About/Credits area. Download an approved logo from https://www.themoviedb.org/about/logos-attribution and add it to the footer/credits area without recolouring, rotating, or distorting it. The footer notice and TMDB link have been added to this project; add the approved logo asset before treating the attribution requirement as complete.

Official FAQ: https://developer.themoviedb.org/docs/faq

## Troubleshooting

- **TMDB API key is missing**: check `.env.local` is at the project root and restart `npm run dev`.
- **401 Unauthorized**: check that you pasted the API Key (v3 auth), not the API Read Access Token; ensure there are no extra spaces.
- **429 Too Many Requests**: pause repeated refreshes and retry after the API limit window.
- **TMDB row unavailable but local rows work**: this is the intended fallback; the local bundled catalogue remains available even when TMDB fails.
- **Images show fallback artwork**: verify `poster_path` / `backdrop_path` in the response and check that `image.tmdb.org` requests are not blocked.
- **Works locally but not on Netlify**: add the same `VITE_TMDB_API_KEY` in Netlify environment variables and redeploy.
