/* Catch-up glue: a living page the agent rewrites as work moves, and the reader answers on.
 * Shared runtimes loaded before this file:
 *   assets/atlas-map.js       (AtlasMap)  — parseMapScripts, mountMaps
 *   assets/explainer-base.js  (AtlasBase) — initTheme, readSaved, saveSetting, watchWideMaps, mountMapFrames,
 *                                           copyText
 *   assets/explainer-docs.js  (AtlasDocs) — parseMarkdown, enhanceProse, createToc */
(() => {
  const { initTheme, readSaved, saveSetting, watchWideMaps, mountMapFrames, copyText } =
    globalThis.AtlasBase;
  const { parseMarkdown, enhanceProse, createToc } = globalThis.AtlasDocs;

  const docContent = document.getElementById("docContent");
  const topbarTitle = document.getElementById("topbarTitle");
  // The history page has no items, so no open count.
  const openCount = document.getElementById("openCount");
  const updatedStamp = document.getElementById("updatedStamp");

  // file:// pages share one storage origin, so every key carries the page's path.
  const pageKey = location.pathname;
  const ANSWERS_FILE = "answers.json";

  const theme = initTheme(document.getElementById("themeBtn"), "atlas-catch-up-theme");
  watchWideMaps(docContent);

  // A date-only stamp would parse as UTC midnight; read every stamp as local time.
  function parseStamp(value) {
    if (!value) return null;
    const time = new Date(value.includes("T") ? value : `${value}T00:00`).getTime();
    return Number.isNaN(time) ? null : time;
  }

  const format = new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
  const formatTime = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });

  function readJson(key) {
    try {
      return JSON.parse(readSaved(key)) ?? null;
    } catch {
      return null; // a value this page didn't write: start over
    }
  }

  // ---- Render the Markdown ----

  const source = document.getElementById("doc-source");
  docContent.innerHTML = parseMarkdown(source.textContent.trim());
  const h1Text = docContent.querySelector("h1")?.textContent?.trim();
  if (h1Text) {
    document.title = h1Text;
    topbarTitle.textContent = h1Text;
  }

  // ---- Folds that follow a paragraph open from the end of it ----

  // A fold after a paragraph (an item's recommendation) gets its toggle at the end of that
  // paragraph rather than a row of its own: the depth opens right under the line it explains,
  // above the answer buttons, and the toggle stays where it was. The <details> keeps its place
  // in the page, so find-in-page still opens it.
  let foldCount = 0;
  const folds = [];
  const foldKeys = new Set();
  for (const fold of docContent.querySelectorAll("details.fold")) {
    const itemId = fold.closest(".item")?.dataset.id;
    const summary = fold.querySelector(":scope > summary");
    const summaryText = summary?.textContent?.trim();
    const base =
      fold.id || (itemId ? `item:${itemId}` : summaryText ? `fold:${summaryText}` : null);
    if (base) {
      let key = base;
      let n = 2;
      while (foldKeys.has(key)) key = `${base}:${n++}`;
      foldKeys.add(key);
      folds.push({ fold, key });
    }
    const lead = fold.previousElementSibling;
    if (lead?.tagName !== "P" || !summary) continue;
    fold.id ||= `fold-${++foldCount}`;
    fold.classList.add("is-inline");
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "fold-toggle";
    toggle.textContent = summaryText;
    toggle.setAttribute("aria-controls", fold.id);
    const sync = () => toggle.setAttribute("aria-expanded", String(fold.open));
    sync();
    toggle.addEventListener("click", () => {
      fold.open = !fold.open;
    });
    fold.addEventListener("toggle", sync);
    lead.append(" ", toggle);
  }

  const pageUpdated = parseStamp(document.body.dataset.updated) ?? Date.now();
  updatedStamp.textContent = `Updated ${format.format(pageUpdated)}`;

  // ---- What's new since the reader last looked ----

  // "Last looked" is the stamp of the version the reader saw before this one, kept per file
  // in this browser, so reloading the same version keeps its marks.
  const seenKey = `atlas-catch-up-seen:${pageKey}`;
  const pageStamp = document.body.dataset.updated ?? "";
  const seen = readJson(seenKey);
  const baseline = seen?.seen === pageStamp ? seen.baseline : seen?.seen;
  saveSetting(seenKey, JSON.stringify({ seen: pageStamp, baseline: baseline ?? null }));
  const lastSeen = parseStamp(baseline);
  const isNew = (el) => {
    if (el.dataset.done !== undefined) return false;
    const updated = parseStamp(el.dataset.updated);
    return lastSeen !== null && updated !== null && updated > lastSeen;
  };
  for (const el of docContent.querySelectorAll("[data-updated]")) {
    el.classList.toggle("is-new", isNew(el));
  }

  // ---- Items ----

  const items = [...docContent.querySelectorAll(".item")].map((el) => ({
    el,
    id: el.dataset.id || null,
    title: el.querySelector("h3, h4")?.textContent?.trim() || el.dataset.id || "",
    group: el.dataset.group || null,
    done: el.dataset.done !== undefined,
    options: (el.dataset.options ?? "")
      .split("|")
      .map((option) => option.trim())
      .filter(Boolean),
  }));

  for (const item of items) {
    item.el.classList.toggle("is-done", item.done);
    const meta = document.createElement("div");
    meta.className = "item-meta";
    if (isNew(item.el)) {
      const badge = document.createElement("span");
      badge.className = "new-badge";
      badge.textContent = "New since you last looked";
      meta.append(badge);
    }
    const stamp = document.createElement("span");
    const done = parseStamp(item.el.dataset.done);
    const updated = parseStamp(item.el.dataset.updated);
    if (done !== null) stamp.textContent = `Resolved ${format.format(done)}`;
    else if (updated !== null) stamp.textContent = `Updated ${format.format(updated)}`;
    meta.append(stamp);
    if (item.group) {
      const group = document.createElement("span");
      group.className = "item-group";
      group.textContent = item.group;
      meta.append(group);
    }
    item.el.prepend(meta);
    // A hidden="until-found" box keeps its border and padding, so the group filter hides a bare
    // wrapper around the card instead of the card itself.
    const slot = document.createElement("div");
    slot.className = "item-slot";
    item.el.replaceWith(slot);
    slot.append(item.el);
    item.slot = slot;
  }

  // ---- Answers: kept in this browser, saved where the page runs ----

  // As a local file, answers save to answers.json beside index.html. Published as a claude.ai
  // artifact, the page gets `claude.use`, and answers save to the artifact's db instead, one doc
  // per question at answers/<data-id> with the same fields as an answers.json entry. Never save
  // under data/users/: it is private even from the artifact's owner, whose tools read the answers.
  const ANSWERS_DB = "answers";
  const onHost = typeof globalThis.claude?.use === "function";
  // backend: "file" (answers.json), "connecting" (waiting on the host's db), "db", or "none"
  // (on the host without a db: the page wasn't given one, or the reader is signed out).
  let backend = onHost ? "connecting" : "file";
  let db = null;
  let hostNote = "";

  const answersKey = `atlas-catch-up-answers:${pageKey}`;
  const stored = readJson(answersKey);
  // answers: id -> { question, option, note, at }; saved: id -> the `at` last written out.
  // Withdrawing an answer keeps its entry with no option and an empty note, so the newer
  // withdrawal wins over the saved answer instead of the saved answer coming back.
  const state = {
    answers: stored?.answers && typeof stored.answers === "object" ? stored.answers : {},
    saved: stored?.saved && typeof stored.saved === "object" ? stored.saved : {},
  };
  const keepState = () => saveSetting(answersKey, JSON.stringify(state));
  const hasAnswer = (answer) => Boolean(answer?.option || answer?.note?.trim());
  // Picking an option or typing a note is a draft. A question counts as answered only once an
  // answer was saved (or the agent resolved it), so a draft never counts as answered.
  const isAnswered = (item) =>
    item.done || (item.id !== null && item.id in state.saved && hasAnswer(state.answers[item.id]));

  // The newer answer for each question wins, so a save never drops one written from another
  // browser or an earlier visit.
  function mergeAnswers(theirs, ours) {
    const merged = { ...theirs };
    for (const [id, answer] of Object.entries(ours)) {
      const other = merged[id];
      if (!other || !(parseStamp(other.at) > parseStamp(answer.at))) merged[id] = answer;
    }
    return merged;
  }

  // Take in answers saved elsewhere (answers.json or the db): they count as saved, and a newer
  // draft in this browser still shows as not saved.
  function takeSaved(saved) {
    const valid = Object.entries(saved).filter(
      ([, answer]) => answer && typeof answer === "object" && typeof answer.at === "string",
    );
    state.answers = mergeAnswers(Object.fromEntries(valid), state.answers);
    for (const [id, answer] of valid) state.saved[id] = answer.at;
    keepState();
    for (const item of items) {
      const note = item.el.querySelector(".answer-note");
      if (note && document.activeElement !== note) note.value = state.answers[item.id]?.note ?? "";
    }
  }

  // ---- The host's db ----

  // claude.use can take a minute to resolve, so the page renders at once and the answers load
  // after. Nothing is written until they have: an edit made before then saves once they're in,
  // merged with what the db holds.
  let resolveLoaded;
  const loaded = new Promise((resolve) => {
    resolveLoaded = resolve;
  });

  async function connectDb() {
    const slow = setTimeout(() => {
      hostNote = "Your saved answers haven't loaded yet. Answers you give now save once they have.";
      refresh();
    }, 10000);
    try {
      db = await globalThis.claude.use("db");
      if (!db) {
        backend = "none";
        hostNote =
          "Answers can't be saved on this page: it has no database here. Sign in to claude.ai, or ask the agent to declare one.";
        return;
      }
      const ids = items.filter((item) => item.id && !item.done).map((item) => item.id);
      const snaps = await Promise.all(ids.map((id) => db.doc(`${ANSWERS_DB}/${id}`).get()));
      const saved = {};
      snaps.forEach((snap, index) => {
        if (snap.exists) saved[ids[index]] = { ...snap.data() };
      });
      backend = "db";
      hostNote = "";
      takeSaved(saved);
    } catch (error) {
      backend = "none";
      hostNote = `Your saved answers didn't load (${error?.message || error}). Reload the page to answer.`;
    } finally {
      clearTimeout(slow);
      resolveLoaded();
      refresh();
    }
  }

  // set replaces the whole doc, so each write carries the full answer. saveAll runs one at a
  // time, so each doc has one write in flight at most.
  async function writeDb() {
    const pending = Object.entries(state.answers).filter(([id, a]) => state.saved[id] !== a.at);
    await Promise.all(
      pending.map(async ([id, answer]) => {
        await db.doc(`${ANSWERS_DB}/${id}`).set(answer);
        state.saved[id] = answer.at;
      }),
    );
  }

  // ---- answers.json beside index.html ----

  const canPickFolder = !onHost && typeof globalThis.showDirectoryPicker === "function";

  // The folder handle lives in IndexedDB (localStorage can't hold it), so a later visit needs
  // one permission click instead of picking the folder again.
  function folderStore(mode, run) {
    return new Promise((resolve, reject) => {
      const open = indexedDB.open("atlas-catch-up", 1);
      open.onupgradeneeded = () => open.result.createObjectStore("folders");
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const tx = open.result.transaction("folders", mode);
        const request = run(tx.objectStore("folders"));
        tx.oncomplete = () => resolve(request.result);
        tx.onerror = () => reject(tx.error);
      };
    });
  }

  async function savedFolder(ask) {
    let folder = null;
    try {
      folder = await folderStore("readonly", (store) => store.get(pageKey));
    } catch {
      return null;
    }
    if (!folder) return null;
    const mode = { mode: "readwrite" };
    let permission = await folder.queryPermission(mode);
    if (permission === "prompt" && ask) permission = await folder.requestPermission(mode);
    return permission === "granted" ? folder : null;
  }

  async function pickFolder() {
    const folder = await globalThis.showDirectoryPicker({ id: "catch-up", mode: "readwrite" });
    try {
      await folder.getFileHandle("index.html");
    } catch {
      throw new Error("That folder has no index.html. Pick the folder this page is in.");
    }
    await folderStore("readwrite", (store) => store.put(folder, pageKey)).catch(() => {});
    return folder;
  }

  async function readAnswersFile(folder) {
    let file = null;
    try {
      file = await (await folder.getFileHandle(ANSWERS_FILE)).getFile();
    } catch {
      return {};
    }
    const text = (await file.text()).trim();
    if (!text) return {};
    try {
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
    } catch {
      // fall through
    }
    throw new Error(`${ANSWERS_FILE} isn't a JSON object, so saving would lose what it holds.`);
  }

  // The whole file is written each time. createWritable() writes to a temporary copy that
  // close() swaps in, so a browser closed mid-save leaves the previous answers.json whole.
  async function writeAnswersFile(folder) {
    const merged = mergeAnswers(await readAnswersFile(folder), state.answers);
    const handle = await folder.getFileHandle(ANSWERS_FILE, { create: true });
    const writable = await handle.createWritable();
    await writable.write(`${JSON.stringify(merged, null, 2)}\n`);
    await writable.close();
    takeSaved(merged);
  }

  function downloadAnswers() {
    const blob = new Blob([`${JSON.stringify(state.answers, null, 2)}\n`], {
      type: "application/json",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = ANSWERS_FILE;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    for (const [id, answer] of Object.entries(state.answers)) state.saved[id] = answer.at;
  }

  // ---- Saving ----

  let saveError = "";
  let saving = false;
  let saveAgain = false;

  async function saveAll({ ask }) {
    // A change made while a save runs saves right after it, rather than waiting for the next.
    if (saving) {
      saveAgain = true;
      return;
    }
    saving = true;
    saveError = "";
    refresh();
    try {
      if (backend === "connecting") await loaded;
      if (backend === "db") await writeDb();
      else if (backend === "file" && !canPickFolder) {
        if (ask) downloadAnswers();
      } else if (backend === "file") {
        const folder = (await savedFolder(ask)) ?? (ask ? await pickFolder() : null);
        if (folder) await writeAnswersFile(folder);
      }
    } catch (error) {
      // A closed folder picker is a choice, not a failure.
      if (error?.name !== "AbortError") saveError = error?.message || String(error);
    } finally {
      saving = false;
      keepState();
      refresh();
      if (saveAgain) {
        saveAgain = false;
        saveAll({ ask: false });
      }
    }
  }

  // ---- Answer controls ----

  const controls = new Map();

  function buildAnswer(item) {
    const box = document.createElement("div");
    box.className = "answer";

    const options = document.createElement("div");
    options.className = "answer-options";
    options.setAttribute("role", "group");
    options.setAttribute("aria-label", `Answer: ${item.title}`);
    const choices = item.options.length ? item.options : ["Done"];
    const buttons = choices.map((choice) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "answer-option";
      button.textContent = choice;
      button.addEventListener("click", () => {
        const current = state.answers[item.id]?.option;
        record(item, { option: current === choice ? null : choice });
        saveSoon(0);
      });
      return button;
    });
    options.append(...buttons);

    const note = document.createElement("textarea");
    note.id = `answer-note-${item.id}`;
    note.className = "answer-note";
    note.rows = 1;
    note.placeholder = "Add a note (optional)";
    note.setAttribute("aria-label", `Note: ${item.title}`);
    note.value = state.answers[item.id]?.note ?? "";
    note.addEventListener("input", () => {
      record(item, { note: note.value });
      saveSoon(1200);
    });

    const save = document.createElement("button");
    save.type = "button";
    save.className = "answer-save";
    save.textContent = "Save";
    save.addEventListener("click", () => saveAll({ ask: true }));
    const noteRow = document.createElement("div");
    noteRow.className = "answer-note-row";
    noteRow.append(note, save);

    // Where the answer went sits on the item's meta line, so the card needs no extra row.
    const text = document.createElement("span");
    text.className = "answer-state";
    item.el.querySelector(".item-meta").append(text);

    box.append(options, noteRow);
    item.el.append(box);
    controls.set(item.id, { buttons, choices, note, text, save });
  }

  function record(item, change) {
    const previous = state.answers[item.id] ?? { question: item.title, option: null, note: "" };
    const next = { ...previous, ...change, question: item.title, at: new Date().toISOString() };
    // An answer cleared before it was ever saved is just gone; one already saved is kept,
    // empty, so the withdrawal reaches where the answer went.
    if (!hasAnswer(next) && !(item.id in state.saved)) delete state.answers[item.id];
    else state.answers[item.id] = next;
    keepState();
    refresh();
  }

  // Each answer saves on its own to the db, and to answers.json once the reader has granted the
  // folder; before that it waits for the Save button, which is the click the permission prompt
  // needs. A download only happens from the button.
  let saveTimer = null;
  function saveSoon(delay) {
    clearTimeout(saveTimer);
    if (backend === "none" || (backend === "file" && !canPickFolder)) return;
    saveTimer = setTimeout(() => saveAll({ ask: false }), delay);
  }

  function statusText(item) {
    const answer = state.answers[item.id];
    if (!answer) return "";
    if (state.saved[item.id] !== answer.at) return saveError || "Not saved yet";
    if (!hasAnswer(answer)) return "";
    const when = formatTime.format(parseStamp(answer.at));
    if (backend === "file" && !canPickFolder)
      return `Downloaded ${when}: move ${ANSWERS_FILE} next to index.html`;
    return `Your answer saved ${when}`;
  }

  const saveTitle = {
    file: canPickFolder ? `Save to ${ANSWERS_FILE} beside this page` : `Download ${ANSWERS_FILE}`,
    connecting: "Save once your saved answers load",
    db: "Save to this page",
    none: "",
  };

  function refreshAnswers() {
    if (hostLine) {
      hostLine.textContent = hostNote;
      hostLine.hidden = !hostNote;
    }
    for (const item of items) {
      const control = controls.get(item.id);
      if (!control) continue;
      const answer = state.answers[item.id];
      control.choices.forEach((choice, index) => {
        control.buttons[index].setAttribute("aria-pressed", String(answer?.option === choice));
      });
      item.el.classList.toggle("is-answered", isAnswered(item));
      control.text.textContent = statusText(item);
      const pending = Boolean(answer) && state.saved[item.id] !== answer.at;
      control.text.classList.toggle("is-error", pending && Boolean(saveError));
      // The button keeps its place when idle, so the note never changes width.
      control.save.classList.toggle("is-idle", !pending || backend === "none");
      control.save.disabled = saving || backend === "none";
      control.save.title = saveTitle[backend];
    }
  }

  // ---- Answered section and optional group filter ----

  // Items resolved or already saved as answered at load time live in one collapsed <details>
  // after the open items. Answering or withdrawing mid-visit never moves a card under the
  // reader's finger: it moves on the next load.
  for (const item of items) item.collapsed = isAnswered(item);

  const filterKey = `atlas-catch-up-filter:${pageKey}`;
  // Show the group filter only when several groups each have open items.
  const openGroups = new Set(
    items.filter((item) => !item.collapsed && item.group).map((item) => item.group),
  );
  const groups =
    openGroups.size > 1 ? [...new Set(items.map((item) => item.group).filter(Boolean))] : [];
  const savedFilter = readJson(filterKey);
  let selectedGroup = groups.includes(savedFilter?.group) ? savedFilter.group : null;
  let groupSelect = null;
  let emptyLine = null;
  let hostLine = null;
  let itemsAnchor = null;
  let answeredSection = null;
  let answeredSummary = null;

  const matchesGroup = (item) => selectedGroup === null || item.group === selectedGroup;

  // Filtered-out items stay in the page as hidden="until-found", so find-in-page still reaches
  // them; finding one clears the group filter and opens the answered section if needed.
  function applyFilter() {
    let openShown = 0;
    let answeredShown = 0;
    for (const item of items) {
      if (matchesGroup(item)) {
        item.slot.removeAttribute("hidden");
        if (item.collapsed) answeredShown++;
        else openShown++;
      } else item.slot.setAttribute("hidden", "until-found");
    }
    if (emptyLine) {
      emptyLine.hidden = openShown > 0;
      emptyLine.textContent = "Nothing waits on you.";
    }
    if (answeredSection) {
      answeredSection.hidden = answeredShown === 0;
      answeredSummary.textContent = `Answered (${answeredShown})`;
    }
  }

  function setGroup(group, { remember = true } = {}) {
    selectedGroup = groups.includes(group) ? group : null;
    if (remember) saveSetting(filterKey, JSON.stringify({ group: selectedGroup }));
    applyFilter();
    refresh();
  }

  function buildItemChrome() {
    if (!items.length) return;
    emptyLine = document.createElement("p");
    emptyLine.className = "items-empty";
    // Says why answers can't save or haven't loaded; only the published page sets it.
    hostLine = document.createElement("p");
    hostLine.className = "items-empty is-error";
    hostLine.setAttribute("role", "status");
    hostLine.hidden = true;

    const first = items[0].slot;
    const heading = first.previousElementSibling;
    first.before(hostLine, emptyLine);

    if (groups.length > 1) {
      groupSelect = document.createElement("select");
      groupSelect.className = "filter-select";
      groupSelect.setAttribute("aria-label", "Group");
      for (const group of [null, ...groups]) {
        const option = document.createElement("option");
        option.value = group ?? "";
        groupSelect.append(option);
      }
      groupSelect.addEventListener("change", () => setGroup(groupSelect.value || null));
      if (heading?.matches("h2, h3")) {
        const head = document.createElement("div");
        head.className = "items-head";
        heading.replaceWith(head);
        head.append(heading, groupSelect);
        itemsAnchor = head;
      } else {
        hostLine.before(groupSelect);
        itemsAnchor = groupSelect;
      }
    } else {
      itemsAnchor = heading?.matches("h2, h3") ? heading : hostLine;
    }

    const collapsedItems = items.filter((item) => item.collapsed);
    if (collapsedItems.length) {
      answeredSection = document.createElement("details");
      answeredSection.className = "fold answered-items";
      answeredSummary = document.createElement("summary");
      answeredSection.append(answeredSummary);
      if (!foldKeys.has("answered")) {
        foldKeys.add("answered");
        folds.push({ fold: answeredSection, key: "answered" });
      }
      const lastOpen = items.findLast((item) => !item.collapsed);
      (lastOpen ? lastOpen.slot : emptyLine).after(answeredSection);
      for (const item of collapsedItems) answeredSection.append(item.slot);
    }

    for (const item of items) {
      item.slot.addEventListener("beforematch", () => {
        if (selectedGroup !== null) setGroup(null, { remember: false });
        if (answeredSection && item.collapsed) answeredSection.open = true;
      });
    }
  }

  function refreshFilter() {
    if (!groupSelect) return;
    for (const option of groupSelect.options) {
      const group = option.value || null;
      const n = items.filter(
        (item) => (group === null || item.group === group) && !isAnswered(item),
      );
      option.textContent = `${group ?? "All groups"} (${n.length})`;
    }
    groupSelect.value = selectedGroup ?? "";
  }

  // ---- Top bar: how many wait on the reader ----

  function refreshTopbar() {
    if (!openCount) return;
    const open = items.filter((item) => !isAnswered(item));
    // The count stays in the bar at zero, so answering the last question moves nothing beside it.
    openCount.classList.toggle("is-clear", open.length === 0);
    openCount.textContent = open.length
      ? `${open.length} waiting on you`
      : "Nothing waiting on you";
  }

  openCount?.addEventListener("click", (event) => {
    const first = items.find((item) => !isAnswered(item));
    event.preventDefault();
    if (!first) {
      itemsAnchor?.scrollIntoView({ block: "start" });
      return;
    }
    if (!matchesGroup(first)) setGroup(null);
    if (answeredSection && first.collapsed) answeredSection.open = true;
    first.el.scrollIntoView({ block: "start" });
    first.el.querySelector(".answer-option, .answer-note")?.focus({ preventScroll: true });
  });

  function refresh() {
    refreshAnswers();
    refreshFilter();
    refreshTopbar();
  }

  // ---- Inline code copies on click ----

  // Paths, ids and branch names are inline code; a click (or Enter) copies one whole, which
  // selecting by hand gets wrong at the slashes.
  function copyInlineCode(root) {
    for (const code of root.querySelectorAll(":not(pre) > code")) {
      if (code.closest(".map-frame")) continue;
      const text = code.textContent;
      code.classList.add("copyable");
      code.tabIndex = 0;
      code.setAttribute("role", "button");
      code.setAttribute("aria-label", `Copy ${text}`);
      code.title = "Copy";
      let resetTimer = null;
      const copy = async () => {
        await copyText(text);
        code.classList.add("is-copied");
        code.title = "Copied";
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          code.classList.remove("is-copied");
          code.title = "Copy";
        }, 1600);
      };
      code.addEventListener("click", copy);
      code.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        copy();
      });
    }
  }

  // ---- Hot reload (claude.ai artifact republish) ----

  // Published on claude.ai, a republish moves open viewers to the new version without keeping
  // form values or script state. Snapshot unsaved drafts, the active filter, open folds, and
  // theme so an in-progress note survives; ignore anything whose item or fold is gone.
  const hot = globalThis.claude?.hot;
  let booted = false;

  function takeSnapshot() {
    if (!booted) return hot?.data ?? {};
    const drafts = {};
    for (const [id, answer] of Object.entries(state.answers)) {
      if (state.saved[id] !== answer.at) {
        drafts[id] = { option: answer.option ?? null, note: answer.note ?? "", at: answer.at };
      }
    }
    return {
      drafts,
      group: selectedGroup,
      folds: folds.filter(({ fold }) => fold.open).map(({ key }) => key),
      theme: theme.isDark() ? "dark" : "light",
    };
  }

  function restoreSnapshot(raw) {
    if (!raw || typeof raw !== "object") return;
    if (raw.theme === "dark" || raw.theme === "light") theme.apply(raw.theme === "dark");
    const group = typeof raw.group === "string" ? raw.group : raw.filter?.group;
    if (groups.includes(group)) selectedGroup = group;
    if (Array.isArray(raw.folds)) {
      const openFolds = new Set(raw.folds);
      for (const { fold, key } of folds) {
        if (openFolds.has(key)) fold.open = true;
      }
    }
    let restoredDraft = false;
    if (raw.drafts && typeof raw.drafts === "object") {
      for (const item of items) {
        if (!item.id || item.done) continue;
        const draft = raw.drafts[item.id];
        if (!draft || typeof draft !== "object") continue;
        const control = controls.get(item.id);
        if (!control) continue;
        const hadOption = typeof draft.option === "string";
        const option = hadOption && control.choices.includes(draft.option) ? draft.option : null;
        const note = typeof draft.note === "string" ? draft.note : "";
        // If an option was removed in the new version and there's no note, drop the empty draft.
        if (hadOption && !option && !note.trim()) continue;
        const at = typeof draft.at === "string" ? draft.at : new Date().toISOString();
        const existing = state.answers[item.id];
        if (!existing || !(parseStamp(existing.at) > parseStamp(at))) {
          state.answers[item.id] = { question: item.title, option, note, at };
          control.note.value = note;
          restoredDraft = true;
        }
      }
    }
    if (restoredDraft) saveSoon(1200);
  }

  // ---- Assemble ----

  for (const item of items) if (item.id && !item.done) buildAnswer(item);
  buildItemChrome();

  const headings = enhanceProse(docContent);
  copyInlineCode(docContent);
  // Short pages and pages with a chapter timeline skip the outline so the text centers without
  // empty side columns.
  const tocHeadings = headings.filter((h) => !h.el.closest(".item, .fold, .request"));
  const topSections = tocHeadings.filter((h) => h.level === 2).length;
  const showToc = !docContent.querySelector(".timeline") && topSections >= 6;
  createToc({
    rail: document.getElementById("tocRail"),
    nav: document.getElementById("tocNav"),
  }).update(showToc ? tocHeadings : []);

  const mapPages = globalThis.AtlasMap?.parseMapScripts
    ? globalThis.AtlasMap.parseMapScripts()
    : new Map();
  // The side panel repeats every box on the canvas; start it closed and open it when a box is clicked.
  mountMapFrames(docContent, mapPages, { panelOpen: false });

  function start(snapshot) {
    restoreSnapshot(snapshot);
    booted = true;
    applyFilter();
    refresh();
    // Show answers saved from another browser or visit: from the db on the host, or from
    // answers.json once the folder is granted. A page with no items (history.html) has none.
    if (!items.length) return;
    if (onHost) connectDb();
    else if (canPickFolder) {
      savedFolder(false)
        .then(async (folder) => {
          if (!folder) return;
          takeSaved(await readAnswersFile(folder));
          refresh();
        })
        .catch(() => {});
    }
  }

  hot?.snapshot?.(takeSnapshot);
  if (hot?.ready) hot.ready(start);
  else start(hot?.data ?? {});
})();
