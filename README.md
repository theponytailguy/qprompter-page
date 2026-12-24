# QPrompter for Chrome · Prompt templates and installation guide

Queue a video script, a study session or a SQL exercise in ChatGPT, Claude or Gemini. This site lets you try three sample workflows, save the prompts as text and load them into the [QPrompter Chrome extension](https://github.com/theponytailguy/qprompter).

**[Try the sample queues](https://qprompter-page.vercel.app/#how-it-works)** · [Customize a prompt](https://qprompter-page.vercel.app/#templates) · [Install for desktop Chrome](https://qprompter-page.vercel.app/#install)

## Take a sample from the website to your chat

1. Choose **Video script**, **Study session** or **SQL practice** and press **Start demo**. The replies are scripted.
2. Select **Save queue as .txt**. Each line is one prompt.
3. [Install the extension](https://github.com/theponytailguy/qprompter#quick-start), open a supported chat and choose **Import .txt** in the side panel. Review the prompts before starting.

For an editable simulation, [try the queue sandbox](https://theponytailguy.github.io/qprompter-site/#demo). For the extension runtime, compatibility notes and tests, visit the [source repository](https://github.com/theponytailguy/qprompter).

[Privacy policy](https://qprompter-page.vercel.app/privacy.html) · [Terms of service](https://qprompter-page.vercel.app/terms.html)

## Run locally

The site uses HTML, CSS, and JavaScript and has no package installation or build step.

```bash
git clone https://github.com/theponytailguy/qprompter-page.git
cd qprompter-page
python3 -m http.server 4173
```

Open [http://localhost:4173](http://localhost:4173).

## Project structure

| Path | Purpose |
|---|---|
| `index.html` | Landing page content, navigation, install guide and FAQ. |
| `style.css`, `app.js` | Page styling, sample queue, prompt editor and controls. |
| `glyphs.js` | Canvas animation with a static fallback and reduced motion support. |
| `privacy.html`, `terms.html`, `legal.css` | Legal-information pages and their styling. |
| `assets/` | Logos, icons, and other images. |
| `404.html` | Custom not-found page. |
| `robots.txt`, `sitemap.xml` | Search-crawler metadata. |
| `.github/workflows/static.yml` | GitHub Pages deployment workflow for `main`. |
| `_redirects`, `.htaccess` | Hosting-specific routing files. |
| `*.ps1`, `format_html.*` | Maintenance utilities; not required to serve the website. |

## Demo and assets

The queue and prompt examples run in the browser. The demo uses scripted replies and shorter timing. Each sample can be saved as a plain text queue for the extension’s **Import .txt** command. The theme preference is stored locally when available. No AI requests or analytics are required.

The examples are drawn from QPrompter 1.5.0. On a new extension release, check the download path, version, size, templates and compatibility notes in this repository against the extension’s README and product audit.

- [JetBrains Mono](https://github.com/google/fonts/tree/main/ofl/jetbrainsmono) is served as Latin WOFF2 subsets. See [SIL Open Font License](assets/fonts/OFL.txt).
- The OpenAI, Claude and Gemini marks are from [Lobe Icons](https://github.com/lobehub/lobe-icons). See [MIT license](assets/lobe-icons-LICENSE.txt). All brand marks belong to their respective owners.

## Deployment notes

The repository homepage points to [qprompter-page.vercel.app](https://qprompter-page.vercel.app). The repository also includes a GitHub Pages workflow that publishes static files from `main`.

The canonical pages, share images, robots file and sitemap use the repository homepage on Vercel. GitHub Pages serves the same site from a project subpath, so keep asset links relative. When changing domains, update these URLs together. The Apache and static-host routing files only apply on hosts that support them.

## Making changes

1. Serve the repository locally.
2. Check navigation, download links, mobile layout, and the privacy and terms pages.
3. Keep extension feature descriptions consistent with the [extension README](https://github.com/theponytailguy/qprompter) and [product audit](https://github.com/theponytailguy/qprompter/blob/main/PRODUCT-AUDIT.md).
4. Submit website changes here and extension changes to the extension repository.

## License

This website repository does not currently include a license file. The extension's MIT license is documented in [its own repository](https://github.com/theponytailguy/qprompter/blob/main/LICENSE).
