# Accessibility

The design target is WCAG 2.2 AA. The checks below do not establish formal conformance.

- Use the English document language, skip link, focusable main, named landmarks, one H1 and nested section headings. Links navigate, buttons change state and native disclosures expose open or closed state.
- Mobile menu state uses aria-expanded. Escape closes a disclosure before closing the mobile menu. When scripts are unavailable the full nav remains in the document. Header actions retain their text on compact screens.
- The on-site video has no audio, an English WebVTT track and an HTML description. The native dialog returns focus on dismissal and pauses the video. Without scripting the watch link points to the MP4 and a disclosure exposes its written description.
- The static jaw illustration has an alternative description. Opting into the model exposes labelled rotation, zoom, layer, reset and close controls. Use arrow keys to rotate while a control is focused. The layer name is announced as status text. No task requires drag, WebGL, timed interaction or following the animation.
- Reduced motion disables the sweep, automatic camera motion, automatic step changes, smooth scrolling and decorative transitions. No video or motion loop autoplays on page load.
- The tutorial filter announces counts, retains group headings and provides a no-match message. All entries are ordinary links. Legacy MP4 and PDF content is outside the local interface and may lack equivalent text or tagging.
- CSS container queries respond to available width at enlarged scales. Adjusted the heading reveal opacity after a transient contrast issue. Keep the yellow focus indicator on navy and dark blue focus on light surfaces.

## Verification and follow-up

See [tested environments](testing.md). Chrome accessibility tree inspection identified the skip link, banner, main and footer. Automated checks cannot evaluate spoken clarity, reading effort, meaningful annotation or all forced-color combinations. Before launch, use VoiceOver and NVDA to test landmarks, disclosure announcements, filter feedback, modal focus and model controls. Inspect native browser zoom, large default type, operating-system contrast modes and touch targets on actual devices. Audit the external manuals and 48 lessons for captions, transcripts and PDF tags. Offer publisher-approved alternatives for missing equivalents. Use /accessibility/ for reports.
