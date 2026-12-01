---
name: deploy-backend
description:
  Deploy DIWire's backend (database migrations + the `api` Supabase Edge Function) to the production
  Supabase project from this machine. Use whenever the user asks to deploy, ship, release or push
  anything to production/Supabase in this repo — "deploy", "deploy the backend", "deploy the API",
  "push the migration", "I need the backend live to test" — even if they don't say "backend". Also
  covers what to say when they ask to deploy the web app.
---

# Deploy the backend

Production is one Supabase project: **DIWire, ref `jyxqaaeaqxwtiagvaord`**. Never target another ref
(the account also holds unrelated projects). This mirrors the `deploy-backend` job in
`.github/workflows/deploy.yml`; if that job changes, follow the workflow and update this skill.

The user asking to deploy is the authorization — run the steps without asking again, except where
step 3 says to stop.

Run every command from `apps/backend`.

## 1. Check the code

```sh
pnpm -s type:check && pnpm -s lint
```

Fix failures before deploying; never deploy code that fails them.

## 2. Build the function

```sh
pnpm -s build
```

Writes `supabase/functions/api/app.js` (gitignored) from `src/app.ts`.

## 3. Preview pending migrations

```sh
pnpm -s db:push --remote=jyxqaaeaqxwtiagvaord --dry-run
```

- Nothing pending → skip step 4.
- Every file in `supabase/migrations/` must have a unique version prefix:
  `ls supabase/migrations | cut -d_ -f1 | sort | uniq -d` must print nothing. Two migrations written
  in parallel can share a timestamp; production then refuses the second one. Renumber the unapplied
  one past the latest version (and commit that) before going on.
- Read each pending file in `supabase/migrations/`. If one destroys or rewrites existing data
  (`drop table`/`drop column`, `delete`, `truncate`, an `update` of existing rows, a type change
  that casts data), **stop**: show the user the statements and get an explicit yes first. Additive
  changes (`add column ... default`, new tables, functions, policies) go ahead.

## 4. Apply migrations — always before the function

```sh
pnpm -s db:push --remote=jyxqaaeaqxwtiagvaord --yes
```

The function must never run against a schema it does not know, so this comes first. Run it as its
own command and read its result before step 5 — never chain it into the function deploy through a
pipe that swallows its exit code. If it reports an error, stop: the migration rolled back, and
deploying the function now would leave it reading data in a shape it does not expect.

## 5. Deploy the function

```sh
pnpm -s functions:deploy --remote=jyxqaaeaqxwtiagvaord --yes
```

(Not `--project-ref`; it is deprecated.)

## 6. Verify

```sh
curl --fail --silent --show-error --retry 5 --retry-all-errors https://jyxqaaeaqxwtiagvaord.supabase.co/functions/v1/api/health
```

Expect `{"status":"ok"}`.

## Auth config (`config:push`) — only when needed

CI also runs `pnpm --filter @diwire/backend config:push --yes`. Run it locally only if
`supabase/config.toml` changed since the last deploy
(`git log -1 --format=%H origin/main -- supabase/config.toml` vs local, or the user says auth
settings changed). It needs `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET` in the environment, which lives
only in GitHub secrets — if it is missing, tell the user to run it as
`! SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET=... pnpm --filter @diwire/backend config:push --yes` rather
than pushing a config without the secret.

## Failure modes

- An access-token or unauthorized error → the CLI is not logged in; ask the user to run
  `! npx supabase login` (from `apps/backend`), then retry. A `Cannot find project ref` line is
  harmless (the repo is not `supabase link`ed; every command names the ref).
- A migration fails halfway → do not deploy the function; report the error and the migration name.

## Report

Tell the user, briefly: which migrations were applied (or none), that the function deployed, the
health result, and whether production is now ahead of `origin/main`
(`git log --oneline origin/main..main`) — if so, remind them the next CI deploy will reapply the
same code once pushed.

## The web app

The web app deploys only through CI (Vercel) on a push to `main`; there is no local web deploy. If
the user asks to deploy "everything" or the web app, deploy the backend with this skill, then commit
and push `main` (see memory: work directly on main). If the push is rejected by a branch rule, say
so plainly instead of working around it.
