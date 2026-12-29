# Static architecture and asset register

Each directory is a complete HTML response with direct links. Native details elements expose menus, questions and workflow panels independently of JavaScript. CSS controls responsive layout. A deferred ES module adds filtering, motion, keyboard behavior and media playback. The homepage preloads the WebGL module and initializes the jaw viewer on page load. No package manifest, CMS, runtime framework, database, tracking script or server process is required on the host.

Keep existing English paths at the root. A future Italian translation can live under /it/ with translated copy, local navigation, lang, localized canonical URLs, reciprocal hreflang links and an updated XML sitemap. Italian manuals alone do not count as translated pages.

## Assets

| Local files | Source and use |
| --- | --- |
| assets/images/mark.svg | Original folded diamond artwork and new wordmark styling for the proposal. Confirm brand use. |
| assets/fonts/manrope.woff2 | [Manrope Latin variable](https://cdn.jsdelivr.net/fontsource/fonts/manrope:vf@latest/latin-wght-normal.woff2), self-hosted snapshot. SIL Open Font License 1.1 in assets/fonts/OFL.txt. |
| volume, hero-*, dental, veterinary WebP images | AI-generated illustrations for this redesign. The homepage uses volume.webp only for social link previews. Each internal page has its own hero illustration. The practice scenes are illustrative. |
| assets/models/jaw.bin.gz | BodyParts3D / Anatomography © DBCLS, adapted by OrganUI. See [model licence, modifications and format](../assets/models/README.md). |
| 3d-dental-imaging-reconstruction.webp and 3d-dental-imaging-volume-tour.mp4 | [Digital Imaging 3D Overview](https://archimed.org/video/Dental/Video/Video_17.mp4), 24-second silent excerpt from second 3. Header cropped to exclude the identity strip. The site adds English cues and a visual transcript. |
| archive.webp, compare.webp and annotations.webp | Cropped frames from [Digital Imaging Overview](https://archimed.org/video/Dental/Video/Video_01.mp4) around seconds 46, 89 and 119. |
| acquisition.webp and full-mouth-series.webp | [Full Mouth Series advanced functions](https://archimed.org/video/Dental/Video/Video_11.mp4) at 13.9 and 26.2 seconds, showing the empty and completed template. |
| panoramic.webp | [Image calibration](https://archimed.org/video/Dental/Video/Video_14.mp4) at 35 seconds. |
| dental-3d.webp, 3d-dental-imaging-mpr.webp and 3d-dental-imaging-capture.webp | [3D Overview](https://archimed.org/video/Dental/Video/Video_17.mp4) at 150 seconds, [3D MPR](https://archimed.org/video/Dental/Video/Video_19.mp4) at 49 seconds and [3D Images captured](https://archimed.org/video/Dental/Video/Video_22.mp4) at 10 seconds. |
| vet-chart.webp and vet-hips.webp | [Vet Intraoral overview](https://archimed.org/video/VetIntra/Video/Overview.mp4) at 41.5 seconds and [Norberg–Olsson measurement](https://archimed.org/video/VetFullBody/Video/10_norberg-olsson%20measure.mp4) at 39 seconds. |
| dicom-print.webp and sensor.webp | [DICOM Print settings](https://archimed.org/video/Dental/Video/Video_06.mp4) at 59 seconds and the sensor configuration panel on page 52 of the December 2023 [English Suite 5 manual](<https://archimed.org/open.php?file=1___ArchiMED%20Suite___ArchiMED%20Suite_v5_ENG_2023-12___English%20Manual%20ArchiMED%20Suite%205___1___United%20Kingdom(Great%20Britain)___ORIGINALNAME.pdf&lang=&nome=ArchiMED%20Suite_v5_ENG_2023-12.pdf#page=52>). |
| SVG controls and scripts | Original markup, CSS, shaders and browser modules. No third-party JavaScript is shipped. |

The tutorial stills exclude the patient header. Some tutorials show earlier releases, including version 4 in the DICOM Print lesson. Use these views to illustrate workflows. Check the current release before using them as setup instructions.

The publisher must approve corporate excerpts, clinical imagery and rights before public distribution. Source walkthroughs are public reference material. The site does not redistribute the complete original videos. Keep licence files and public credits with assets. Check any replacement media for identity fields, permissions and unnecessary metadata. Replace both responsive image sizes, retain aspect ratios, update alt text and social previews, and recheck transfer size.
