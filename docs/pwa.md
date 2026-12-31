# Installing Kinplay as an app (PWA)

The website can be installed on Android, iPhone, iPad, Windows, Mac and Linux straight from the browser. This installs the website itself, not the builds from the `kinplay-app` repository: it updates whenever the website is deployed.

| Piece | File |
| --- | --- |
| Name, icons, colours | `src/app/manifest.ts` |
| Service worker | `public/sw.js` |
| Registers the worker, saves the games | `src/components/pwa/PwaSetup.tsx` (in the root layout) |
| Install state and prompt | `src/lib/install.ts`; the script that catches the browser's prompt early is in `src/app/layout.tsx` |
| "Get the app" section | `src/components/landing/GetTheApp.tsx` (`/#app`), linked from the hero (tablets and up), navbar and footer |

## Installing

- **Chrome, Edge, Samsung Internet:** the button opens the browser's own install prompt.
- **iPhone and iPad:** browsers there have no prompt, so the button shows the steps (Share, Add to Home Screen).
- **Others, or a prompt that was already used:** the button shows general steps.
- Give install buttons and links the class `hide-in-app`. It hides them inside the installed app.

## Offline

- Pages always come from the network when there is one, so visitors never get an old version. Saved copies are used only without a connection.
- **After installing, and each time the installed app opens,** the home page, all games and their files (about 5 MB) are saved. If the home page hasn't changed since the last time, nothing is downloaded. Ordinary visitors don't download this; for them only pages they opened work offline.
- New games are included by themselves, because the list comes from the links on the home page.
- Online play and analytics need internet.
- Files under `/_next/static` have a hash in their name, so a saved copy is always right. Files only an older version used are deleted after a full save.
- If the way things are stored changes, raise the version in the cache names at the top of `sw.js`.

## Testing

The worker runs only in a production build, on `https` or `localhost`:

1. `npm run build && npm start`, open the site in Chrome and install it.
2. In DevTools > Application > Cache storage, wait for `/__saved` in `kinplay-pages-v1`.
3. Stop the server and open some games.

To get rid of a test install's worker, use DevTools > Application > Service workers > Unregister.
