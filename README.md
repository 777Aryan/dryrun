# Dryrun

[Open Dryrun](https://dryrun-jade.vercel.app)

Learn computer science through animated lessons, interactive quizzes and short stories with Pip and Luma. Bookmark lessons, resume videos and track your progress across devices. The live demo uses Clerk development mode. Use a test account and sample data.

Dryrun uses Next.js, TypeScript, Tailwind and CodeMirror. Use Node 22.12 or newer for the full test toolchain.

## Run locally

```sh
npm ci
npm run dev
# For a production build
npm run build
npm start -- -H 127.0.0.1
```

Visit [Binary Search](http://localhost:3000/learn/cpp-dsa/binary-search). Local profiles, quizzes, lesson completion, bookmarks, playback positions, solved exercises and drafts use this browser’s storage. Signing in with a new local profile imports guest work. For signed-in profiles, see Clerk authentication below. Payments are disabled.

## Coding sandbox

JavaScript runs in a fresh QuickJS WebAssembly context for each case inside a disposable browser worker. Each context has a 16 MiB heap limit and a 512 KiB stack limit. The batch has a two-second interrupt deadline and a five-second worker watchdog. Only integer results and bounded error messages are returned.

Python, C++ and Java use the local Docker CLI through a loopback-only Next.js route. The project on this Mac has Lima and the Docker CLI under the ignored `.sandbox/bin` directory. Its local configuration is in `.env.local`. Start or stop the dedicated Linux VM with the following commands.

```sh
npm run sandbox:start
npm run sandbox:stop
```

For a fresh Mac checkout, install Lima and the Docker CLI or place their official binaries in `.sandbox/bin` with Lima’s matching share and libexec directories. Run `npm run sandbox:start` to initialise the VM and build the image. Set DRYRUN_DOCKER in .env.local to the absolute path returned by `command -v docker` or the project-local executable. Set DOCKER_HOST to `unix:///absolute/project/path/.sandbox/vm/dryrun/sock/docker.sock`. Restart Next after changing the environment. The first build downloads Linux and language packages. The startup script reuses the existing image. To rebuild after changing the Dockerfile, use `docker build -t dryrun-lessons:1 sandbox` with the same DOCKER_HOST.

Every native run uses a disposable unprivileged container with networking disabled, a read-only root filesystem, no host mounts and a 48 MiB writable temporary directory. Limits include one CPU, 384 MiB RAM, 64 processes, seven seconds for compilation, three seconds for execution, a twelve-second outer timeout and 8 KiB combined output. The Next.js route passes source through stdin. It never falls back to a host interpreter. If the VM is offline, drafts and JavaScript remain available.

Keep this configuration local. The Docker socket controls the dedicated VM. A public deployment needs an independently managed execution service, authentication, rate limiting and isolation between tenants. Tests check returned values. They do not prove asymptotic complexity or implementation technique.

## Add lesson videos

Put a landscape 1920×1080 H.264 MP4 and optional English WebVTT file in `public/videos/`. Map the same lesson key in both dictionaries in `src/lib/data/videos.ts`.

```ts
export const videoSources: Record<string, string> = {
  "cpp-dsa/binary-search": "/videos/binary-search.mp4",
}
export const captionSources: Record<string, string> = {
  "cpp-dsa/binary-search": "/videos/binary-search.vtt",
}
```

Unmapped lessons retain their step animations. MP4s use a 16:9 stage at all widths. The player supports K for play or pause, arrow keys for seeking and F for fullscreen when a control has focus. Public assets can be read by anyone.

## Content and verification

Lesson summaries and quizzes live in `src/lib/data/courses.ts`. Worked examples are keyed by scene in `src/lib/data/notes.ts`. Coding contracts, templates and cases live in `src/lib/practice/problems.ts`.

Run the browser tests against a running production build. Set BASE_URL if using another port and CHROME_PATH if using an installed Chrome instead of Playwright Chromium.

```sh
npm run lint
npm run typecheck
npx playwright install chromium
npm run test:e2e
npm run test:lessons
npm run test:profiles
npm run test:practice
TEST_NATIVE=1 npm run test:practice
```

## C++ & DSA curriculum

Edit module descriptions, lesson order, stable slugs and titles in `src/lib/data/modules.json`. Preserve existing slugs to retain bookmarks, completions, quiz IDs and drafts. New lesson explanations, dry runs, costs and two checks live in `patterns.json` beside it. Each check lists the prompt, correct option, distractor and explanation in that order. The adapter in `dsa.ts` reuses the four original lesson records and their existing access rules.

Add the MP4 path under `cpp-dsa/<slug>` in `src/lib/data/videos.ts`. The lesson automatically switches from the 16:9 placeholder to the shared player. Coding tasks in `src/lib/practice/patterns.ts` use test triples of array, integer argument and expected integer result, plus an evaluator for custom input.

Run `npm run test:curriculum` for content checks and `npm run test:dsa-nav` against a running instance for responsive navigation and progress checks.

## Clerk authentication

Add NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY from the same Clerk application to the ignored .env.local file. Restart the dev server or rebuild for production. With both keys configured, /signin provides Clerk sign-in, registration, profile and sign-out controls. Without both keys the existing local demo profile remains available. Courses stay public. On Vercel, configure DATABASE_URL separately in Preview and Production for Neon sync of completion, quiz answers, bookmarks, playback positions, recent lessons and streaks. Code drafts and guest progress stay in browser storage. The current hosted demo uses Clerk development keys. Use test accounts only. Local demo profiles are separate from Clerk accounts.

## Shared Preview

Pushes to `main` automatically deploy to [the live site](https://dryrun-jade.vercel.app) through Vercel. Use a separate branch for work in progress. Run `npm run deploy:preview` to update the shared preview. This checks the new Preview before moving https://dryrun-preview.vercel.app to it. A standalone Vercel deployment does not move this alias.
