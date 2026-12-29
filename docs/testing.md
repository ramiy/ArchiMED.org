# Local acceptance checks

## Results before the automatic homepage viewer

- Chrome 159.0.8154.113 loaded the 13 public pages and 404 document over loopback HTTP. Checked for horizontal overflow at widths 320, 390, 768, 901, 1024 and 1920. Reviewed screenshots including 1440 × 900 and 390 × 844. Corrected a Contact page selector conflict. Repeated checks reported no overflow.
- At 200% CSS zoom the header initially overflowed. Switched layout breakpoints to container queries. Home, Resources, Technology and Contact then fit the 1280px test window. A 320px reflow check complements this synthetic zoom check.
- Chrome with touch emulation opened the mobile menu and disclosure. Keyboard checks covered the skip link, menu traversal, Escape, FAQ expansion and focus return. The original viewer checks covered opening and closing, pointer and keyboard rotation, layers, zoom and reset. The 24-second video played, exposed one track and paused on dismissal. Visually reviewed the dialog, step switching, mobile viewer, library and no-script screenshots.
- Tutorial filtering returned four FMX, three DICOM, 25 veterinary and seven CBCT lessons. A nonsense string returned zero. The two FMX customization entries are distinct parts.
- With reduced motion the scroll test left the first workflow step selected and reported no active animations. JavaScript disabled left navigation and the hero visible. Simulated WebGL failure retained the illustration and announced the fallback. A throttled asset check with the proposed CSP confirmed that the model and video did not load before interaction and the viewer remained usable. No unhandled browser errors observed in these paths.
- The HTML validator html-validate 11.30.0 passed all fourteen files. Chrome axe checks across all fourteen documents using WCAG A/AA tags through 2.2 and best-practice rules reported zero violations on the tested initial states. Chrome accessibility tree inspected separately.
- All pages have one H1 and distinct titles and descriptions. Parsed every JSON-LD graph locally, checked type and property names against the current Schema.org vocabulary and verified page URLs and breadcrumb destinations. Verified the XML sitemap has 13 public URLs and excludes the custom error page. No missing local link targets, fragment IDs or referenced image/script sources were reported. All eight migration targets resolved in source.
- HTTP HEAD requests to all 10 catalogued PDFs and 48 MP4 lessons returned 200 with the expected content type. Inspected the English manual and both official dental overview videos. Headers do not guarantee every legacy video plays or that every PDF is accessible.

Tests used temporary QA tools outside the repository. No test runner is required to serve or edit the site.

## Repeat after changes

1. Start the README preview. Visit each link in /sitemap/ and open /404.html separately. Check header and footer at phone, tablet and desktop sizes. Check for network and console errors.
2. Run the keyboard, touch, reduced-motion and WebGL failure checks above. Verify title, language, contrast, H1 and focus visibility with browser accessibility tools. In Video tutorials search and clear a filter, then follow each group jump.
3. Verify the jaw appears without a click or focus change and that neither volume WebP loads. Test dragging, keyboard rotation, layers, zoom and reset. Confirm the heading and actions remain usable without JavaScript or WebGL. Inspect the hero and software tour on a throttled connection. Compare Lighthouse against [the baseline](performance.md). Validate XML, HTML, structured data and links after editing.
4. On staging confirm content types, caching policy, redirects, canonical host, real 404 response and media range support. Test duplicate address handling and confirm each direct file link.

## Coverage boundaries

Safari WebDriver was unavailable because Remote Automation was disabled. No Safari settings were changed. Desktop WebKit checks are recorded separately below. Firefox, Edge, physical iOS Safari and Android Chrome, actual assistive-technology speech and live-host behavior still need release testing. No inquiries were sent and no production system was modified.

## WebKit

A nonpersistent macOS WKWebView loaded all fourteen pages at 1300px and 390px after the container query update. The expected H1 appeared, the module initialized and document scroll width matched viewport width on all 28 loads. This is an engine-level smoke check. Native Safari controls, real iOS gestures and device GPU performance remain unverified.
