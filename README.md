# template-hybrid

Inventur Labs starter for a product with a website and a native app on one Supabase backend: a pnpm and Turborepo workspace with a Next.js web app (deployed on Vercel) and an Expo app for iOS and Android (built with EAS), sharing code and database types.

It carries the conventions our projects share: docs as the project contract, row-level security with a test for every table, configuration that fails loudly, no em dashes in customer-facing copy, and no AI attribution in git. The mobile app starts with a working sign-in: email, then a 6-digit code.

## What is in it

| Path              | What it is                                                                                                 |
| ----------------- | ---------------------------------------------------------------------------------------------------------- |
| `apps/web`        | Next.js (App Router), Tailwind CSS, Supabase clients for browser, server and admin. Same as `template-web` |
| `apps/mobile`     | Expo (SDK 58), Expo Router, email code sign-in. Same as `template-mobile`                                  |
| `packages/shared` | `@repo/shared`: environment checks, brand tokens and Zod validation that both apps use                     |
| `packages/db`     | `@repo/db`: the database types generated from the schema                                                   |
| `supabase/`       | One backend for both apps: migrations, access-rule tests, the sign-in email                                |
| `docs/`           | The project contract: requirements, architecture decisions, phase plan, open questions                     |
| `scripts/`        | Repo checks (copy rule, commit messages, database tests)                                                   |

Both apps use React 19.3.0, pinned to the exact version React Native is built for. Keep them on the same version: two copies of React in one workspace break the mobile app.

## Start here

To look at the template itself, or after you made a project from it (then use its own name). New computer? Do [Set up a computer](CONTRIBUTING.md#set-up-a-computer-once) first.

```powershell
gh repo clone Inventur-Labs/template-hybrid
cd template-hybrid
fnm use --install-if-missing
corepack enable
pnpm install
Copy-Item apps/web/.env.example apps/web/.env.local
Copy-Item apps/mobile/.env.example apps/mobile/.env.local
pnpm dev:web
```

Open http://localhost:3000. You should see the starter page. The app starts with `pnpm dev:mobile`. To sign in or save something, start the local database first with `supabase start` (needs Docker Desktop). The example settings already point at it.

How we work together, and what a merge publishes: [CONTRIBUTING.md](CONTRIBUTING.md).

## Start a project from it

1. On GitHub, click **Use this template**, name the repo, and clone it.
2. Rename the placeholders:

   | Where                                  | What to change                                                                    |
   | -------------------------------------- | --------------------------------------------------------------------------------- |
   | `package.json`                         | `name`                                                                            |
   | `apps/web/src/lib/site.ts`             | business name, description, email                                                 |
   | `apps/mobile/app.json`                 | `name`, `slug`, `scheme`, `ios.bundleIdentifier`, `android.package`, brand colors |
   | `apps/mobile/assets/images/`           | icon, Android adaptive icon layers, splash icon, favicon (same file names)        |
   | `packages/shared/src/tokens.ts`        | brand colors (and the matching tokens in `apps/web/src/app/globals.css`)          |
   | `supabase/config.toml`                 | `project_id`, and "My App" in the two email subjects                              |
   | `supabase/templates/sign-in-code.html` | "My App" and the colors                                                           |
   | `CLAUDE.md`, `docs/`                   | every `TODO`                                                                      |
   | This README                            | replace with the project's own (keep the sections that still apply)               |

3. Install and set up each app's environment:

   ```bash
   pnpm install
   ```

   ```powershell
   Copy-Item apps/web/.env.example apps/web/.env.local
   ```

   ```powershell
   Copy-Item apps/mobile/.env.example apps/mobile/.env.local
   ```

   Put your own project in both once you have it, in step 4 (see [Environment variables](#environment-variables)).

4. Create a Supabase project (dev first), then link it and push the migrations:

   ```bash
   supabase link --project-ref <dev-project-ref>
   ```

   ```bash
   supabase db push
   ```

5. In the Supabase dashboard, under **Authentication > Emails**, paste `supabase/templates/sign-in-code.html` into both the **Confirm sign up** and **Magic link** templates, with the subject `Your <App name> code: {{ .Token }}`. In the Email provider settings, set the email OTP length to 6. Before real people sign in, set up custom SMTP (we use Resend); the built-in sender is for testing only.
6. In Vercel: **Add New > Project > Import Git Repository**, pick the repo, set **Root Directory** to `apps/web`, add the web environment variables and deploy. Vercel recognizes the Turborepo workspace and installs from the root.
7. Connect EAS (needs an Expo account in the Inventur Labs organization), from `apps/mobile`:

   ```bash
   npm install --global eas-cli
   ```

   ```bash
   cd apps/mobile && eas init
   ```

   `eas init` adds the project id to `apps/mobile/app.json`; commit it. Then add the two `EXPO_PUBLIC_*` variables for each EAS environment (development, preview, production), on expo.dev under **Project > Environment variables** or with `eas env:create`.

8. In GitHub: **Settings > Branches**, protect `main` and require the CI checks.

You need Node 24.12 or later (see `.nvmrc`; the Firebase packages require it), pnpm (`corepack enable` picks the version in `package.json`) and the [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started). For the simulators: Xcode (Mac only) and Android Studio.

## Run it

```bash
pnpm dev:web
```

Then open http://localhost:3000.

```bash
pnpm dev:mobile
```

Then press `i` for the iOS simulator, `a` for Android or `w` for the web. The mobile app uses a development build (`expo-dev-client`). Until you have one installed, press `s` to switch to Expo Go, which is enough for the starter screens.

| Command           | What it does                                                             |
| ----------------- | ------------------------------------------------------------------------ |
| `pnpm dev:web`    | Next.js dev server                                                       |
| `pnpm dev:mobile` | Expo dev server                                                          |
| `pnpm build`      | Production build of the web app and bundles of the mobile app            |
| `pnpm test`       | Unit tests in every package (Vitest for web and shared, Jest for mobile) |
| `pnpm lint`       | ESLint, zero warnings allowed                                            |
| `pnpm typecheck`  | TypeScript, strict                                                       |
| `pnpm format`     | Prettier (`format:check` only checks)                                    |
| `pnpm check:copy` | Fails on em dashes in user-facing source and `app.json`                  |
| `pnpm check`      | Everything CI checks except the builds                                   |
| `pnpm db:types`   | Regenerate `packages/db/src/database.types.ts` from the linked project   |

Turborepo runs `build`, `lint`, `typecheck` and `test` in every package and caches the results. To run one package's script, use a filter: `pnpm --filter web test`, `pnpm --filter mobile doctor`.

Add packages to the mobile app with `npx expo install <package>` from `apps/mobile`: it picks the version that matches the SDK. For anything else, `pnpm --filter <app> add <package>`. Git hooks install with `pnpm install`: the pre-commit hook lints and formats staged files, and the commit-msg hook rejects AI attribution.

## Shared code

Put code in `packages/shared` when both apps need the same answer: validation that must match the database, brand tokens, calculations, constants. Keep anything that touches a screen, the browser or the device in the app. Each package exports TypeScript source; Next.js compiles it through `transpilePackages`, and Metro compiles it like app code.

```ts
import { profileUpdateSchema, Colors } from '@repo/shared';
import type { Database, Tables } from '@repo/db';
```

## Environment variables

Each app has its own `.env.example`. Copy it to `.env.local` in the same folder.

**Web** (`apps/web`; on Vercel under **Project Settings > Environment Variables**):

| Variable                                            | Required            | What it is                                                                        |
| --------------------------------------------------- | ------------------- | --------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`                          | Yes                 | Supabase project URL                                                              |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`              | Yes                 | Publishable key (`sb_publishable_...`). Public by design; RLS does the protecting |
| `SUPABASE_SECRET_KEY`                               | Only for admin code | Secret key (`sb_secret_...`). Server only. Bypasses RLS                           |
| `NEXT_PUBLIC_SITE_URL`                              | Yes                 | Canonical address, no trailing slash. Used for metadata, robots and the sitemap   |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID`                     | No                  | GA4 measurement ID (`G-...`). Blank turns analytics off                           |
| `NEXT_PUBLIC_SENTRY_DSN`                            | No                  | Sentry address for error reports. Blank turns reporting off                       |
| `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` | No                  | Upload source maps during the build. The token is a secret                        |

**Mobile** (`apps/mobile`; for builds, in EAS environment variables):

| Variable                                            | What it is                                                                            |
| --------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `EXPO_PUBLIC_SUPABASE_URL`                          | Supabase project URL                                                                  |
| `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`              | Publishable key. Compiled into the app; public                                        |
| `EXPO_PUBLIC_SENTRY_DSN`                            | Optional. Sentry address for error reports. Blank turns reporting off                 |
| `EXPO_PUBLIC_ANALYTICS_ENABLED`                     | Optional. `true` turns on Google Analytics. Production only                           |
| `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` | Optional. Upload source maps during EAS builds. The token is a secret, so only in EAS |

Never put a secret in a `NEXT_PUBLIC_*` or `EXPO_PUBLIC_*` variable. Anything the mobile app needs a secret for runs in a Supabase Edge Function. Use the new Supabase API keys and leave the legacy `anon` and `service_role` keys disabled.

When you add a public variable that the build reads, it is covered by the `NEXT_PUBLIC_*` and `EXPO_PUBLIC_*` patterns in `turbo.json`. A build-time variable with another name must be added to `env` there, or Turborepo hides it from the build.

## Analytics and monitoring

Every project uses the same tools (ADR-002 in `docs/02-ARCHITECTURE.md`). Each one is off until its values are set.

### Website

1. **Google Analytics:** create a GA4 property for the product with a Web data stream. Put its measurement ID in `NEXT_PUBLIC_GA_MEASUREMENT_ID`, for Production only. In the data stream, open the **Enhanced measurement** settings and turn off **Page changes based on browser history events** (under Page views, advanced settings), **Site search**, **Form interactions** and **File downloads**. The site counts its own page views, without the query string, and these four would count them twice or send addresses and searches past that. Send other events with `track()` from `apps/web/src/lib/analytics.ts`, using the names listed there. Settle the consent question in `docs/04-OPEN-QUESTIONS.md` before you switch it on.
2. **Sentry:** create a Next.js project. Set `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_ORG`, `SENTRY_PROJECT` and `SENTRY_AUTH_TOKEN` (marked Sensitive) in Vercel. What is sent is decided in `apps/web/src/lib/monitoring.ts`.
3. **UptimeRobot:** add an HTTP(s) monitor for `https://<domain>/api/health`. It answers 200 when the site and the database both work, and 503 when the database does not. It calls `health_check()` in the database, so push the migrations first. It does not open a page, so add a second monitor for the home page.

### Mobile app

1. **Google Analytics:** in the product's GA4 property, link a Firebase project and add the iOS and Android apps. Save the two files Firebase gives you as `apps/mobile/google-services.json` and `apps/mobile/GoogleService-Info.plist` and commit them (they hold identifiers, not secrets). Set `EXPO_PUBLIC_ANALYTICS_ENABLED=true` in the **production** EAS environment, then make a new build. Until both files are there, no Firebase code goes into the app. Send events with `track()` from `apps/mobile/src/lib/analytics.ts`.
2. **Sentry:** create a React Native project. Set `EXPO_PUBLIC_SENTRY_DSN`, `SENTRY_ORG`, `SENTRY_PROJECT` and `SENTRY_AUTH_TOKEN` (sensitive) in the preview and production EAS environments. After an `eas update`, run `eas env:exec --environment production 'npx sentry-expo-upload-sourcemaps dist'` (or `preview`), so the upload gets those values.
3. **UptimeRobot:** an app has no address to watch, so watch its backend. Deploy the function with `supabase functions deploy health`, then add an HTTP(s) monitor for `https://<project-ref>.supabase.co/functions/v1/health`. It answers 200 when the database does, and 503 when it does not.

With Firebase switched on, iOS builds with dynamic frameworks (`apps/mobile/app.config.js`), which some native packages do not support. Check a development build on both platforms before relying on it.

## Database

Every schema change is a migration. Never edit the schema in the Supabase dashboard.

```bash
supabase migration new add_orders
```

Every new table needs, in the same pull request: row-level security on, explicit grants, explicit policies, and a test in `supabase/tests/` that tries each operation as each role. `supabase/migrations/20260101000000_profiles.sql` and `supabase/tests/profiles_rls.sql` show the pattern.

To run the access-rule tests locally (needs Docker):

```bash
supabase start
```

```bash
node scripts/test-db.mjs
```

After a schema change, run `pnpm db:types` and commit the result. Both apps pick up the new types from `@repo/db`. CI applies every migration to a fresh database and runs the access-rule tests on each pull request.

## Deploying and releasing

**Web:** Vercel's Git integration: `main` is production, pull requests get previews. `apps/web/next.config.ts` adds the security headers.

**Mobile:** EAS builds the apps. Run `eas` commands from `apps/mobile`. `eas.json` has three profiles:

| Profile       | For                                             | EAS environment |
| ------------- | ----------------------------------------------- | --------------- |
| `development` | Day-to-day work, with the dev menu              | development     |
| `preview`     | Installable test builds for the team (internal) | preview         |
| `production`  | The stores. The build number goes up on its own | production      |

```bash
eas build --profile preview --platform all
```

```bash
eas submit --platform ios
```

Version numbers are kept by EAS (`appVersionSource: remote`). A change to native code (a new package with native code, a config plugin, a permission) needs a new development build; JavaScript changes do not.

## Conventions

- **The docs are the contract.** Read `docs/` before changing behavior. Decisions (ADRs) live in `docs/02-ARCHITECTURE.md`; open questions in `docs/04-OPEN-QUESTIONS.md`.
- **Copy:** no em dashes in anything a customer can read. Use a period, comma or colon.
- **Git:** small commits that say what and why. No AI attribution in commits or pull requests.
- **Secrets:** only in `.env.local` files, Vercel, EAS and Supabase. Never commit them.
