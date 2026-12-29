# ArchiMED corporate website

Fifteen standalone HTML documents and a legacy Resources redirect, shared CSS and browser JavaScript. No dependency installation, build command, server-side code or account is needed. All previews should serve this directory as the domain root.

## Preview

From the repository directory run the following.

```sh
python3 -m http.server 8127 --bind 127.0.0.1
```

Open [the local preview](http://127.0.0.1:8127/). Stop the preview with Ctrl+C. A simple file preview cannot resolve the root-relative asset URLs or load ES modules. Python serves the pages but ignores host-specific redirect and header files. Visit /404.html directly to review the error design.

## Editing

- Find each file in the [page inventory](docs/sitemap.md) and its intended content in [page specifications](docs/page-specifications.md). Edit the final HTML directly. Keep the visible copy and JSON-LD consistent.
- Each document contains its own header, main and footer. Apply shared edits to all documents including the root 404. Keep the current page marker local to the active destination. Look for class mast, id nav and class footlinks. Check the mobile and no-script views.
- For a new page copy a similar directory, change the path, title, description, social fields, canonical, structured data, breadcrumb, H1 and body. Add links from related pages, sitemap/index.html, sitemap.xml and the documentation. Exclude error documents and redirects.
- Update assets/css/site.css for design tokens, layouts, responsive rules and motion. assets/js/site.js handles progressive interactions. The optional 3D module and its format are documented in [3D experience](docs/3d-experience.md). The only external data links needed by the resource library are described in [migration](docs/redirects.md).
- Check [testing](docs/testing.md) after edits. Use [deployment](docs/deployment.md) before moving any files to a host. Never upload the Git working directory wholesale.

## Documentation

[Research](docs/research.md) · [Architecture and assets](docs/architecture.md) · [Content strategy](docs/content-strategy.md) · [Design system](docs/design-system.md) · [SEO](docs/seo-strategy.md) · [GEO](docs/geo-strategy.md) · [Accessibility](docs/accessibility.md) · [Performance](docs/performance.md)

## Progress

- [x] Audit, source verification, navigation, page plans and design system
- [x] Static documents, 3D viewer, software tour and resource library
- [x] Technical SEO, sitemaps, migration rules and responsive enhancements
- [x] Local Chrome, accessibility, HTML, link and performance checks
- [x] Maintenance notes, known limitations and launch checklist
- [ ] Publisher approvals, physical-device checks and host verification before release

The repository uses main and has no remote. When GitHub connection is authorized later, create an empty remote, check git status and git remote -v, then use git remote add origin with the approved URL and git push -u origin main. Repository publication and website hosting are separate decisions.
