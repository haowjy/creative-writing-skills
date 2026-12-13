/* Optional annotated screenshots and walkthrough steps for editorial explainers.
 * Uncomment the #stepper block in index.html and populate EXPLAINER_SCREENS + EXPLAINER_STEPS below. */

globalThis.EXPLAINER_SCREENS = {
  /* Example (replace image with a real captured PNG in images/):
  "example-screen": {
    image:
      "data:image/svg+xml," +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">' +
          '<rect width="1280" height="720" fill="#fafafa"/>' +
          '<rect x="40" y="36" width="1200" height="56" rx="10" fill="#ffffff" stroke="#e4e4e7"/>' +
          '<rect x="1080" y="48" width="136" height="32" rx="6" fill="#18181b"/>' +
          '<rect x="40" y="116" width="1200" height="564" rx="10" fill="#ffffff" stroke="#e4e4e7"/>' +
          '<rect x="80" y="560" width="1120" height="72" rx="8" fill="#f4f4f5" stroke="#d4d4d8"/>' +
          "</svg>",
      ),
    width: 1280,
    height: 720,
    title: "Screen title",
    regions: [
      {
        id: "region-1",
        label: "Key control",
        x: 1072,
        y: 42,
        w: 152,
        h: 44,
        note: "Explain what this control does.",
        map: "system/api",
        code: "src/server/routes.ts",
      },
      {
        id: "region-2",
        label: "Settled state",
        x: 76,
        y: 556,
        w: 1128,
        h: 80,
        note: "Shows the durable result after the worker finishes.",
        map: "worker-detail/settle",
        code: "src/worker/settle.ts",
      },
    ],
  },
  */
};

globalThis.EXPLAINER_STEPS = [
  /* Example:
  {
    title: "Send the request",
    caption: "Describe what happens on screen and why it matters.",
    shot: "example-screen",
    diagramLink: { target: "system/api", label: "API gateway" },
  },
  {
    title: "Worker settles the result",
    caption: "Each stage commits cleanly before the next starts. Add video: { src, poster, chapters, captions } or media: [...] for clips.",
    shot: "example-screen",
    diagramLink: { target: "worker-detail/settle", label: "Settle & persist" },
  },
  */
];
