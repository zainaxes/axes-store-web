# Axes Store

A Windows Store-style web app built with React, TypeScript and Vite. The 40 listings include 21 games, 15 apps and four desktop themes. Each has a local icon and four gallery images.

## Run locally

Use Node.js 22.12+ or 24 and npm. In PowerShell, run these commands in the project folder.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the local address printed by Vite. The default is [http://127.0.0.1:5173](http://127.0.0.1:5173). Run `npm.cmd run build` to type-check and generate the production site in `dist`. Serve that folder at the root of an HTTP site or use `npm.cmd run preview`.

## Using the store

- Press Ctrl+K to search. Use the arrow keys and Enter to select a result. Alt+Left returns to the last page.
- Hover over a listing for its preview. Open a product to see the screenshot gallery, requirements and publisher. In the viewer, use Left, Right and Escape.
- Select Get or Play with Axes Pass to start a simulated transfer. Pause or cancel in Downloads. Library includes active and completed downloads. Open the more menu on a product to add it to your wish list.
- Downloads, saved items and themes use browser storage for this origin. Applying a theme changes the store shell. Minimize and close hide the shell until you select its store icon. Maximize uses browser fullscreen when available.

This is a frontend demonstration. It does not install software, check hardware, charge accounts or grant subscriptions. Open launches a web app, publisher site or Microsoft Store listing. Prices, promotions, device compatibility, permissions and some metadata are illustrative.

## Browser checks

Run `npm.cmd test` with Google Chrome installed. The task builds the production site, starts a temporary preview server and runs Playwright tests in isolated browser contexts. To run against Microsoft Edge, set `$env:BROWSER_CHANNEL = "msedge"` first.

## Catalog and assets

The catalog uses a local snapshot of [Microsoft Store](https://apps.microsoft.com/) product artwork and metadata. Each available product ID appears in `src/metadata.json`. Additional UI screenshots come from [Figma Learn](https://help.figma.com/hc/en-us/articles/15297425105303-Explore-design-files), [Figma's editor tour](https://help.figma.com/hc/en-us/articles/30925881896727-FD4B-Navigate-Figma-Design-files) and the [VS Code interface guide](https://code.visualstudio.com/docs/getstarted/userinterface). Product names and artwork belong to their respective owners. Confirm distribution rights before publishing.

The rail uses [Fluent UI System Icons](https://github.com/microsoft/fluentui-system-icons) under the [MIT license](public/rail/LICENSE.txt). Other controls use Lucide. The original screen recording stays in `ref` and is excluded from the built site.

## Production

[store.zainaxes.com](https://store.zainaxes.com/) serves the storefront. Pushes to the main branch of zainaxes/axes-store-web trigger Cloudflare Pages to run `npm run build` and publish `dist` at [axes-store-web.pages.dev](https://axes-store-web.pages.dev/).

The separate `axes-store-web-router` Worker selects the public storefront files. The existing `axes-store` Worker remains the Custom Domain origin for app pages, API calls, release redirects and update checks. Keep that binding in place.

After changing routing rules, run `npm test` and deploy the router with `wrangler deploy --config edge/wrangler.toml` using an authorized Cloudflare account. Ordinary storefront changes only need a push to main. Removing the router's route in Cloudflare restores the original storefront.
