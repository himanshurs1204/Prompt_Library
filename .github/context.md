I'm building "AI Prompt Library" — a web app to create, organize, search,
and manage reusable AI prompts. This is for a personal project, so please
keep the code clean, simple, and easy to follow — the kind of code a
computer science fresher would write for a portfolio project. Avoid
unnecessary abstraction, extra design patterns, or advanced libraries where
a plain, direct approach works just as well. Readability matters more than
showing off technique.

TECH STACK
- Frontend: React (Vite), plain JavaScript — no TypeScript anywhere.
- Styling: Tailwind CSS. Also install lucide-react for icons, used
  consistently for everything (heart, pin, copy, trash, sun/moon, drag
  handle, upload/download).
- State: React Context API using plain useState and simple functions
  (addPrompt, updatePrompt, deletePrompt, toggleFavorite, etc.) — no
  useReducer/dispatch pattern, keep it direct.
- Backend: Node.js + Express, plain JavaScript.
- Database: MongoDB with Mongoose.
- Data fetching: plain fetch, wrapped in one small api.js file. No axios.

Don't set up any deployment or hosting — local development only for now.

DESIGN DIRECTION
Make the UI genuinely nice to look at, not a default Tailwind template.
- Background: white / very light gray (#FAFAFA). Cards: white, soft shadow,
  rounded-xl corners.
- One confident accent color, used consistently for buttons, active states,
  and links — a deep teal (#0D9488) fits a "library/catalog" feeling tool.
  Don't scatter multiple bright colors around.
- Font: Inter, for everything — clean and readable, no need for a second
  display font.
- Give each of the 10 categories a small consistent color (a colored dot or
  thin left border on the card) so the grid feels organized at a glance —
  that's the one distinctive visual touch. Keep everything else calm.
- Small, smooth hover/press transitions (Tailwind's transition-colors /
  transition-transform). Nothing flashy.
- Dark mode: dark gray background (not pure black), same teal accent, keep
  text contrast readable.

DATA MODEL (Prompt)
- title (string, required)
- content (string, required) — the actual prompt text
- category (string, required, one of the 10 fixed categories below)
- tags (array of strings)
- description (string)
- favorite (boolean, default false)
- pinned (boolean, default false)
- order (number) — drag-and-drop position
- createdAt / updatedAt — handled automatically by Mongoose timestamps

FIXED CATEGORIES (exactly these 10 — don't add, remove, or rename any)
Coding, Marketing, Content Writing, Email, Resume, SQL, Design, Social
Media, Productivity, Others
Put this list in one shared file (src/constants/categories.js) and import
it everywhere instead of retyping it, including on the backend for
validation.

BACKEND — Express + MongoDB
Simple REST API under /api/prompts:
- POST   /api/prompts             create a prompt
- GET    /api/prompts             get all prompts
- PUT    /api/prompts/:id         update a prompt
- PATCH  /api/prompts/:id/toggle  toggle favorite or pinned
                                   (body: { field: "favorite" | "pinned" })
- PATCH  /api/prompts/reorder     update order after drag-and-drop
                                   (body: array of { id, order })
- DELETE /api/prompts/:id         delete a prompt

Validate required fields (title, content, category) and check category is
one of the 10 valid values before saving. Return clear error messages with
sensible status codes (400 bad input, 404 not found, 500 server error)
instead of generic failures. Use a .env file for the MongoDB connection
string and port, with a .env.example included.

FRONTEND FEATURES

1. Dashboard (top of the page)
Four stat cards: Total Prompts, Favorite Prompts, Categories in use,
Recently Added (created in the last 7 days). Calculated from the current
prompt list, not stored separately.

2. Prompt cards
Title, category (with its color accent), a short description preview, and
the last-updated date. Actions on every card: Edit, Delete (with a simple
custom confirm dialog, not the browser default), Duplicate (copies the
prompt, appends " (Copy)" to the title), Favorite toggle, Pin toggle
(pinned prompts always show first), Copy to clipboard (with a toast
confirming "Copied!"), and a drag handle for reordering.

3. Add / Edit modal
Form fields: title, content (textarea), category (dropdown from the shared
list), tags (comma-separated text turned into an array), description. Show
inline errors on missing required fields, and disable the Save button
while saving so it can't be double-submitted.

4. Search, filter, sort
- Search box filtering by title or content text, case-insensitive. Wait
  briefly after the user stops typing before filtering, so it doesn't feel
  laggy.
- Category filter (sidebar list of the 10 categories, or "All").
- "Favorites only" toggle.
- Sort dropdown: Newest, Oldest, A→Z, Z→A. Pinned prompts always appear
  first regardless of sort.

5. Drag-and-drop reordering
Use plain HTML5 drag-and-drop (the draggable attribute plus onDragStart /
onDragOver / onDrop) rather than an extra library — that's enough for
reordering cards in a grid. Save the new order to the backend and to
localStorage after a drop. Turn off dragging while a search term or filter
is active, since reordering a filtered view would mess up the real order —
show a small note explaining why.

6. Import / export
- Export downloads all prompts as a JSON file.
- Import lets someone pick a JSON file, checks each entry has a valid
  title, content, and category, imports the valid ones, and shows a short
  summary of how many were imported vs skipped and why.

7. Theme toggle
Light/dark switch in the navbar, saved to localStorage so it's remembered
on reload.

8. Notifications
A small toast component you build yourself with Tailwind (no external
library) that pops up briefly after actions like saving, deleting, or
copying — one style for success, another for errors.

9. Saving data
Fetch prompts from the backend on load, and keep a copy in localStorage as
a fallback — if the backend request fails, load from localStorage instead
and show a small message that you're viewing saved data.

10. General polish
- Fully responsive — usable on phone, tablet, and desktop. Sidebar
  collapses into a simple menu on small screens.
- Escape closes any open modal. Pressing "/" focuses the search box (only
  when nothing else is currently being typed into).
- Every action that talks to the backend shows a loading state and handles
  errors gracefully instead of failing silently.
- Wrap the prompt card component in React.memo so typing in the search box
  doesn't re-render every single card.

FOLDER STRUCTURE
/backend
  /models
  /routes
  /controllers
  server.js
  .env.example
/frontend
  /src
    /components
    /context
    /constants
    /utils

Build this step by step — get the backend running and tested first, then
the frontend shell, then wire up the features one at a time. As you finish
each major part (backend API, frontend shell, CRUD wiring, the rest of the
features, polish pass), make a git commit with a clear message — don't
save it all for one giant commit at the end. You don't need to stop and
ask me between parts unless something is genuinely ambiguous. Once it's
working end to end locally, tell me what's left, if anything, and give me
the commands to run both the frontend and backend.