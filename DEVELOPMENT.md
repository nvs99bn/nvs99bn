# VSean portfolio

The static portfolio uses local fonts, assets and a bundled Three.js renderer. The home page displays a frame rendered from the workstation scene until the visitor interacts with it. Project links load the renderer immediately. Update the renderer in `src/sculpture.js` and the adjacent scene modules.

## Local checks

Use Node.js 24 and Python 3.11 or newer. From the repository root run the following commands.

```sh
npm ci
npm run build
npm run format:check
python -B -m unittest discover -s examples
python -B -m unittest discover -s tests
npx playwright install chromium
npm test
python -B release.py
```

Set `CHROME_PATH` to use an installed Chromium browser. The tests cover the portfolio and the archived local pages. The archive stays in the working tree for old links and regression tests.

## Publication

`release.py` checks page metadata and local HTML links, then writes `dist/portfolio.zip`. The archive includes the public pages, CV, assets, licenses and illustrative Python examples. Only those files belong in the published site. Keep previews, inbox data, test logs and the old personal project out of the deployment.

The intended URL is https://vsean.dev/. Update canonical and social metadata, structured data, sitemap, CV, README, release script and llms.txt together if it changes.

GitHub Actions publishes the validated archive to GitHub Pages. Run Quality checks manually from main with **publish** selected. The default run produces the static archive without deploying it. To roll back, restore the last approved revision on main and run the same checks and publish action.

After deployment verify the home page, the CV and the ticket workflow, then open a mobile project directly and verify the example dialog. Verify the old game URL is absent. The profile README is a separate GitHub surface and uses assets/dawn from the repository.

## Ask and contact

Run `python preview.py` and open [Ask VSean on your machine](http://127.0.0.1:8891/#ask). The preview listens on loopback only. The separate local save action saves a UTF-8 text file in `../OneX-profile-private/Ask-Inbox/`. Set `--inbox` to use another directory outside the site. Run `python -B -m unittest discover -s tests` to check delivery with temporary data.

Ask searches bundled project notes in the browser. On https://vsean.dev/ visitors can also request an answer from Workers AI. The contact dialog supports direct delivery through Cloudflare Email, or the visitor can open a draft in Gmail or their email app. See [Hosting and delivery](SERVER.md) for configuration and privacy controls.

## Publishing technical writing and personal projects

Install dependencies with `python -m pip install -r requirements.txt` and `npm ci`. Run `npm start` to preview the site. Restart after editing content. Run `python -B release.py --sync` when adding or retiring URLs.

Write paired `journal/<slug>.en.md` and `journal/<slug>.vi.md` files. Copy an existing JSON header between lines of three dashes. Match the date, topic, flow and project note in both versions. Use `updated` for revisions. Set both statuses to `published` to include them in the site, sitemap and localized feeds. Draft and archived posts stay off the site. Keep sensitive drafts outside this public repository.

Use level-two headings for the table of contents. Markdown supports fenced code with language identifiers, tables and links. The optional standalone `{{demo}}` marker mounts a local illustration. Register new demos in `journal-demos.js` and the related reading list in `journal_build.py`. Use fictional data. Preserve flow IDs in `fieldnotes.py` for links such as `/engineering#checkout/3/fault`.

Add public releases to the array in `projects.json`. Each entry needs `status` set to `released`, a unique lowercase hyphenated `slug`, a `released` date in YYYY-MM-DD format, and a public HTTPS link for `demo`. Add `source` only for a public repository. Set `stack` to a list of technology names. Provide `title`, `summary`, `contribution` and `evidence` as objects with nonempty `en` and `vi` strings. Describe a reproducible result in the evidence field. Only released entries generate pages. Draft and archived entries stay out of the website, but this repository is public. Keep private drafts outside it.

Run `python -B release.py --sync` after changing routes and commit the updated sitemap. Verify the localized pages in the exported archive before publishing.

## Mobile rendering checks

With Chromium installed for Playwright and the local server running, use `node tests/mobile-fps.mjs`. Pass a site URL as the first argument to check a deployment. The script reports WebGL frame submissions and the 95th percentile interval during idle animation and three vertical swipes. It uses a 390 × 844 viewport and SwiftShader by default. Append `--gpu` to request hardware acceleration. Check the reported renderer, buffer size and antialiasing before comparing results. Compare runs on the same machine under similar load. Verify display smoothness separately on physical phones.
