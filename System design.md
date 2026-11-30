# System Design Note: Username Routing

CodeFolio gives every user a public portfolio at a URL based on their username
(`/ashish` or `/user/ashish`). This note explains how the `username` parameter
is routed from the browser to the database and back.

## 1. Request flow

```
Browser: /user/demo1
   │  React Router matches  /user/:username  (also /:username)
   ▼
PublicPortfolio.jsx  → useParams() → username = "demo1"
   │  GET /api/users/demo1
   ▼
Express: app.use("/api/users", userRoutes)
         router.get("/:username", getPublicProfile)
   │  User.findOne({ username }).select(<public fields only>)
   ▼
MongoDB → JSON → TemplateRenderer picks the theme from user.templateId
```

## 2. Frontend routing (React Router)

`App.jsx` declares the static routes first, then the dynamic ones:

| Path | Page | Access |
|---|---|---|
| `/login`, `/register` | auth pages | public |
| `/dashboard` | dashboard | protected (`ProtectedRoute`) |
| `/user/:username` | public portfolio | public |
| `/:username` | public portfolio (short link) | public |

React Router ranks static segments above dynamic ones, so `/login` is never
treated as a username. `PublicPortfolio` reads the value with `useParams()`,
lower-cases it, and requests `GET /api/users/:username`. A 404 from the API
renders a "Portfolio not found" state.

**Single-page app fallback.** Because routes live in the browser, a direct visit
or refresh on `/user/demo1` must return `index.html`. This is configured with
`client/vercel.json` (and `public/_redirects` for Netlify).

## 3. Backend routing (Express)

- Public data: `GET /api/users/:username` returns the portfolio.
- Contact form: `POST /api/users/:username/contact` finds the owner by the same
  parameter and emails them.
- Private data lives under `/api/auth/*` and requires a JWT.

The public endpoint uses `.select()` to return an allow-list of fields
(name, bio, skills, projects, education, social links, `templateId`).
**Email and password hash are never exposed** to visitors.

## 4. Data model and uniqueness

`username` is `required`, `unique`, `lowercase` and `trim` in the Mongoose
schema. The unique index guarantees one owner per URL, and lower-casing makes
`/Ashish` and `/ashish` resolve to the same profile. Registration also
validates the format (3–30 chars: letters, numbers, `-`, `_`).

## 5. Templates

`templateId` (`minimalist`, `corporate`, `cyberpunk`) is stored per user and
mapped to a theme in `TemplateRenderer`. All themes share one layout component
and differ only in CSS variables, so new templates are cheap to add.
Showcase profiles `demo1`, `demo2` and `demo3` (created by `npm run seed`)
demonstrate one template each.

## 6. Trade-offs and edge cases

- **Collisions with app routes.** A top-level `/:username` can clash with future
  pages (e.g. a user named `dashboard`). Mitigations: static routes win in
  the router, and registration blocks reserved names (`login`, `dashboard`,
  `user`, `api`, ...). The `/user/:username` form avoids the problem entirely.
- **Reserved-name check is client-side.** It could also be enforced in the
  register controller for API callers.
- **Alternatives considered.** Subdomains (`ashish.codefolio.app`) look more
  professional but need wildcard DNS and host configuration; path-based routing
  works on free hosting with no extra setup.
- **SEO.** Each page sets its own title and description with `react-helmet-async`.
  Because it is client-rendered, server-side rendering would be the next step
  for full link-preview support.

## 7. Code organisation

```
client/src
  pages/        auth/  dashboard/  public/
  components/   auth/  dashboard/  public/
  styles/       dashboard.css  public.css
server
  routes/  controllers/  models/  middleware/  config/  scripts/seed.js
```

Dashboard code (private, authenticated) and public-portfolio code (anonymous)
are kept in separate folders so they can evolve independently.
