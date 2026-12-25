# typooo

typooo is a focused typing tutor with guided practice, lessons, and progress tracking. Every lesson is designed to help you improve your typing speed and accuracy. The app is built with [SvelteKit](https://kit.svelte.dev/) and deployed to GitHub Pages.

## Deploying to GitHub Pages

The site is built and deployed automatically when changes are pushed to `master`. The deployed site is available at <https://arijit4.github.io/typooo/>.

To enable deployment once, open the repository's **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. The workflow in `.github/workflows/deploy-pages.yml` then builds the app and deploys `dist`; it can also be started manually from the Actions tab.

For local development, run `npm ci` followed by `npm run dev`. To create a production build, run `npm run build`.
