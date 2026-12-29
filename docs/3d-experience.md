# Imaging experience

1. The homepage loads the illustrative 3D jaw automatically without moving keyboard focus. The hero reserves space for the viewer while it loads.
2. On scrolling, a horizontal luminous sweep moves up the jaw. The page retains native scrolling.
3. Turn the model by dragging, using the rotation buttons or pressing arrow keys while a control has focus. Cycle through the full jaw, teeth only and a half section. Separate controls zoom and reset the view. Scrolling turns the jaw slightly unless reduced motion is enabled.
4. The workflow section progresses from acquisition through linked views and a comparison screen. Selecting a row overrides automatic transitions. The phone and reduced-motion versions retain manual disclosure controls.
5. Manage displays the actual image archive. Watch overview opens the software tour in a native modal with a visual transcript and timed English cues.
6. The next links lead to the two practice areas. Nothing requires completing a sequence.

## Rendering and fallback

The viewer fetches a precompressed indexed mesh and uses native gzip decompression if the response was not already decoded. The orthographic vertex shader rotates the geometry and slightly separates the arches. A directional light and an edge highlight separate enamel and transparent bone. The full jaw and half section use three indexed draws for teeth, bone and the branching network. The teeth-only view skips the last two draws.

[The implant](../assets/js/jaw-implant.js) reuses the lower second premolar crown and replaces its root with a threaded screw in memory. The amber crown and screw render with the teeth. The half section cuts away that side of the jaw. If the source mesh changes, check the premolar vertex range and implant axis.

[The branch generator](../assets/js/jaw-branches.js) uses landmarks along the arches and tooth roots to draw illustrative nerves, blood vessels and fine connections between neighboring roots. The paths are artistic approximations. They share the jaw’s rotation, scale and section plane. A stencil limits them to visible bone. The shader blends white highlights and soft cyan halos over the bone’s cellular texture. The highlights vary with the viewing angle, branch width and depth. Update the landmarks if the mesh or arch separation changes.

The viewer caps pixel ratio at 2 and horizontal resolution at 1600. Rendering occurs on changes and stops offscreen or on a hidden tab. If the WebGL context is lost, the viewer releases resources and attempts to restart when the context returns.

Without JavaScript, WebGL or a usable mesh, the hero keeps its heading and actions and omits the viewer. The static jaw image is reserved for social link previews. No diagnostic data is entered, computed or stored. See [model notes](../assets/models/README.md) to replace the geometry and preserve attribution.
