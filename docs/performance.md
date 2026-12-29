# Performance baseline

Final local HTTP lab run using Lighthouse 13.4.1, headless Chrome and simulated mobile throttling. Scores are out of 100. Measurements are rounded. Each row represents a single final run.

| Page | Performance | Accessibility | Best practices | SEO | FCP | LCP | CLS | TBT | Transfer |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Home | 99 | 100 | 100 | 100 | 1.05 s | 1.95 s | 0 | 0 ms | 191 kB |
| Resources | 100 | 100 | 100 | 100 | 1.20 s | 1.50 s | 0 | 0 ms | 117 kB |
| Dental imaging | 100 | 100 | 100 | 100 | 1.05 s | 1.50 s | 0 | 0 ms | 104 kB |

The Home baseline above predates the automatic 3D viewer. Repeat the measurements before using these scores for the current homepage. It now preloads the local font and viewer module and fetches the 520 KiB compressed jaw on supported devices during page load. The video still loads on request. The viewer renders only when the view changes.

Use a clean Chrome profile and run Lighthouse mobile on each trailing-slash URL with the local server started. Repeat with real host compression and caching. The local server does not apply _headers. Compare at least three runs before attributing small variations to code. Record action latency on the 3D controls separately from page load.

Field targets at the 75th percentile are LCP at most 2.5 s, INP at most 200 ms and CLS at most 0.1. TBT is a lab measure and cannot establish field INP. No real-user field dataset or production measurements are available from this local redesign. Review field metrics after launch if sufficient traffic is available.
