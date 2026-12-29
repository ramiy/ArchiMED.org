# Migration

The root _redirects file contains proposed permanent rules for hosts supporting this syntax. Port the following exact paths to the chosen host if needed.

| Legacy URL | Destination |
| --- | --- |
| /index.htm | / |
| /human.htm | /video-tutorials/#dental |
| /vetintra.htm | /video-tutorials/#intraoral |
| /vettotal.htm | /video-tutorials/#total-body |
| /twain.htm | /technology/#dicom |
| /page-manual.php | /manuals/#manuals |
| /page-contact.htm | /contact/ |
| /privacy.htm | /privacy/ |

The legacy /video/ index redirects to /video-tutorials/. Individual /video/ paths retain their directory and filename under /assets/video/. The /open.php and /download.php rules match the original file, lang and nome query parameters and route each manual to /assets/manuals/. Preserve PDF page fragments such as #page=52.

The media rules use Netlify-style query matching and splats. On GitHub Pages, the custom 404 loads assets/js/legacy-media.js for browser navigation to the old media URLs. This fallback requires JavaScript. Direct requests from video players and download clients need server-side redirects on the original host.

Keep exact path capitalization and spaces encoded in video URLs. Verify byte-range playback, PDF MIME types, redirects and fragments in a staging browser. Compare historical search and traffic exports with the inventory before committing to a cutover. The old homepage includes a commented-out medical slide. Confirm any historic medical landing pages independently before assigning redirects.

The old /resources/ directory contains a noindex redirect with links to both pages for visitors without JavaScript. A tutorial fragment selects /video-tutorials/ and other requests open /manuals/. Keep this directory on static hosts for existing bookmarks.
