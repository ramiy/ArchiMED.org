# Imaging experience

1. Discover the jaw through the responsive opening WebP. It is an illustration, not a clinical output.
2. On scrolling, a horizontal luminous sweep moves up the jaw. The page retains native scrolling. The visitor can open Explore in 3D without waiting for a preloaded scene.
3. Turn the independent anatomical mesh with drag, arrow controls or keyboard arrows. View options cycle through full jaw, teeth only and a half section. A small scroll-driven yaw applies while the viewer is active. Zoom, reset and close are explicit. Escape returns focus.
4. The workflow section progresses from acquisition through linked views and a comparison screen. Selecting a row overrides automatic transitions. The phone and reduced-motion versions retain manual disclosure controls.
5. Manage displays the actual image archive. Watch overview opens the software tour in a native modal with a visual transcript and timed English cues.
6. The next links lead to the two practice areas. Nothing requires completing a sequence.

## Rendering and fallback

The viewer fetches a precompressed indexed mesh and uses native gzip decompression if the response was not already decoded. The orthographic vertex shader rotates the geometry and slightly separates the arches. A directional light and an edge highlight separate enamel and transparent bone. Two indexed draws are sufficient. The viewer caps pixel ratio at 2 and horizontal resolution at 1600. Rendering occurs on changes and stops offscreen or on a hidden tab. Closing releases GPU buffers, the program, observers and listeners.

The image is initially visible for every device. Reduced motion keeps manual viewing available. Missing features leave the illustration in place. A failed context, fetch or incompatible geometry leaves the text and image intact. No diagnostic data is entered, computed or stored. See [model notes](../assets/models/README.md) to replace the geometry and preserve attribution.
