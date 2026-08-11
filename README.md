# Note Board  my submission
NAME: Given mwaanga 
contacts: 0975697525 or 0964260523
          givenjr326gmail.com 

Built noteboard per the brief: fetch/create/edit/delete/reorder notes, rich text with TipTap,
sanitized on save, drag and drop reorder, shared state through `@lit/context`. No framework, no
`any`, no unexplained casts.

Everything is found in `src/note-board/`. The type contract in `types.ts` is untouched from what was
given ; i saw no need need to extend it.

## Choices 

- **TipTap (starter-kit + placeholder + link)**  it was already installed and it's what I'd reach
  for anyway. Didn't see a reason to hand roll a contenteditable wrapper when the requirements says pick
  what's sensible and explain it.

- **DOMPurify**  same logic. Allowlist is intentionally tight (`p, br, strong, em, u, s, a, ul, ol,
  li, code, pre, blockquote, h1, h2, h3`), attrs limited to `href/target/rel`. Sanitizing runs on
  save in `note-card.ts` before it ever hits the API, and again defensively in the read view before
  render so even if something bad got into a note some other way, it still can't render.

- **sortablejs**  handle based dragging (`.drag handle`, not the whole card) so you don't
  accidentally start a drag while selecting text inside a note. Reorder is wishful; I recoded
  local order immediately in `computeReorder`, then batch persist all the new positions with
  `Promise.allSettled`. If any of those PATCH calls fail, I reload from the server instead of trying
  to patch up a half applied local state figured a full reload is more honest than guessing.

- **`@lit/task`** for the initial load  gives me pending/error/complete states for free instead of
  hand rolling booleans, and it works  well with retry (just click retry a lot).

## What's Work properly

- Load → loading/error/empty/list states, all controlled by the task lifecycle
- Create, edit, delete, all round trip through `NotesApi` and update local state without a refetch
- Reorder work well even after page reload.
- Context store is provided once at `<note-board>` and cover by `<note-card>`  no prop drilling
- `reorder.test.ts` covers the pure reorder math (empty arrays, unknown ids filtered out, order
  data preserved)

## What I know is rough or not working well 

I'm not pretending this is finished. A few things I noticed aren't fully operational
:

- **`sanitize.test.ts` is skipped right now.** I wrote the tests to match the sanitizer settings I
  used, but couldn't figure out why they weren't passing under happy do.
   `reorder.test.ts` already covers the testing requirement, but sanitizing is the more important thing to test since
  it's about security.
- **Focus doesn't go anywhere after you delete a note.** It should move to the next note or back to
  a nearby button, but right now it just disappears. I noticed this but didn't fix it, wanted to
  mention it instead of leaving it looking like I missed it.
- **The mock API doesn't run in the preview/production build.** `main.ts` only starts the mock
  worker in dev mode, so `npm run preview` will show a 404 for `/api/notes`. This isn't part of what
  was required, just stating it so that i doesnt look off.

Didn't try any bonus items, i focused on  getting the required flow solid over stretching into
extras.

## Time log
1. trying to understand what is been asked of me  12:30 friday  07/08/26
2. Built noteboard load lifecycle with `@lit/task` and context store  11:00- 17:45 08/08/26
3. Built notecard , wired up TipTap, sanitize-on-save 19:00 - 23:08 08/08/26
4. Drag and drop reorder sortablejs + computeReorder  15:30- 19:54 09/08/26
5. Styling pass, empty/error states.      22:00-23:50 09/08/26
6. Tests + README  10:43- 20:04  10/08/26 
 this roughly took about 26 hours to put together also do note that i was taking breakings so the time might not be 100% accurate 
## Running it  


npm install
npm run dev        # http://localhost:5173, MSW live
npm run test        # vitest
npm run test:e2e    # cypress component tests, headless
```

All confirmed working against the scaffold's scripts as is.
