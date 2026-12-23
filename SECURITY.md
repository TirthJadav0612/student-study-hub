# TAYU security notes

## Environment variables

- Variables prefixed with `VITE_` are bundled into the browser. Only put public configuration there.
- `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are public client configuration. A legacy Supabase anon key is also public by design; RLS and least-privilege grants must protect the database.
- Keep `GEMINI_API_KEY` server-only in Vercel Environment Variables. Never rename it with a `VITE_` prefix.
- Server functions may use `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`; never put a Supabase secret/service-role key in client code.
- Copy `.env.example` to a local ignored `.env.local`; do not commit real environment files, signing keys, or credentials.

## Authentication and authorization

- Supabase Auth owns sign-up, sign-in, password storage and password hashing. TAYU must never store raw passwords or implement its own password hashing.
- Every application table in `public` must have RLS enabled and ownership policies based on `auth.uid()`.
- Authorization roles, if an admin feature is added later, must be stored in trusted `app_metadata` and checked server-side/RLS-side. Never authorize from user-editable `user_metadata` or from a hidden route.
- There is currently no separate admin route or admin panel in the app.

## API protection

- AI endpoints require a valid Supabase access token and enforce per-user request limits through `public.consume_ai_rate_limit`.
- Keep AI provider keys on the server. Validate request shape and size before calling external AI services.
- React renders user-provided strings as text; do not introduce `dangerouslySetInnerHTML` without a reviewed sanitizer.

## Database

- RLS is mandatory for every table in an exposed schema.
- Keep ownership predicates in both `USING` and `WITH CHECK` for mutable user-owned rows.
- When a row references another user's row (for example a subject or study material), validate that the referenced parent belongs to the same authenticated user.
- Avoid granting `anon` access to user-data tables and revoke default function execution unless a function is intentionally public.

## Operations still requiring dashboard access

- Enable Supabase Auth's leaked-password protection in Authentication > Settings > Password Security.
- Review Vercel Environment Variables and ensure `GEMINI_API_KEY` is set only for server runtime (not as `VITE_GEMINI_API_KEY`).
- If any real credential was ever committed or exposed, rotate it at its issuer; deleting it from the latest commit does not invalidate it.
- Review Vercel Firewall/rate-limiting settings for IP-level abuse protection in addition to the per-user limits in the API.
