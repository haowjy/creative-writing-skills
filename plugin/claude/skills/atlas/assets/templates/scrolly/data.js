/* Annotated screenshot definitions for the Split-Stage Scrollytelling Walkthrough.
 * Edit regions, coordinates, or captions directly and reload — no build step. */

const SAMPLE_SHOT_SVG =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">' +
      '<rect width="1280" height="720" fill="#fafafa"/>' +
      '<rect x="40" y="36" width="1200" height="56" rx="10" fill="#ffffff" stroke="#e4e4e7"/>' +
      '<rect x="64" y="54" width="180" height="20" rx="4" fill="#18181b"/>' +
      '<rect x="40" y="116" width="1200" height="564" rx="10" fill="#ffffff" stroke="#e4e4e7"/>' +
      '<rect x="80" y="164" width="420" height="24" rx="4" fill="#18181b"/>' +
      '<rect x="80" y="212" width="680" height="14" rx="4" fill="#d4d4d8"/>' +
      '<rect x="80" y="560" width="1120" height="72" rx="8" fill="#f4f4f5" stroke="#d4d4d8"/>' +
      "</svg>",
  );

globalThis.EXPLAINER_SCREENS = {
  "sample-screen": {
    image: SAMPLE_SHOT_SVG,
    width: 1280,
    height: 720,
    title: "Settled state with Undo notice",
    regions: [
      {
        id: "result-notice",
        label: "Result notice with Undo",
        x: 76,
        y: 556,
        w: 1128,
        h: 80,
        note: "Appears when the job settles and links directly to the Undo receipt.",
        map: "system/store",
        code: "src/ui/Notice.tsx",
      },
    ],
  },
};
