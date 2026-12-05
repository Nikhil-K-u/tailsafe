# TailSafe Mobile (React Native + Expo)

The TailSafe customer app for iOS and Android. It talks to the **same Spring Boot API** as the Angular web app
(`/api/v1/...`), reuses its data models, and ships fixes to installed phones **over the air** with
[EAS Update](https://docs.expo.dev/eas-update/introduction/), so most changes don't need an App Store / Play Store release.

| | |
|---|---|
| Stack | Expo SDK 58, React Native 0.88, Expo Router, TypeScript |
| Auth | Same `jwt` HttpOnly cookie as the web app (kept by the native cookie jar), plus `Authorization: Bearer` fallback if the backend returns a `token` |
| OTA updates | `expo-updates` + EAS Update, channels `development` / `preview` / `production` |

## Features

Mirrors the customer side of the web dashboard:

- **Sign in / register** (`/auth/login`, `/auth/register`, `/auth/me`, `/auth/logout`)
- **Home**: stats and recent activity (`/dashboard/stats`)
- **My Pets**: list, details, remove; **Add pet** uploads a vet record (PDF/photo) to `/ai/check-eligibility`, pre-fills the form from the AI result, then `POST /pets`
- **Plans**: browse plans and subscribe an eligible, uninsured pet (`/plans`, `POST /policies`); cancel from the pet screen
- **Claims**: list, details, and **submit a claim** with a receipt file (multipart, same fields as the web form)
- **Assistant**: AI chat, optionally about a specific pet (`/ai/chat`)
- **Account**: profile, app version, update channel/runtime, "Check for updates", sign out

Admin screens (plan management, claim review, users) stay on the web app.

## Project layout

```
mobile/
  app.json            Expo config (runtimeVersion policy, updates, API URL)
  eas.json            Build profiles → update channels
  src/app/            Screens (Expo Router: every file is a route)
    (auth)/           login, register
    (tabs)/           Home, My Pets, Plans, Claims, Assistant, Account
    pets/, claims/    detail + create screens
  src/api/            fetch client, endpoints, service functions (mirror of tailsafe/src/app/core/services)
  src/types/models.ts Mirror of tailsafe/src/app/core/models
  src/updates/        OTA update hook
  src/components/     UI kit, update banner
```

## Run locally

```bash
cd mobile
npm install
EXPO_PUBLIC_API_URL=http://<your-LAN-IP>/api npx expo start
```

`expo-dev-client` is installed, so use a development build (`npx eas-cli@latest build --profile development`)
or `npx expo run:android|ios`. A phone can't reach `localhost` on your computer; use your LAN IP or the deployed URL.

> The backend sets the `jwt` cookie with the `Secure` flag in production. Over plain `http://` in local dev the
> phone may not send it back, so either point the app at the HTTPS deployment or have the backend return a `token`
> in the login response (the app stores it in SecureStore and sends it as `Authorization: Bearer`).

### API URL

`src/api/config.ts` resolves the base URL (including `/api`) in this order:

1. `EXPO_PUBLIC_API_URL` (inlined at bundle time, so it can differ per channel via EAS environment variables)
2. `expo.extra.apiUrl` in `app.json` (currently the placeholder `https://tailsafe.example.com/api`, matching `nginx.conf`; change it to your real domain)

## One-time EAS setup

```bash
cd mobile
npx eas-cli@latest login
npx eas-cli@latest init               # creates the EAS project, writes extra.eas.projectId to app.json
npx eas-cli@latest update:configure   # writes updates.url (https://u.expo.dev/<projectId>) to app.json
```

Commit the `app.json` changes those commands make. Optionally set `EXPO_PUBLIC_API_URL` per environment:

```bash
npx eas-cli@latest env:create --environment production --name EXPO_PUBLIC_API_URL --value https://<domain>/api --visibility plaintext
```

Then build once per channel. Each build is permanently tied to the channel in its `eas.json` profile:

```bash
npx eas-cli@latest build --profile preview --platform android     # internal APK for testers → channel "preview"
npx eas-cli@latest build --profile production --platform all      # store builds → channel "production"
npx eas-cli@latest submit --profile production                    # upload to the stores
```

## Publishing an over-the-air update

Change any JS/TS code or images, then:

```bash
cd mobile
npm run update:preview -- --message "Fix claim form validation"       # testers first
npm run update:production -- --message "Fix claim form validation"    # everyone
```

(These run `eas update --channel <name> --environment <name>`.)

What happens on the phone:

1. On the next launch the app checks the update server (`checkAutomatically: ON_LOAD`) and downloads the update in the background; launch is never blocked (`fallbackToCacheTimeout: 0`).
2. The app also re-checks when it comes back to the foreground (at most every 15 minutes, see `src/updates/useOtaUpdates.ts`).
3. Once downloaded, a **"A new version of TailSafe is ready · Restart now"** banner appears. If the user ignores it, the update applies on the next cold start.
4. Users can also tap **Account → Check for updates**.

### Promote, roll out gradually, roll back

```bash
# ship exactly what testers verified to production (no rebuild)
npx eas-cli@latest update:republish --channel preview --destination-channel production

# roll out to 10% of production users first
npx eas-cli@latest update --channel production --rollout-percentage 10 --message "..."

# something broke: roll back to the previous update (or to the build's embedded bundle)
npx eas-cli@latest update:rollback
```

### Automatic publishing from GitHub

`.github/workflows/mobile-eas-update.yml` publishes to **preview** on every push to `main` that touches `mobile/`,
and to **production** when run manually from the Actions tab. Add an `EXPO_TOKEN` repository secret
(create one at https://expo.dev/settings/access-tokens); until then the job is skipped.

## When you need a new store build instead of an OTA update

OTA updates can only change JavaScript and assets. The runtime version uses the `appVersion` policy, so an update
only reaches builds with the same `expo.version`. You **must** bump `version` in `app.json` and ship a new build when you:

- add or upgrade a package with native code (anything installed via `npx expo install` that isn't pure JS),
- upgrade the Expo SDK,
- change native config in `app.json` (permissions, icons, splash, bundle id, plugins).

After the new build is live, publish updates as usual; old builds keep receiving updates for their own version only.

## Checks

```bash
npm run typecheck
npx expo export --platform android --platform ios   # same bundling step eas update runs
```
