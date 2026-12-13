# Canteen Management System

Full-stack canteen ordering system built to the spec in `Canteen  Application.docx`.

| Layer | Technology |
| --- | --- |
| Frontend | React.js (Vite) |
| Styling | Material UI (dark theme) + CSS3 |
| Backend | FastAPI (Python) |
| Database | MongoDB (`canteen_db`) |
| API | REST, Axios client |
| Routing | React Router DOM |
| Validation | Pydantic |

## Running it

MongoDB must be running first (it is installed as a Windows service).

**Backend** — from `backend/`:

```powershell
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

- API: http://127.0.0.1:8000
- Interactive docs: http://127.0.0.1:8000/docs

**Frontend** — from `frontend/`:

```powershell
npm install    # first time only
npm run dev
```

- App: http://localhost:5173

## Logging in

| Role | Credentials |
| --- | --- |
| Admin | `admin@canteen.com` / `admin123` |
| User | register your own account from the app |

The admin is a fixed account defined in `backend/app/routes/auth.py`. Everyone who
registers through the app is a regular user.

## Screens

Both roles share an app shell: a sidebar for navigation, a top bar, and (for users) a
running bill total with a cart button.

**User**

| Route | Screen |
| --- | --- |
| `/dashboard` | Menu — category tabs, search, add to bill |
| `/orders` | My Orders — spend summary and full history |

Flow: browse the menu → **Add** items (quantity steppers on the card and in the bill) →
the total updates live in the top bar → open the bill → **Place Order** → the order
appears under My Orders with its status. The bill survives a page refresh, **Reorder**
on any past order drops its items straight back into the bill, and **Cancel** calls off
an order that is still Pending.

**Admin**

| Route | Screen |
| --- | --- |
| `/admin` | Overview — counts, revenue, recent orders, category mix |
| `/admin/items` | Food Items — add / edit / delete, availability toggle, search, sortable columns |
| `/admin/orders` | Orders — status filter, search, change status |

## Responsive behaviour

Verified at 320, 360, 390, 414, 600, 768, 1024, 1280 and 1536 px on every screen:
no horizontal scrolling anywhere, nothing clipped, and no tap target under 44 px
on touch devices.

What changes by size:

- **Sidebar** — permanent from `md` up, collapsing behind a menu button below it
- **Admin tables** (Food Items, Orders, and the Overview recent-orders panel)
  become stacked cards below `md`. A five- or six-column table on a phone would
  mean scrolling sideways to read one row, so those screens render a card per
  record instead, with the same controls
- **Add/edit food item dialog** goes full-screen on phones — six fields in a
  floating dialog is too cramped otherwise
- **Menu grid** runs 1 / 2 / 3 / 4 columns from phone to wide desktop
- **Cart** is a 400 px drawer on desktop, full-width on phones
- **Touch targets** — buttons, icon buttons, tabs and inline links get a 44 px
  minimum under `@media (pointer: coarse)`, so desktop keeps its tighter density

## Motion

Interaction feedback is CSS-driven (no animation library): staggered card and row
entrances, page transitions on navigation, a cart badge that pops when an item is
added, totals and stat figures that roll to their new value, photo zoom on card
hover, shimmering skeletons while data loads, and press feedback on buttons.

Keyframes live in `frontend/src/index.css`; `useCountUp` in `frontend/src/utils/`
drives the rolling numbers. Everything is wrapped in a `prefers-reduced-motion`
guard that cancels the animations outright — content lands fully visible rather
than stuck on a first keyframe — so the app stays usable with OS motion reduction on.

## Performance

Menu photos are stored in `backend/static/food` as WebP and served by the API, not
fetched from the internet: a ~48 KB card image plus a ~8 KB `-thumb` variant that the
admin table rows use. They are sent with `Cache-Control: immutable`, so a repeat visit
serves all twelve from browser cache.

Measured on this machine: menu heading visible in ~465 ms, all twelve photos decoded by
~505 ms (~33 ms each), and ~319 ms on a warm reload with every photo cached.

Each screen is a lazily-loaded chunk, and React, MUI and app code are split into
separate vendor bundles so a code change doesn't invalidate the framework in anyone's
cache. Search inputs are debounced, admin tables paginate, and list responses are
guarded against a stale request overwriting fresher data.

To re-fetch or change the photos, edit `SEED_ITEMS` in `backend/app/main.py` and drop
matching files into `backend/static/food`.

## Collections

`users` — `user_id`, `name`, `email`, `password` (bcrypt hash), `role`, `created_at`

`food_items` — `item_name`, `price`, `category`, `description`, `image`, `available`

`orders` — `user_id`, `name`, `items[]`, `total_amount`, `order_date`, `status`

`category` and `description` are additions to the document's schema — the menu needs
them for filtering and for the item cards. On startup the app seeds any missing item
from a 12-item demo menu and backfills these two fields on rows created before they
existed, without touching a price or availability an admin has set.

## API

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/auth/register` | public |
| POST | `/auth/login` | public |
| GET | `/auth/me` | authenticated |
| GET | `/food-items` | authenticated (users see available items only) |
| POST | `/food-items` | admin |
| PUT | `/food-items/{id}` | admin |
| DELETE | `/food-items/{id}` | admin |
| POST | `/orders` | authenticated |
| GET | `/orders` | authenticated (users see own orders, admin sees all) |
| PUT | `/orders/{id}/cancel` | owner (while Pending) or admin |
| PUT | `/orders/{id}/status` | admin |
| DELETE | `/orders/{id}` | admin |
| GET | `/static/food/*` | public (menu photos) |

Auth uses JWT bearer tokens (1 day expiry), attached automatically by the Axios
interceptor in `frontend/src/services/api.js`. A 401 clears the session and returns
the user to the login screen.

## Notes

- Order totals are recalculated server-side from the database price of each item, so a
  tampered client payload cannot change what a customer is charged.
- Admin-only endpoints are enforced in the backend, not just hidden in the UI, and
  `/admin*` routes redirect a non-admin back to their own dashboard.
- Theme tokens live in `frontend/src/theme.js` — change `palette.primary` there to
  restyle the whole app.
- Food images are remote URLs; a tinted placeholder shows until one loads, and stays if
  the URL is missing or fails.
- Configuration lives in `backend/.env` (`MONGO_URL`, `DATABASE_NAME`, `SECRET_KEY`).
  Rotate `SECRET_KEY` before deploying anywhere shared.
