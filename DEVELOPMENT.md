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

The intended URL is https://nvs99bn.github.io/nvs99bn/. Update canonical and social metadata, structured data, sitemap, CV, README, release script and llms.txt together if it changes.

The repository currently serves the root of main. Before merging a public release, switch the Pages source to GitHub Actions to avoid publishing the entire source tree. After the workflow is on main, run Quality checks manually from main with **publish** selected. The default run produces the static archive without deploying it. To roll back, restore the last approved revision on main and run the same checks and publish action.

After deployment verify the home page, the CV and the ticket workflow, then open a mobile project directly and verify the example dialog. Verify the old game URL is absent. The profile README is a separate GitHub surface and uses assets/dawn from the repository.

## Ask and contact

Run `python preview.py` and open [Ask VSean on your machine](http://127.0.0.1:8891/#ask). The preview listens on loopback only. The separate local save action saves a UTF-8 text file in `../OneX-profile-private/Ask-Inbox/`. Set `--inbox` to use another directory outside the site. Run `python -B -m unittest discover -s tests` to check delivery with temporary data.

Ask searches the bundled project notes in the browser. The optional on-device language model can rephrase a match. A static deployment or a file preview offers copy and LinkedIn instead of a server inbox. No message is automatically sent to LinkedIn.

The Email Sơn dialog opens a draft in Gmail or the visitor’s default mail app only when they select that option. The visitor sends the email. The local preview also provides a separate save action that never forwards mail.
