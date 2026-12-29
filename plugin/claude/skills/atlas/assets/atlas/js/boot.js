const root = document.getElementById("root");
root.textContent = "Loading…";
addEventListener(
  "error",
  ({ target }) => {
    // Only the page's own libraries: Mermaid comes later, and its diagram shows its failure.
    if (document.readyState !== "loading") return;
    const file = target.src ?? target.href;
    if (!file) return;
    root.textContent = `The atlas needs ${file}, which didn't load.`;
    // Without this app.js still runs, and draws an empty map over the message.
    stop();
  },
  true,
);
