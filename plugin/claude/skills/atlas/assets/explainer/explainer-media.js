/* Shared media runtime: annotated screenshot callouts, keyboard-accessible chaptered video player,
 * map-jump helpers, and walkthrough stepper.
 * Requires explainer-base.js (AtlasBase). Exposes globalThis.AtlasMedia. */
(() => {
  const esc = (str) =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  const fmtTime = (s) => {
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    const whole = Math.floor(rem);
    const frac = Math.round((rem - whole) * 10);
    return frac > 0 && s < 10
      ? `${mins}:${String(whole).padStart(2, "0")}.${frac}`
      : `${mins}:${String(whole).padStart(2, "0")}`;
  };

  const ICON = {
    zoomIn: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/></svg>`,
    zoomOut: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M8 11h6"/></svg>`,
    captions: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 15h4M15 15h2M7 11h2M13 11h4"/></svg>`,
  };

  // ---- Map-jump reference helpers ----

  function parseMapRef(ref) {
    if (!ref) return null;
    if (typeof ref === "string") {
      const slash = ref.indexOf("/");
      if (slash <= 0 || slash === ref.length - 1) return null;
      return { group: ref.slice(0, slash), node: ref.slice(slash + 1), label: "" };
    }
    if (typeof ref === "object") {
      if (typeof ref.target === "string") {
        const parsed = parseMapRef(ref.target);
        return parsed ? { ...parsed, label: ref.label || "" } : null;
      }
      if (ref.group && ref.node) {
        return { group: ref.group, node: ref.node, label: ref.label || "" };
      }
    }
    return null;
  }

  function resolveMapLabel(link, mapPages) {
    if (link.label) return link.label;
    const entry = mapPages?.get(link.group)?.page;
    const node = entry?.mermaid?.nodes.find((n) => n.id === link.node);
    return node ? node.label.split(/<br\s*\/?>/)[0].replace(/<[^>]+>/g, "") : link.node;
  }

  function createJumpButton(
    ref,
    { mapPages, onJump, className = "jump", formatContent, titleFor } = {},
  ) {
    const link = parseMapRef(ref);
    if (!link) return null;
    const label = resolveMapLabel(link, mapPages);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = className;
    if (formatContent) {
      btn.innerHTML = formatContent(label, link);
    } else {
      btn.textContent = `Show in map: ${label} →`;
    }
    if (titleFor) btn.title = titleFor(label, link);
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      onJump?.(link);
    });
    return btn;
  }

  // ---- Annotated screenshot (callout figure) ----

  function calloutFigure(
    shot,
    { jumpButton = null, initialRegionId = null, showZoomButton = true, onStateChange = null } = {},
  ) {
    const W = Number(shot.width);
    const H = Number(shot.height);
    const regions = (shot.regions || []).map((r) => ({
      ...r,
      x: Number(r.x),
      y: Number(r.y),
      w: Number(r.w),
      h: Number(r.h),
    }));
    const byId = Object.fromEntries(regions.map((r) => [r.id, r]));
    const fig = document.createElement("div");
    fig.className = "co-figure";
    fig.style.setProperty("--co-ar", W / H);

    const shapes = [];
    const badges = [];
    regions.forEach((r, i) => {
      const { x, y, w, h } = r;
      shapes.push(
        `<g class="co-region" data-co="${esc(r.id)}">` +
          `<rect class="co-box" x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.round(W * 0.008)}" /></g>`,
      );
      badges.push(
        `<button type="button" class="co-badge" data-co="${esc(r.id)}" aria-pressed="false" aria-label="${i + 1}. ${esc(r.label)}" title="${i + 1}. ${esc(r.label)}" ` +
          `style="left: clamp(14px, ${(x / W) * 100}%, calc(100% - 14px)); top: clamp(14px, ${(y / H) * 100}%, calc(100% - 14px));">${i + 1}</button>`,
      );
    });

    fig.innerHTML = `
      <div class="co-frame">
        <div class="co-canvas">
          <img src="${esc(shot.image)}" alt="${esc(shot.title)}" width="${W}" height="${H}" />
          <svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path class="co-mask" fill-rule="evenodd" d="" />${shapes.join("")}</svg>
          ${badges.join("")}
        </div>
        ${showZoomButton ? `<button type="button" class="co-zoom" aria-pressed="false" hidden></button>` : ""}
      </div>
      <ol class="co-legend" data-count="${regions.length}">
        ${regions
          .map(
            (r, i) => `
          <li data-co="${esc(r.id)}">
            <button type="button" class="co-item" data-co="${esc(r.id)}" aria-pressed="false">
              <span class="co-num" aria-hidden="true">${i + 1}</span>
              <span class="co-text">
                <span class="co-label">${esc(r.label)}</span>
                ${r.note ? `<span class="co-note">${esc(r.note)}</span>` : ""}
                ${r.code ? `<code class="co-code">${esc(r.code)}</code>` : ""}
              </span>
            </button>
          </li>`,
          )
          .join("")}
      </ol>
    `;

    if (jumpButton) {
      regions.forEach((r) => {
        const btn = r.map && jumpButton(r.map);
        if (btn) fig.querySelector(`li[data-co="${CSS.escape(r.id)}"]`)?.append(btn);
      });
    }

    const canvas = fig.querySelector(".co-canvas");
    const mask = fig.querySelector(".co-mask");
    const zoomBtn = fig.querySelector(".co-zoom");

    const maskPath = (r) => {
      const pad = Math.max(4, W * 0.006);
      const x1 = Math.max(0, r.x - pad);
      const y1 = Math.max(0, r.y - pad);
      const x2 = Math.min(W, r.x + r.w + pad);
      const y2 = Math.min(H, r.y + r.h + pad);
      const k = Math.min(W * 0.01, (x2 - x1) / 2, (y2 - y1) / 2);
      return (
        `M0 0H${W}V${H}H0Z` +
        `M${x1 + k} ${y1}H${x2 - k}A${k} ${k} 0 0 1 ${x2} ${y1 + k}V${y2 - k}A${k} ${k} 0 0 1 ${x2 - k} ${y2}` +
        `H${x1 + k}A${k} ${k} 0 0 1 ${x1} ${y2 - k}V${y1 + k}A${k} ${k} 0 0 1 ${x1 + k} ${y1}Z`
      );
    };

    const zoomFor = (r) => {
      const s = clamp(Math.min(W / (r.w * 1.4), H / (r.h * 1.4)), 1, 2.4);
      const cx = (r.x + r.w / 2) / W;
      const cy = (r.y + r.h / 2) / H;
      return {
        s,
        tx: clamp(0.5 - s * cx, 1 - s, 0) * 100,
        ty: clamp(0.5 - s * cy, 1 - s, 0) * 100,
      };
    };

    let hovered = null;
    let focused = null;
    let chosen = initialRegionId && byId[initialRegionId] ? initialRegionId : null;
    let zoomed = false;
    const idOf = (t) => t.closest("[data-co]")?.dataset.co ?? null;

    const light = () => {
      const lit = hovered || focused || chosen;
      fig.classList.toggle("has-lit", Boolean(lit));
      if (lit && byId[lit]) mask.setAttribute("d", maskPath(byId[lit]));
      else mask.setAttribute("d", "");

      fig.querySelectorAll("[data-co]").forEach((el) => {
        el.classList.toggle("is-lit", el.dataset.co === lit);
      });
      fig.querySelectorAll(".co-badge, .co-item").forEach((el) => {
        el.setAttribute("aria-pressed", String(el.dataset.co === chosen));
      });

      const z = chosen && byId[chosen] ? zoomFor(byId[chosen]) : null;
      const canZoom = Boolean(z && z.s > 1.05);
      if (!canZoom) zoomed = false;

      if (zoomBtn) {
        zoomBtn.hidden = !canZoom;
        if (canZoom) {
          const n = regions.indexOf(byId[chosen]) + 1;
          const state = zoomed ? "out" : `in-${n}`;
          if (zoomBtn.dataset.state !== state) {
            zoomBtn.dataset.state = state;
            zoomBtn.innerHTML = zoomed
              ? `${ICON.zoomOut}<span>Zoom out</span>`
              : `${ICON.zoomIn}<span>Zoom to ${n}</span>`;
          }
          zoomBtn.setAttribute("aria-pressed", String(zoomed));
          const r = byId[chosen];
          zoomBtn.classList.toggle("at-left", r.x + r.w / 2 > W / 2);
          zoomBtn.classList.toggle("at-bottom", r.y + r.h / 2 < H / 2);
        }
      }

      canvas.style.transform = zoomed && z ? `translate(${z.tx}%, ${z.ty}%) scale(${z.s})` : "";
      canvas.style.setProperty("--co-zoom", zoomed && z ? String(z.s) : "1");
      onStateChange?.({ lit, chosen, zoomed, canZoom });
    };

    fig.addEventListener("pointerover", (e) => {
      if (e.pointerType === "touch") return;
      hovered = idOf(e.target);
      light();
    });
    fig.addEventListener("pointerleave", () => {
      hovered = null;
      light();
    });
    fig.addEventListener("focusin", (e) => {
      focused = e.target.matches(":focus-visible") ? idOf(e.target) : null;
      light();
    });
    fig.addEventListener("focusout", () => {
      focused = null;
      light();
    });
    fig.addEventListener("click", (e) => {
      const target = e.target.closest(".co-badge, .co-item, .co-region");
      if (!target) {
        if (e.target.closest(".co-frame") && !e.target.closest(".co-zoom")) {
          chosen = null;
          light();
        }
        return;
      }
      chosen = chosen === target.dataset.co ? null : target.dataset.co;
      light();
    });
    zoomBtn?.addEventListener("click", () => {
      zoomed = !zoomed;
      light();
    });

    fig.setLit = (id) => {
      chosen = id && byId[id] ? id : null;
      if (!chosen) zoomed = false;
      light();
    };
    fig.toggleZoom = () => {
      if (!chosen) return;
      zoomed = !zoomed;
      light();
    };
    fig.resetZoom = () => {
      zoomed = false;
      light();
    };

    light();
    return fig;
  }

  // ---- Video with keyboard-accessible chapter timeline ----

  const videoObserver = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.intersectionRatio < 0.4) entry.target.pause();
      }),
    { threshold: [0, 0.4] },
  );

  function dropVideos(root) {
    if (!root) return;
    root.querySelectorAll("video").forEach((v) => {
      v.pause();
      videoObserver.unobserve(v);
    });
  }

  function pauseVideos(root) {
    if (!root) return;
    root.querySelectorAll("video").forEach((v) => {
      v.pause();
    });
  }

  function videoFigure(v) {
    const fig = document.createElement("div");
    fig.className = "vid";
    const chapters = (v.chapters || []).map((c) => ({ time: Number(c.time), label: c.label }));
    const captions = v.captions || [];
    fig.innerHTML = `
      <div class="vid-stage">
        <video playsinline preload="metadata" controls ${v.micro ? "loop" : ""} ${v.poster ? `poster="${esc(v.poster)}"` : ""} aria-label="${esc(v.alt || "")}">
          <source src="${esc(v.src)}" type="video/mp4" />
        </video>
      </div>
      ${
        chapters.length || captions.length
          ? `<div class="vid-bar">
              ${
                chapters.length
                  ? `<div class="vid-timeline">
                      <div class="vid-track" role="slider" aria-label="Video timeline" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0">
                        ${chapters.map((c) => `<span class="vid-seg" data-start="${c.time}"><span class="vid-seg-fill"></span></span>`).join("")}
                      </div>
                      <div class="vid-chapters" role="group" aria-label="Chapters">
                        ${chapters.map((c) => `<button type="button" class="chapter" data-time="${c.time}"><span class="t">${fmtTime(c.time)}</span><span>${esc(c.label)}</span></button>`).join("")}
                      </div>
                    </div>`
                  : `<span class="vid-spacer"></span>`
              }
              ${captions.length ? `<button type="button" class="icon-btn cc-btn" aria-pressed="true" aria-label="Toggle captions" title="Toggle captions">${ICON.captions}</button>` : ""}
            </div>`
          : ""
      }
      ${captions.length ? `<p class="vid-caption"></p>` : ""}
    `;

    const video = fig.querySelector("video");
    const strip = fig.querySelector(".vid-caption");
    const ccBtn = fig.querySelector(".cc-btn");
    const track = fig.querySelector(".vid-track");
    const segs = [...fig.querySelectorAll(".vid-seg")];
    const fills = segs.map((s) => s.firstElementChild);
    const chapterBtns = [...fig.querySelectorAll(".chapter")];
    const segEnd = (i) =>
      i + 1 < segs.length ? Number(segs[i + 1].dataset.start) : video.duration;

    const layout = () => {
      if (video.videoWidth && video.videoHeight) {
        fig.style.setProperty("--vid-ar", video.videoWidth / video.videoHeight);
      }
      if (!Number.isFinite(video.duration)) return;
      segs.forEach((s, i) => {
        s.style.flexGrow = Math.max(0.001, segEnd(i) - Number(s.dataset.start));
      });
    };

    const sync = () => {
      const t = video.currentTime;
      if (strip) {
        const cue = captions.find((c) => t >= c.start && t < c.end);
        strip.textContent = cue ? cue.text : "";
      }
      if (Number.isFinite(video.duration) && video.duration > 0) {
        segs.forEach((s, i) => {
          const start = Number(s.dataset.start);
          fills[i].style.width = `${clamp((t - start) / (segEnd(i) - start), 0, 1) * 100}%`;
        });
        if (track) {
          track.setAttribute("aria-valuenow", String(Math.round((t / video.duration) * 100)));
        }
      }
      let current = -1;
      chapterBtns.forEach((b, i) => {
        if (t >= Number(b.dataset.time)) current = i;
      });
      chapterBtns.forEach((b, i) => {
        b.setAttribute("aria-current", String(i === current));
      });
    };

    video.addEventListener("loadedmetadata", () => {
      layout();
      sync();
    });
    video.addEventListener("timeupdate", sync);
    video.addEventListener("seeked", sync);

    chapterBtns.forEach((b) => {
      b.addEventListener("click", () => {
        video.currentTime = Number(b.dataset.time);
        sync();
        video.play().catch(() => {});
      });
    });

    if (track) {
      const seekTo = (x) => {
        if (!Number.isFinite(video.duration)) return;
        let i = segs.findLastIndex((s) => s.getBoundingClientRect().left <= x);
        if (i < 0) i = 0;
        const box = segs[i].getBoundingClientRect();
        const start = Number(segs[i].dataset.start);
        video.currentTime = start + clamp((x - box.left) / box.width, 0, 1) * (segEnd(i) - start);
        sync();
      };
      track.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        track.setPointerCapture(e.pointerId);
        seekTo(e.clientX);
      });
      track.addEventListener("pointermove", (e) => {
        if (track.hasPointerCapture(e.pointerId)) seekTo(e.clientX);
      });
      track.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        if (!Number.isFinite(video.duration)) return;
        if (e.key === "ArrowLeft") {
          video.currentTime = Math.max(0, video.currentTime - 1);
        } else {
          video.currentTime = Math.min(video.duration, video.currentTime + 1);
        }
      });
    }

    ccBtn?.addEventListener("click", () => {
      const on = ccBtn.getAttribute("aria-pressed") !== "true";
      ccBtn.setAttribute("aria-pressed", String(on));
      if (strip) strip.hidden = !on;
    });

    videoObserver.observe(video);
    sync();
    return fig;
  }

  // ---- Walkthrough stepper ----

  function isInteractiveTarget(target) {
    if (!(target instanceof Element)) return false;
    if (globalThis.AtlasBase?.isEditableTarget?.(target)) return true;
    return Boolean(
      target.closest(
        'input, textarea, select, video, audio, [contenteditable=""], [contenteditable="true"], ' +
          '[role="slider"], [role="tab"], [role="tablist"], [role="menuitem"], [role="option"], ' +
          '[role="listbox"], [role="combobox"], [role="spinbutton"], [role="radio"], [role="radiogroup"], ' +
          '[role="separator"], [role="treeitem"], [role="gridcell"]',
      ),
    );
  }

  function createStepper({
    root,
    body,
    count,
    dots,
    prevBtn,
    nextBtn,
    steps = [],
    screens = {},
    jumpButton = null,
    multiMedia = "tabs",
    headingTag = "h2",
    jumpPlacement = "header",
    countFormat = (i, n) => `${i + 1} / ${n}`,
    isActive = () => true,
  } = {}) {
    if (!root || !body || !steps.length) return null;

    const modeBtns = root.querySelectorAll(".mode-btn");
    let stepIndex = 0;
    let stepMode = "step";

    const resolveShot = (shot) => (typeof shot === "string" ? screens[shot] : shot);

    function renderMediaItem(m) {
      if (m.type === "video" && m.video) return videoFigure(m.video);
      if (m.shot) {
        const resolved = resolveShot(m.shot);
        if (resolved) return calloutFigure(resolved, { jumpButton });
      }
      return null;
    }

    function normalizeMedia(step) {
      if (Array.isArray(step.media)) return step.media;
      if (step.shot) return [{ type: "callout", shot: step.shot }];
      if (step.video) return [{ type: "video", video: step.video }];
      return [];
    }

    function buildStepContent(step, number) {
      const frag = document.createDocumentFragment();

      const title = document.createElement(headingTag);
      title.className = "step-title";
      if (headingTag === "h3") title.tabIndex = -1;
      if (number) {
        const num = document.createElement("span");
        num.className = "step-num";
        num.textContent = number;
        title.append(num);
      }
      title.append(step.title);

      const caption = document.createElement("p");
      caption.className = "step-caption";
      caption.textContent = step.caption || step.summary || "";

      const jump = step.diagramLink && jumpButton ? jumpButton(step.diagramLink) : null;

      if (jumpPlacement === "header") {
        const head = document.createElement("div");
        head.className = "step-head";
        const copy = document.createElement("div");
        copy.className = "step-copy";
        copy.append(title, caption);
        head.append(copy);
        if (jump) head.append(jump);
        frag.append(head);
      } else {
        frag.append(title, caption);
      }

      const mediaList = normalizeMedia(step);
      if (mediaList.length === 1) {
        const el = renderMediaItem(mediaList[0]);
        if (el) frag.append(el);
      } else if (mediaList.length > 1 && multiMedia === "tabs") {
        const wrap = document.createElement("div");
        wrap.className = "media-switcher";
        const bar = document.createElement("div");
        bar.className = "media-tabs";
        bar.setAttribute("role", "tablist");
        bar.setAttribute("aria-label", "Step media");

        const slot = document.createElement("div");
        slot.className = "media-slot";

        function showMedia(idx) {
          dropVideos(slot);
          bar.querySelectorAll("button").forEach((b, i) => {
            b.setAttribute("aria-selected", String(i === idx));
          });
          const el = renderMediaItem(mediaList[idx]);
          if (el) slot.replaceChildren(el);
        }

        mediaList.forEach((m, i) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "media-tab";
          btn.setAttribute("role", "tab");
          btn.setAttribute("aria-selected", String(i === 0));
          btn.textContent = m.label || (m.type === "video" ? "Clip" : `View ${i + 1}`);
          btn.addEventListener("click", () => showMedia(i));
          bar.append(btn);
        });

        wrap.append(bar, slot);
        showMedia(0);
        frag.append(wrap);
      } else if (mediaList.length > 1) {
        for (const m of mediaList) {
          if (m.label) {
            const lbl = document.createElement("p");
            lbl.className = "step-media-label";
            lbl.textContent = m.label;
            frag.append(lbl);
          }
          const el = renderMediaItem(m);
          if (el) frag.append(el);
        }
      }

      if (jumpPlacement !== "header" && jump) {
        frag.append(jump);
      }
      return frag;
    }

    if (dots) {
      dots.innerHTML = steps
        .map(
          (s, i) =>
            `<button type="button" class="step-dot" data-step="${i}" aria-label="Step ${i + 1}: ${esc(s.title)}" title="Step ${i + 1}: ${esc(s.title)}"></button>`,
        )
        .join("");
    }

    function renderStep(i) {
      stepIndex = clamp(i, 0, steps.length - 1);
      dropVideos(body);
      body.replaceChildren(buildStepContent(steps[stepIndex]));
      if (count) count.textContent = countFormat(stepIndex, steps.length);
      dots?.querySelectorAll(".step-dot").forEach((d, n) => {
        d.classList.toggle("done", n < stepIndex);
        if (n === stepIndex) d.setAttribute("aria-current", "step");
        else d.removeAttribute("aria-current");
      });
      if (prevBtn) prevBtn.disabled = stepIndex === 0;
      if (nextBtn) nextBtn.disabled = stepIndex === steps.length - 1;
    }

    function renderAllSteps() {
      dropVideos(body);
      body.replaceChildren(
        ...steps.map((step, i) => {
          const item = document.createElement("article");
          item.className = "step-item";
          item.append(buildStepContent(step, String(i + 1).padStart(2, "0")));
          return item;
        }),
      );
      if (count) count.textContent = `${steps.length} steps`;
    }

    function setMode(mode) {
      stepMode = mode;
      root.dataset.mode = mode;
      modeBtns.forEach((b) => {
        b.setAttribute("aria-pressed", String(b.dataset.mode === mode));
      });
      if (mode === "all") renderAllSteps();
      else renderStep(stepIndex);
    }

    dots?.addEventListener("click", (e) => {
      const dot = e.target.closest(".step-dot");
      if (dot) renderStep(Number(dot.dataset.step));
    });
    prevBtn?.addEventListener("click", () => renderStep(stepIndex - 1));
    nextBtn?.addEventListener("click", () => renderStep(stepIndex + 1));
    modeBtns.forEach((b) => {
      b.addEventListener("click", () => setMode(b.dataset.mode));
    });

    document.addEventListener("keydown", (e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (stepMode !== "step" || !isActive()) return;
      if (isInteractiveTarget(e.target)) return;
      if (e.key === "ArrowLeft" && stepIndex > 0) {
        e.preventDefault();
        renderStep(stepIndex - 1);
      } else if (e.key === "ArrowRight" && stepIndex < steps.length - 1) {
        e.preventDefault();
        renderStep(stepIndex + 1);
      }
    });

    renderStep(0);

    return {
      renderStep,
      setMode,
      getIndex: () => stepIndex,
      getMode: () => stepMode,
    };
  }

  globalThis.AtlasMedia = {
    esc,
    clamp,
    fmtTime,
    parseMapRef,
    createJumpButton,
    calloutFigure,
    videoFigure,
    dropVideos,
    pauseVideos,
    isInteractiveTarget,
    createStepper,
  };
})();
