# CV Site Plan

A running checklist of improvements. Tick items off as they ship, and add new ideas to the backlog at the bottom.

There are two versions of the site, and both read from `src/data/cvData.js`:

- **Classic** (`/cv/`): the professional CV.
- **Play** (`/cv/play/`): the creative version, a pretend phone you unlock and explore.

---

## Done

- [x] Shrink the profile photo, add a sitemap, and remove leftover template files (PR #1)
- [x] Deploy workflow: Node 24, newer actions, lint before build (PR #1)
- [x] Pages source switched to GitHub Actions

## Phase 1: Groundwork

- [x] Second page at `/cv/play/` (Vite multi-page build, same CV data)
- [x] "Play" link in the classic site header, and a "Classic CV" app to get back

## Phase 2: The phone

- [x] Lock screen with the time in Scotland and a notification; swipe up or tap to unlock
- [x] Home screen with a profile widget, app grid, and dock
- [x] **Messages**: an "about me" chat that types itself out, with quick-reply questions
- [x] Messages remembers the conversation for 10 minutes, so reopening it carries on where you left off
- [x] **Career**: job timeline with logos; tap a job for details
- [x] **Skills**: tap a skill to see where it was used
- [x] **Projects**: gallery of cards; tap one for details
- [x] **School**: education
- [x] **Mail**: compose an email, plus LinkedIn and GitHub links
- [x] Phone frame on desktop, full screen on mobile
- [x] Browser back button closes an app, and links like `/cv/play/#career` open an app directly
- [x] Respects "reduce motion" settings

## Phase 3: Fun extras

- [x] **Terminal app**: `help`, `whoami`, `experience`, `job <n>`, `skills`, `contact`, `neofetch`, `ls`/`cat`, tab completion, ↑/↓ history, tap-to-run shortcuts for phones, and a few hidden commands
- [x] Terminal opens on a **fake laptop** plugged into the phone by a cable (full-screen terminal window on smaller screens)
- [x] Terminal **themes**: Dracula, One Dark, Monokai, Nord, Solarized, Gruvbox, Catppuccin, Tokyo Night, GitHub (plus a hidden one); remembered between visits
- [x] `/help` (and `?`, `man`), and "did you mean…?" for typos
- [x] Konami code (↑↑↓↓←→←→BA on a keyboard; **on phones, tap the RM logo 7 times**, Android developer-options style, with a "You are now 3 steps away from being a developer" countdown). Matrix digital rain fills the screen, "Wake up, Neo…" types out, then it lands in the Terminal in Matrix mode. The `konami` terminal command triggers it too. (A swipe version also exists but is unreliable on real phones.)
- [x] **Wallpaper picker**: a **Settings** app with 8 wallpapers (including a Highlands one) plus a secret Matrix one unlocked by the Konami code, a "Surprise me" button, and a `wallpaper` terminal command. Remembered between visits; trying 5 unlocks 🖼️ Interior designer
- [x] Light mode for the Play mode apps (Settings → Appearance: light, dark or auto; also `appearance` in the terminal)
- [x] Optional sounds and haptics (off by default; Settings or `sound on` / `haptics on` in the terminal)
- [x] **More easter eggs** (December 2026):
  - Hold an app (or right-click it) for iPhone-style **jiggle mode**, where "Remove" always refuses with a joke. 🫨 Wiggle room
  - Hold the **profile widget** to flip it and see the CV in numbers. 🃏 Flip side
  - Working **side buttons** on the desktop phone: lock, screen off, volume (with a volume pill). Five quick presses of the side button (or `sos` in the terminal) call **Emergency Stack Overflow**. 🆘 Stack Overflow
  - The **tab title** asks you to come back when you switch tabs, on both sites. 👋 Don't go!
  - A custom **404 page** in terminal style, with a "did you mean…?" guess. 🧭 Off the map
- [x] **Achievements**: 31 secrets across the site, a pop-up for each one found, a **Trophies** app with hints for locked ones, an `achievements` terminal command, and "🏆 0/31 secrets found" on the classic site
- [x] **Snake in the terminal**: `snake` / `play snake` (or the shortcut button). Arrow keys or WASD on a keyboard; on phones, an on-screen D-pad or swipe on the board. P pauses, Q/Esc quits, and it speeds up as you eat. Best score is remembered, and scoring 10 unlocks the 🐍 Snake charmer achievement
- [x] **"Do a barrel roll"**: type it anywhere on the classic site (or `do a barrel roll` in the terminal) and the page spins 360°. Unlocks 🌀 Do a barrel roll!
- [x] **Gravity mode**: type `gravity` on the classic site (or run `gravity` in the Play terminal) and everything on screen falls and can be thrown around; Escape or "Put it back" restores it. Physics (matter-js) loads only when it's used. Unlocks 🍎 Newton was right
- [x] **8-bit mode**: type `8bit` (or `insert coin`) on the classic site, or run `8bit` in the Play terminal: pixel font, retro palette, chunky borders, scanlines, and the photo and logos redrawn as pixels. Escape or EXIT turns it off. Unlocks 👾 Insert coin
- [x] **Photos** app (December 2026): a library grid, albums and favourites, and a full-screen viewer with swipe and arrow keys. Only the profile photo for now; drop images into `src/play/photos` (see the README there) and they appear automatically
- [x] **Music** app (December 2026): Play mode FM, four original tracks (lo-fi, chiptune, synthwave, upbeat) generated live with Web Audio, with play/pause, skip, seek, volume and a visualiser. Playing them all unlocks 🎧 DJ. Songs you like can be listed in `src/play/music/picks.js`
- [x] **Weather** app (December 2026): the forecast for Dunfermline, which is drizzle (and dreich, smirr and haar) every day, with falling rain, an hourly strip, a 7-day forecast and joke detail tiles. Refresh it five times and the sun comes out, unlocking 🌤️ Optimist. Also `weather` in the terminal
- [x] **Incoming call** (December 2026): a recruiter rings the phone once, about 40 seconds into a visit (only on the home screen). Answer for a short scripted phone interview built from cvData, ending with the email and LinkedIn links; finishing it unlocks 📞 Nailed the phone screen. A new **Phone** app in the dock lists recent calls (call the recruiter back, or try Mum), and `call` in the terminal rings it too

## Phase 4: Classic site polish

- [x] **Restyle**: sticky sidebar (name, photo, links, section nav) with the CV on the right; one column with a slim top bar and menu on phones. Experience is always open, with FanDuel's roles as a progression and the short pre-2010 jobs grouped under "Earlier". Skills split into "Day to day" and "Also worked with". Projects without the filter chips. Geist type, teal accent, tidier print/PDF layout (4 pages)

- [x] Real downloadable PDF of the CV: made from the print layout on every deploy (`npm run pdf` after a build), with clickable links and page numbers. Also `pdf` in the Play terminal
- [x] 1200×630 preview images for links shared on LinkedIn/Slack, one each for the classic site, Play mode and the terminal; broken links (the 404 page) share the classic one (`node scripts/og/make-og-images.mjs` redraws them)
- [x] Content refresh (December 2026): new summary, tighter job bullets, consistent locations, typo fixes, jobs in date order
- [x] Privacy-friendly visitor stats with GoatCounter (no cookies; skips Do Not Track). Counts page views, Play mode apps opened, terminal commands used, PDF downloads and secrets found. Off until a site code is set in `src/utils/analytics.js`
- [x] Light/dark theme toggle (follows the system until you pick one, and remembers it)
- [x] **At a glance** (December 2026): a quick-read panel under About for recruiters (current role, years of experience, focus, location, core stack) with Download PDF and Email buttons. Set `about.lookingFor` in cvData to add an "Open to" line. Website only; the PDF keeps its 4 pages
- [x] **Speed and accessibility pass** (December 2026), checked with Lighthouse: fonts served from the site instead of Google Fonts, Map/Story/Music/Photos load only when opened (Play mode's first load is 19% smaller), stronger contrast for grey text, bigger tap targets in the terminal, and achievement pop-ups kept clear of the terminal's buttons. Every page scores 97+ for performance and 100 for accessibility, best practices and SEO

## Backlog: other creative ideas

- [x] **Terminal-only version** at `/cv/terminal/`: the whole CV as a full-window terminal that starts like an SSH login. It has the same commands, themes, Snake and hidden extras as the Play terminal, and phone-only commands point to Play mode. `exit` logs out to the CV. Plain text too: `curl -s https://rossmacfarlane.github.io/cv/cv.txt` (also `cat cv.txt`). Linked from the classic sidebar. Unlocks 🖥️ Logged in
- [x] **Explorable map** (December 2026): a Map app in Play mode. A real map of Britain and Ireland with a pin for each stop (uni, each job, home), the route drawn in date order, a card per stop, pins that merge into tap-to-zoom bubbles, and Nessie in Loch Ness
- [x] **Story** app (choose your own path): the real career from 2009 to now, one decision at a time. The real choice is what actually happened; every other choice leads to a joke alternate-timeline ending (8 of them) that you can rewind from. Endings found are remembered, and `story` opens it from the terminal. Unlocks 📖 Based on a true story and 🌌 Multiverse
