# Single Speed Arizona 2027 — "The Sequel"

A one-off static site for SSAZ 2027: Feb 5–7, 2027, at Bumble Bee Ranch Adventures and Event Center in Bumble Bee, AZ.

It's plain HTML, CSS, and vanilla JS, with no build step and no dependencies beyond Google Fonts. Every path is relative, so the folder works unchanged at a domain root or in any subfolder.

## Pages

| File | What it is |
|---|---|
| `index.html` | The gate: the age/narc check ("I'm in" flashes the logo full-screen for a second, then fades to the page), the big logo, the hit counter, and the Roca Roller (Kaolin's motorhome, drawn inline as SVG). Knock and it drives off to camp with a knock-creak-engine sound. |
| `narc.html` | The dead end you get for clicking "I'm a narc". |
| `camp.html` | The clickable campsite. This is the main navigation.  The header has a cracked 90s TV (the SSAZ-TRON) looping `assets/tv/bad-luck.mp4`, muted; the mushroom bag treats it as an obstacle. Under the campsite is **SSAZ**, an arcade-cabinet maze game (`js/ssaz-game.js`): drink the beer cans, dodge the cops, eat a mushroom to go invincible. Players pick boy/girl and bike color; choices and the high score are saved in each visitor's browser only. No sound. |
| `itinerary.html` | The plan (loosely). |
| `register.html` | How to register: $130 cash or check, sealed in an envelope, by mail. Example envelope, note and check. |
| `gear.html` | Bikes 'n' Shit. |
| `venue.html` + `js/gallery.js` | The venue: ranch video, getting here, weather, camping, nearby sites, and the photo wall (2019 was also at Bumble Bee Ranch). `gallery.html` just redirects here. |
| `history.html` | Coming soon: Scandinavian Jesus in a halo, ringed by "All will be revealed... soon, now fuck off!" (He stays out of the floaters on this page.) Below that, the history wheel (`js/history-wheel.js`): old photos riding the spokes of a slowly spinning wheel, oldest first, looping. To add photos, drop them in `assets/history/` and add lines to `HISTORY_PHOTOS` at the top of that file. |
| `guestbook.html` | The Atabook guestbook embed. |
| `misc.html` | Shenanigans: fact-checked cycling and doping quotes, lore, one-liners, silly links. |
| `404.html` | For GitHub Pages. |

## Preview locally

Any static server works. From this folder:

```bash
python -m http.server 8000
```

Then open http://localhost:8000/.

To test it as a subfolder the way it'll run at `/ssaz/`, serve the **parent** folder instead and browse to the subfolder:

```bash
cd ..
python -m http.server 8000
```

Then open http://localhost:8000/ssaz2027/ (or whatever this folder is named).

Opening `index.html` straight from disk (`file://`) mostly works too, but the Atabook iframe behaves better over http.

## Deploy to GitHub Pages

1. Push this folder to the root of a GitHub repo (it's already set up as one).
2. On GitHub, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to "Deploy from a branch", **Branch** to `main`, and the folder to `/ (root)`. Then click **Save**.
4. Wait a minute. The site will be at `https://<account>.github.io/<repo>/`.

The `.nojekyll` file tells Pages to serve the files as-is.

About "semi-secret": the GitHub Pages site is public to anyone who has the URL. The repo is public too, unless it's private on a paid plan. The `noindex` tags keep it out of search results, but they don't hide it. Don't put anything in here you wouldn't want a stranger to read.

## Drop it into `/ssaz/` on another host (e.g. drunkcyclist.com)

1. Copy the entire contents of this folder, including the hidden `.nojekyll` (harmless), into a folder called `ssaz` on the web host.
2. That's it. Every link and asset is relative, so it runs at `https://drunkcyclist.com/ssaz/` without changes.

You can skip `README.md` and `.git/` when copying.

**Robots:** crawlers only read `robots.txt` at a domain root (`/robots.txt`), so the copy inside `/ssaz/` is ignored there. The site doesn't depend on it, because every page carries `<meta name="robots" content="noindex, nofollow">`. If you control the host's root `robots.txt`, you can also add `Disallow: /ssaz/` there.

## Guestbook setup (Atabook)

Atabook (https://atabook.org) is a free guestbook service that lots of Neocities sites use. It was live and free as of Sept 2026.

1. Go to https://atabook.org and sign up. Pick a guestbook name, e.g. `ssaz2027`.
2. Your guestbook will live at `https://<name>.atabook.org/`.
3. In Atabook's settings, turn on moderation and pick a theme you like.
4. Open `guestbook.html` and find the block marked **GUESTBOOK CONFIG**. Paste the URL into it:

   ```js
   var GUESTBOOK_URL = "https://ssaz2027.atabook.org/";
   ```
5. Commit, push, and done. It loads inside the page in an iframe.

Until the URL is filled in, the page shows a fake DOS error explaining that the guestbook isn't plugged in yet.

## Adding gallery photos

1. Drop the images into `assets/photos/`. Resize them to around 1200px wide first, because phones at camp are on one bar of signal.
2. Open `js/gallery.js` and edit the `PHOTOS` array at the top. Each photo is one line:

   ```js
   { file: "2019-camp.jpg", caption: "Nobody remembers this" },
   ```
3. To take a photo off the wall, delete its line.

The small "snapshot strips" at the bottom of each inner page show 8 photos each, with no captions. They come from the `STRIP_PHOTOS` list in `js/site.js` (files in `assets/strip/`, cropped to 4:3), and `STRIP_START` sets where each page starts in that list so the strips differ. Add photos to that list to give the strips more variety.

## Placeholder art still needed

All of these are crude generated placeholders, drawn MS Paint-style on purpose. To swap one in, save the real art over the file using the **same filename**. Keep the proportions close and keep the cutouts on transparent backgrounds.

| File | Placeholder size | Notes |
|---|---|---|
| `assets/obj-weather.png` | 260×220 | Transparent. Links to NOAA. |

Real art already in place on the campsite (camp.html):

| File | Links to |
|---|---|
| `assets/camp-bg.jpg` | The campsite background: a real trail photo cropped to **2:1** (1600×800). Keep it 2:1, because the hotspots are positioned in percentages of this box. "GET OFF AT SSAZ" is painted into its bottom-right corner. |
| `assets/roamers/crew-26.png` | Itinerary (the crew standing around). The itinerary hero uses `assets/history/h12.jpg`. |
| `assets/howdy-cleator.jpg` | Register. Also used in the Management rail on the register page. |
| `assets/obj-photoset.png` | Gallery. |
| `assets/obj-rider.png` | Trailforks. |
| `assets/obj-rigs.png` | Gear. |
| `assets/obj-ice.png` | Guestbook. |
| `assets/obj-wine.png` | Misc. It sits flush in the scene's bottom-left corner because the photo is cut off on those two sides. |

`assets/obj-postcard.png` is the old cartoon postcard. Nothing uses it anymore.

The gear page cards use the brands' own logos, supplied by the organizers, in `assets/brands/`: `oddity.png`, `mone.png`, `paul.png` and `rage-cycles.png`.

If real art comes in at different proportions, adjust the hotspot positions in the `<style>` block at the top of `camp.html`. Look for `.h-crew`, `.h-van`, and so on. The values are `left`, `top`, and `width`, in % of the scene.

`assets/logo.png` is the real logo (the rainbow pontoon-boat skeleton version with the navy outline), with the white around the shield made transparent. The page colors were sampled from it. The CSS variable names are left over from the first logo; their roles haven't changed:

| Variable | Role | Hex |
|---|---|---|
| `--navy` | Dark fields, outlines, body text (deep purple) | `#411382` |
| `--berry` | Banners, accents (outline red) | `#CC1218` |
| `--rose` | Secondary fields, info boxes (orange) | `#FC8200` |
| `--lav` | Panels (light purple) | `#A55BD4` |
| `--ridge` | Blue fields | `#0161C9` |
| `--yellow` | Highlights, hover glow | `#FFDE06` |
| `--paper` | Content panels | `#F4F1E8` |

The GIFs in `assets/gif/` are original, generated for this site, and free to use.

## Sound

There's no background music. The only sound is the knock-creak-engine effect when someone knocks on the Roca Roller. `js/site.js` synthesizes it with the Web Audio API (`sfxDoor`), so there's no audio file. To remove it, delete the `window.SSAZ.sfxDoor()` call in `index.html`.

## Roamers (random cutouts)

98 cutouts live in `assets/roamers/` (including the Scandinavian Jesus sign and the man himself) (the five originals, `crew-01` to `crew-28`, `wiens.png`, and `crew-30` to `crew-91`). Every inner page shows up to 8 of them. Once their images load, `layout()` in `mountRoamers` measures them and stacks each side top to bottom with a 28px gap, between the header and the footer; any that don't fit sit that page out and go back into the unseen pool. They're drawn at random but never repeat until a visitor has seen all of them (tracked per browser in localStorage as `ssaz-roamers-seen`), then a fresh cycle starts. Sides alternate (`COUNT` in `mountRoamers` sets the maximum). On wide screens they sit in the page margins; on narrower screens they peek in from the screen edge. Segura links to his "Bikes" YouTube clip, and Wiens links to the neal.fun speed game with a "think you're fast?" hover label. The list is `ROAMERS` in `js/site.js`: add `{ src: "file.png", alt: "..." }` for a new one, plus `href` if it should be a link and `label` for a hover tooltip. On the camp page they only appear on wide screens, so they never cover the clickable scene.

## Mushroom mode

Every page with a banner has a floating, sparkling bag of mushrooms labeled DO NOT EAT just right of the title (or after the tagline if a cutout is in the way; it hides itself when there's no room). Clicking it turns on `html.tripping`: colors cycle, panels go wavy and furry, borders glow, photos melt (SVG displacement filters), glitter falls, and Spokey turns into a person with a wrench head and new lines (`SPOKEY_TRIP`). It lasts across pages for the browser session. The green X bottom-left ("barf it up") ends it. All of it lives in `mountShrooms`/`setTrip` in `js/site.js` and the trip section of `css/site.css`; `assets/spokey-human.svg` is trip Spokey.

## Scandinavian Jesus

Everyone sees the "Have you found Scandinavian Jesus yet?" road sign (`assets/roamers/sign-scandi-jesus.svg`) on the camp page. On screens too narrow for side margins it parks at the right end of the camp banner. The very next page they open shows the man himself (`scandi-jesus.jpg`, 1.25x the other cutouts); hovering him says "Good fuckin' job, you found me. I got nothin'". After that he's back in the normal rotation. Progress is remembered per browser in localStorage (`ssaz-sj`: 0, then 1 after the sign, then 2 after Jesus).

## Spokey (our Clippy)

Spokey is a spoke wrench with googly eyes (`assets/spokey.png`) who shows up on every page, talks trash in a speech bubble, and can't be hovered, clicked, or silenced: he ignores the mouse entirely and bolts whenever the pointer (or a finger) gets within 70px of him or his bubble. He picks a random line on each page load and a new one every minute, and never repeats a line (or a taunt) within a browser session until he has used them all. His lines live in the `SPOKEY` object in `js/site.js`: `general` is used everywhere, and the per-page lists (`register`, `gear`, and so on) come up twice as often on their own page. `SPOKEY_TAUNTS` are what he says while running away. There is no off switch.

## Facts checklist

- Dates: Fri Feb 5 – Sun Feb 7, 2027
- Venue: Bumble Bee Ranch Adventures and Event Center, Bumble Bee, AZ, on the Black Canyon Trail
- Fee: $130 per rider, cash or check (payable to Roca Roja Bicycles, memo "SSAZ + names"), +$50 per non-riding +1, by mail to Flat Tire Bike Shop, 6061 E Cave Creek Rd Ste 7, Cave Creek, AZ 85331. Registrant name(s) and a neatly written email go on a note inside a sealed envelope. Camping is extra ($15/vehicle/night, RV hookups $45), paid to the ranch on arrival.
- Saturday ride start: 8:00 AM.
- Weather: https://forecast.weather.gov/MapClick.php?lat=34.2059&lon=-112.1488. These coordinates are within about 200 m of Bumble Bee's town center (34.2047, -112.1481), and NOAA serves it from the Flagstaff office.
- Trails: https://www.trailforks.com/region/black-canyon-city/
