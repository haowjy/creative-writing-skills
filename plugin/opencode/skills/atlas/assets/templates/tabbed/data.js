/* Structured walkthrough steps, annotated screenshot regions, and evidence items.
 * Edit this file directly and reload index.html — no build step required. */

const SAMPLE_SHOT_SVG =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">' +
      '<rect width="1280" height="720" fill="#fafafa"/>' +
      '<rect x="40" y="36" width="1200" height="56" rx="10" fill="#ffffff" stroke="#e4e4e7"/>' +
      '<rect x="64" y="54" width="180" height="20" rx="4" fill="#18181b"/>' +
      '<rect x="1080" y="48" width="136" height="32" rx="6" fill="#18181b"/>' +
      '<rect x="40" y="116" width="280" height="564" rx="10" fill="#ffffff" stroke="#e4e4e7"/>' +
      '<rect x="344" y="116" width="896" height="564" rx="10" fill="#ffffff" stroke="#e4e4e7"/>' +
      '<rect x="384" y="164" width="420" height="24" rx="4" fill="#18181b"/>' +
      '<rect x="384" y="212" width="680" height="14" rx="4" fill="#d4d4d8"/>' +
      '<rect x="384" y="240" width="610" height="14" rx="4" fill="#d4d4d8"/>' +
      '<rect x="384" y="560" width="816" height="72" rx="8" fill="#f4f4f5" stroke="#d4d4d8"/>' +
      "</svg>",
  );

globalThis.EXPLAINER_SCREENS = {
  "sample-screen": {
    image: SAMPLE_SHOT_SVG,
    width: 1280,
    height: 720,
    title: "Primary action and settled notice",
    regions: [
      {
        id: "primary-action",
        label: "Primary action button",
        x: 1072,
        y: 42,
        w: 152,
        h: 44,
        note: "Triggers the command and updates the UI optimistically.",
        code: "src/ui/ActionBar.tsx",
      },
      {
        id: "result-notice",
        label: "Result notice with Undo",
        x: 380,
        y: 556,
        w: 824,
        h: 80,
        note: "Appears when the command settles and holds the Undo action.",
        code: "src/ui/Notice.tsx",
      },
    ],
  },
};

globalThis.EXPLAINER_STEPS = [
  {
    id: "step-1",
    group: "Core flow",
    title: "Trigger the action",
    summary:
      "The user clicks the primary control; the UI responds immediately while the command runs.",
    details: [
      "Replace SAMPLE_SHOT_SVG with a real captured PNG in images/.",
      "Update region coordinates (x, y, w, h) to highlight exact UI controls.",
    ],
    media: [
      { type: "callout", shot: "sample-screen", region: "primary-action", label: "Action button" },
    ],
    diagramLink: { target: "overview/ui", label: "UI surface" },
  },
  {
    id: "step-2",
    group: "Core flow",
    title: "Command settles with Undo",
    summary: "The server commits the change and writes a receipt so Undo reverses it cleanly.",
    details: [
      "Add { type: 'video', label: 'Clip', video: { src: 'videos/...mp4', poster: 'videos/...jpg', chapters: [...], captions: [...] } } for short clips.",
    ],
    media: [
      { type: "callout", shot: "sample-screen", region: "result-notice", label: "Result notice" },
    ],
    diagramLink: { target: "worker-detail/receipt", label: "Write receipt" },
  },
];

globalThis.EXPLAINER_EVIDENCE = [
  {
    id: "ev-sample",
    cat: "flow",
    tag: "Flow",
    shot: "sample-screen",
    thumb: SAMPLE_SHOT_SVG,
    title: "Primary action and settled notice",
    summary: "Annotated screenshot showing the action trigger and its resulting Undo notice.",
  },
];
