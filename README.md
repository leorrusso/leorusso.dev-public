# leorusso.dev

Personal site of Leonardo Russo, an AI engineer. English and Portuguese pages, a blog, a links page, and a walkable beach diorama, Grok City, at `/3d` (Portuguese: `/pt/3d`).

The production site is [leorusso.dev](https://leorusso.dev). Vercel deploys it from `main`.

## Preview

![Home page on a desktop](docs/screenshots/home-desktop.webp)

![Grok City loading screen](docs/screenshots/grok-city-boot.webp)

![Walking in Grok City](docs/screenshots/grok-city-walk.webp)

![Home page on a phone](docs/screenshots/home-mobile.webp)

## Stack

- [Astro](https://astro.build) for pages, the blog, and the build
- React for the `/3d` page
- [React Three Fiber](https://r3f.docs.pmnd.rs/), [drei](https://github.com/pmndrs/drei), and [Rapier](https://github.com/pmndrs/react-three-rapier) (`@react-three/rapier`) for the 3D scene
- Tailwind CSS

## Run locally

Node.js 22.12 or newer.

```sh
npm install
npm run dev
```

The dev server is at <http://localhost:4321>.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the local server |
| `npm run build` | Build the site into `./dist/` |
| `npm run preview` | Serve that build locally |
| `npm run check:posts` | Check English and Portuguese posts for slug and title clashes |

English posts live in `src/content/blog/`. A Portuguese version is a separate file at `src/content/blog-pt/<slug>.md` and is served at `/pt/blog/<slug>/`. Use the same slug as the English file. Set `translationOf` to the English slug only when the filenames differ.
