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

Before changing DNS, retain a separate origin or explicit routes for /video/, /open.php and /download.php on both historical hostnames. The site serves the ten manuals from assets/manuals/ and 48 tutorials from assets/video/. Keep the historical video routes available for existing bookmarks. Existing bookmarks to the legacy PDF reader still require the full query string. Do not send these requests through a blanket redirect to static pages.

Keep exact path capitalization and spaces encoded in video URLs. Verify byte-range playback, PDF MIME types, redirects and fragments in a staging browser. Compare historical search and traffic exports with the inventory before committing to a cutover. The old homepage includes a commented-out medical slide. Confirm any historic medical landing pages independently before assigning redirects.

The old /resources/ directory contains a noindex redirect with links to both pages for visitors without JavaScript. A tutorial fragment selects /video-tutorials/ and other requests open /manuals/. Keep this directory on static hosts for existing bookmarks.
