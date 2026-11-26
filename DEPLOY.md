# Deploying "Our Corner"

A walkthrough for putting this site live on Vercel, plus a full inventory of
what's real content vs. what you still need to fill in yourself.

## 1. Push the repo to GitHub

```bash
git add -A
git commit -m "Ready for deploy"
git push
```

(If you haven't made a GitHub repo yet: create an empty one on github.com,
then `git remote add origin <url>` and push.)

## 2. Import into Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and sign in (GitHub login is easiest).
2. Import the repository you just pushed.
3. Framework preset: Vercel auto-detects Next.js - leave defaults as-is.
4. Before clicking Deploy, open **Environment Variables** and add the ones below.

## 3. Environment variables

Set these in Vercel's project settings (Settings → Environment Variables), not
in a committed file - `.env.local` never leaves your machine.

| Variable | Required? | What it's for | Where to get it |
|---|---|---|---|
| `SITE_PASSWORD` | Recommended | Whole-site password gate (see below). Leave unset and the site is simply unprotected. | Pick one yourself |
| `THE_DOG_API_KEY` | Optional | Animals section's weekly dachshund photo | [thedogapi.com](https://thedogapi.com/) - free key |
| `PERENUAL_API_KEY` | Optional | Plants section's species search/photo lookup | [perenual.com](https://perenual.com/docs/api) - free key |
| `SPOONACULAR_API_KEY` | Optional | Kitchen's weekly meal plan | [spoonacular.com/food-api](https://spoonacular.com/food-api) - free key |
| `UPSTASH_REDIS_REST_URL` | Recommended | Cross-device sync (see below) - her clinic/mood/exercise/garden progress following her across phones instead of living in one browser's local storage | [console.upstash.com](https://console.upstash.com/) - free Redis database, "REST API" tab |
| `UPSTASH_REDIS_REST_TOKEN` | Recommended | Same as above - pairs with the URL | Same Upstash "REST API" tab |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Recommended | Push notifications (see below) - daily reminders to her, activity pings to you | Generate once, see below |
| `VAPID_PRIVATE_KEY` | Recommended | Same as above - pairs with the public key, keep this one secret | Generate once, see below |
| `CRON_SECRET` | Recommended | Authenticates Vercel's daily reminder cron job so nobody else can trigger it | Any random string - see below |
| `ANTHROPIC_API_KEY` | Recommended | Lets the Sunday cron job ask Claude for the Mind page's weekly summary (her moods, tags and journal for the week are sent to the Claude API). Without it the page falls back to a simple built-in summary | console.anthropic.com → API keys |

Every optional key already has a value in your local `.env.local` - copy those
same values into Vercel if you want those features working in production too.
If a key is missing, that section degrades gracefully (Kitchen falls back to
TheMealDB, Animals shows the local dachshund illustration, etc.) rather than
breaking.

## 4. Turn on the password gate

The site works fine with no password set - anyone with the link can open it.
To lock it behind a shared password:

1. Add `SITE_PASSWORD` in Vercel (see table above) with whatever password you want her to type.
2. Redeploy (Vercel → Deployments → ⋯ → Redeploy), since env var changes need a new build.
3. Visiting any page will now redirect to `/login` until the correct password is entered once - it's remembered after that via a cookie.

## 5. Deploy

Click **Deploy**. First build takes a couple of minutes. You'll get a
`*.vercel.app` URL - that's the live site.

This alone already makes the site "always up" in the sense that matters: once
deployed, Vercel serves it continuously from their infrastructure, not from
your laptop - it doesn't depend on your machine being on or a `npm run dev`
terminal staying open. A custom domain (step 6) just replaces the
`*.vercel.app` URL with your own name; it doesn't change the uptime story.

## 6. Get a custom domain

Optional, but this is how you turn `*.vercel.app` into your own name. Three
steps, roughly $10-20/year depending on the name and ending (`.com`, `.gr`,
`.love`, `.site`, etc. all price differently).

**Chosen name: `koritsakimou.com`** - confirmed available on Namecheap at
€9.73/yr (€12.92/yr retail after any first-year promo). Note this puts the
pet name in a public, look-up-able domain record (anyone can see who
registered it via WHOIS unless you add WHOIS privacy - most registrars
include this free) and it'll sit in her browser autocomplete/history - a
deliberate call already made, not re-flagging it further, just noting it
here since it's a one-way door once bought.

1. ~~Pick a name.~~ Done - `koritsakimou.com`, doesn't have to match the
   "Our Corner" title in the code either; `src/app/layout.tsx`'s
   `metadata.title` can change independently whenever you like.
2. **Buy it.** This part has to be you - it's a real purchase with your own
   payment details, which isn't something to hand off. Two reasonable paths:
   - **Buy it directly inside Vercel** (Project → Settings → Domains → Buy
     a domain). Slightly less common name availability than a dedicated
     registrar, but it auto-connects with zero DNS steps - the easiest
     option if the name you want is available there.
   - **Buy it from a registrar** (Cloudflare Registrar is priced at-cost, no
     markup; Namecheap and Porkbun are also fine) if you want more name
     choices or a specific `.gr` registrar. This needs one extra step below.
3. **Point it at the deployment** (skip this if you bought it through Vercel
   directly - that's automatic). In the registrar's DNS settings, either:
   - hand the domain's nameservers to Vercel (Vercel gives you two `ns1./ns2.`
     addresses to paste in), or
   - add the specific `A`/`CNAME` records Vercel's domain page shows you,
     if you'd rather keep the registrar's own nameservers.
   Then in Vercel: Project → Settings → Domains → Add → type the domain →
   follow its verification prompt. HTTPS is issued automatically once it
   verifies (usually a few minutes, occasionally a few hours for DNS to
   propagate).

After that, set `SITE_PASSWORD` (step 4 above) if you haven't - a real
domain name is more likely to get stumbled on than a random `.vercel.app`
one.

## 7. Turn on cross-device sync

Without this, her progress (Clinic streak/sanctuary, mood check-ins,
exercise log, garden) lives only in whatever browser she's using - it won't
follow her to a new phone, and iOS Safari can even clear it on its own if
the site goes unopened for about a week. To make it durable:

1. Create a free account at [console.upstash.com](https://console.upstash.com/)
   and a new Redis database (any region close to your Vercel deployment's
   region is fine).
2. On that database's page, open the **REST API** tab and copy the
   `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` values.
3. Add both as environment variables in Vercel (see table above), then
   redeploy.

That's it - no schema or setup beyond the two env vars. The first time she
opens the site after this is live, whatever's already in her phone's local
storage gets mirrored up automatically; from then on every device that logs
in with `SITE_PASSWORD` sees the same data. Leave the two vars unset and the
site works exactly as it does today (local-storage-only, per device).

## 8. Turn on push notifications

A daily reminder to her if she hasn't checked in yet, plus an optional ping
to you when she logs a workout. **Important iPhone limitation**: Safari on
iOS only allows push notifications for a site added to the Home Screen
first (tap the share icon → "Add to Home Screen") - a plain Safari tab can
never receive them, no matter what's set up here. The site already shows
her that instruction automatically when needed.

1. Generate a VAPID key pair once, from this project's folder:
   ```bash
   node -e "console.log(require('web-push').generateVAPIDKeys())"
   ```
   Add the two values as `NEXT_PUBLIC_VAPID_PUBLIC_KEY` and
   `VAPID_PRIVATE_KEY` in Vercel (see table above).
2. Pick any random string for `CRON_SECRET` (e.g. run
   `node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"`)
   and add it as an env var too.
3. In Vercel, **Cron Jobs must be turned on for the project** the first time
   (Project → Settings → Cron Jobs) - the schedule itself is already defined
   in `vercel.json` (once a day, ~20:00 Athens time) and picked up
   automatically on deploy.
4. Redeploy so the new env vars and the cron schedule take effect.
5. On her phone: add the site to the Home Screen, open it from there, and
   turn on "Θέλω υπενθυμίσεις" on the Home page. On your own phone, turn on
   "Θέλω να ξέρω πότε κάνει κάτι" the same way if you want the activity ping.

Leave the VAPID/cron env vars unset and this section of the Home page
simply doesn't show anything - same graceful-degradation pattern as every
other optional feature here.

## 9. Weekly curator agents (Theatre, Discover, Clinic)

Content files are kept fresh by **scheduled cloud agents** (set up via
Claude Code's `/schedule`), each of which edits only its own files, runs
build + lint, and commits + pushes directly to `main` on its own - no
approval step. Manage or inspect them at
[claude.ai/code/routines](https://claude.ai/code/routines), or ask Claude
to check their recent runs. Only the Clinic scout needs an env var (below).

- **"Weekly Athens theatre curator"** (routine `trig_01JNUuNWmJiJvvtf3B82HFWS`,
  Mondays 05:00 UTC) - `src/content/theatreShows.json`. There's no free API
  for Athens listings, so it reads athinorama.gr's listings and judges what's
  worth featuring. Every show carries `addedAt` (the refresh that first added
  it, never bumped afterwards); the Theatre page highlights the latest batch
  as "Νέο αυτή την εβδομάδα".
- **"Weekly Athens food & drink scout"** (routine `trig_01JsjGjHfjyc8X8Np1Q3fHSm`,
  Mondays 06:00 UTC) - `src/content/discoverFoodDrink.json`. Researches the
  Athens food press and adds 1-3 new places a week in the vibe of Myoko
  (Glyfada) and Akra (Pangrati): modern, chef-driven, creative - explicitly
  not traditional tavernas. Coordinates come from OpenStreetMap Nominatim.
- **"Weekly Clinic species scout (Gemini portraits)"** (routine
  `trig_01Eot3ZaHTRsdRiLoeRxsqF3`, Wednesdays 06:00 UTC) - adds three animals
  a week to `src/content/clinicCases.json` (two ordinary Greek species plus
  one rare one, Greek or exotic, marked `"rare": true` - gold Sanctuary card
  and a special message when she feeds it right), taken in order from
  `scripts/clinic-species-queue.md`, which you can edit freely. Each gets a portrait
  painted by Gemini in the existing field-guide style
  (`scripts/generate-animal-portrait.mjs`, which sends three existing
  portraits as style references plus a real Wikipedia photo for accurate
  markings, then keys out the background to a 512x512 transparent PNG). The
  agent looks at every portrait and skips the species (marked `[!]` in the
  queue) for the next of the same kind rather than commit a wrong-looking
  one. **Needs `GEMINI_API_KEY`** (from
  [Google AI Studio](https://aistudio.google.com/apikey)) set as an
  environment variable on the routines' cloud environment at
  claude.ai/code - without it the routine exits without changes.
  Each new animal also gets its real photo for the info card, downloaded
  from iNaturalist into `public/species-photos/<id>.jpg` with the
  photographer's credit in `src/content/speciesPhotos.json`
  (`npm run photo -- <id>`, Creative Commons photos only). The agent checks
  the matched scientific name and looks at the photo: `--taxon <id>` fixes a
  wrong species match, `--pick <n>` swaps a poor photo for the next one.
  `node scripts/check-clinic-portraits.mjs` confirms every case has its
  portrait and photo; run `npm run portrait -- <id> "<subject>" --photo <url>`
  to make a portrait by hand.

---

## Content that still needs your input

Everything below is scaffolding, not fabricated as real. Each item says
exactly where to edit it.

### `src/config/site.ts`
- `anniversaryDate` - currently `null`. Set it to `"YYYY-MM-DD"` to turn on the Us section's days-together counter (it shows a "needs setup" note until you do).
- `homeCoordinates` - set to Argyroupoli's suburb center, not your exact address (that street didn't resolve precisely in OpenStreetMap). Replace with an exact lat/lon if you want Discover/Plants-watering centered more precisely - drop a pin in Google Maps and copy the coordinates.
- `herName` - already set to "κοριτσάκι μου".

### `src/content/memories.json` (Us section - "Σαν σήμερα" card)
Six invented placeholder entries (Jan/Mar/May/Jul/Sep/Nov), each with a
`month`/`day` and placeholder `title`/`text`. Replace the title/text with
real memories from your relationship - add as many entries as you like, the
month/day just needs to match a real date so it surfaces on that day in
later years. `year` is optional if you remember which year it happened.

### `src/content/clinicMilestones.ts` (Clinic streak milestones)
Four placeholder messages for hitting a 1/7/30/100-day streak. Replace each
string with what you actually want to say to her at that milestone.

### `src/content/clinicCases.json` (Clinic wildlife-care mini-game)
Contains a disclaimer at the top: every `correctFoods`/`wrongFoods`/`note`
value was written from general knowledge, not verified wildlife-rehab
guidance. Worth a pass from an actual wildlife rehabber (or at least a
credible source check) before this is treated as accurate, since it's
presented as educational content.

### `src/content/discoverFoodDrink.json` (Discover section)
Real researched places (not invented), each with a `source` noted, and grown
weekly by the food & drink scout agent (section 9). Some coordinates are
street-level rather than exact pins - noted per entry in `source`.
(`discoverPlaces.json`, the older outdoor-spots list, is no longer used by
Discover.)

### `src/components/mind/EncouragementAvatar.tsx` (Mind section)
A hand-drawn SVG illustration based on a written description (dark hair,
moustache, soul patch, one earring, casual top) since no reference photo was
provided. If you want it to actually look like you, either replace this
component's SVG paths or swap in a real photo/illustration.

### `.env.local` (local dev only - see table above for the production equivalent)
Already has working keys for Dog API, Perenual, and Spoonacular from your
local setup. `SITE_PASSWORD` is commented out - uncomment and set it only if
you also want the password gate active during local development.
`UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` are commented out too -
without them, sync silently no-ops and the site behaves exactly as it did
before (local storage only), so it's safe to leave them unset while
developing. The push notification keys (already filled in, generated the
same way step 8 above describes) work locally too, though the daily
reminder cron itself only actually runs once deployed to Vercel - hit
`/api/push/daily-reminder` manually with the `CRON_SECRET` header to test
it locally.

---

## Quick pre-launch checklist

- [ ] Set `anniversaryDate` if you want the days-together counter
- [ ] Replace the six placeholder memories with real ones
- [ ] Replace the four clinic milestone messages
- [ ] Spot-check a few Discover coordinates
- [ ] Have someone sanity-check the wildlife-care Clinic content
- [ ] Decide on `SITE_PASSWORD` and add it in Vercel
- [ ] Set up Upstash Redis and add its two env vars so her progress syncs across devices
- [ ] Generate VAPID keys + a `CRON_SECRET` and turn on Cron Jobs in Vercel for push notifications
- [ ] Copy any API keys you want live into Vercel's env vars
- [ ] Deploy, then open the `*.vercel.app` link on your phone and click through every section once
