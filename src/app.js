(() => {
  "use strict";
  const { clone, clamp, validateQuad } = window.FFGeometry;
  const { FRAME_PRESETS, createProject, validateProject, presetForFrame } = window.FFProject;
  const { render } = window.FFRenderer;
  const canvas = document.querySelector("#stage"), ctx = canvas.getContext("2d"), viewport = document.querySelector("#viewport");
  const handles = document.querySelector("#handles"), status = document.querySelector("#status"), timeReadout = document.querySelector("#timeReadout"), scrubber = document.querySelector("#scrubber");
  let project = restoreProject(), mode = "calibrate", surface = "wall", selectedCorner = 0, time = 0, playing = false, standby = false;
  let lastFrame = 0, framePending = false, dirty = true, history = [], drag = null;

  function restoreProject() {
    try { return validateProject(JSON.parse(localStorage.getItem("firefly.mapping.v1"))); }
    catch { return createProject(); }
  }

  function persist() {
    try { localStorage.setItem("firefly.mapping.v1", JSON.stringify(project)); } catch {}
  }

  function pushHistory() {
    history.push(clone(project));
    if (history.length > 50) history.shift();
    document.querySelector("#undoButton").disabled = !history.length;
  }

  function setStatus(message, error = false) {
    const icon = document.createElement("span");
    icon.textContent = error ? "!" : "✓";
    status.classList.toggle("error", error);
    status.replaceChildren(icon, document.createTextNode(message));
  }

  function scheduleFrame() {
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(tick);
  }

  function markDirty() {
    dirty = true;
    scheduleFrame();
  }

  function fitFrame() {
    const { width, height } = project.frame;
    const scale = Math.min(viewport.clientWidth / width, viewport.clientHeight / height);
    canvas.style.width = `${width * scale}px`;
    canvas.style.height = `${height * scale}px`;
    placeHandles();
  }

  function applyFrame() {
    canvas.width = project.frame.width; canvas.height = project.frame.height;
    const preset = presetForFrame(project.frame); document.querySelector("#framePreset").value = preset || "1920x1080";
    const ratio = FRAME_PRESETS[preset]?.label || `${project.frame.width}:${project.frame.height}`;
    document.querySelector("#frameReadout").textContent = `${project.frame.width} × ${project.frame.height} · ${ratio}`;
    fitFrame();
    markDirty();
  }

  function formatTime(seconds) { return `00:${String(Math.floor(seconds)).padStart(2, "0")}`; }

  function updateTimelineUI() {
    timeReadout.textContent = formatTime(time); scrubber.value = time;
    const cues = [...document.querySelectorAll("[data-cue]")];
    cues.forEach((cue, index) => {
      const start = Number(cue.dataset.cue), end = Number(cues[index + 1]?.dataset.cue ?? 21);
      cue.classList.toggle("active", time >= start && time < end);
    });
  }

  function tick(timestamp) {
    framePending = false;
    if (playing) {
      if (lastFrame) time = Math.min(20, time + (timestamp - lastFrame) / 1000);
      lastFrame = timestamp; dirty = true; updateTimelineUI();
      if (time >= 20) { playing = false; lastFrame = 0; updatePlayButton(); }
    }
    if (dirty && !standby) { render(ctx, project, { mode, surface, time }); dirty = false; placeHandles(); }
    if (playing) scheduleFrame();
  }

  function updatePlayButton() {
    document.querySelector("#playButton").innerHTML = playing ? "Ⅱ <span>Pause</span>" : "▶ <span>Play</span>";
  }

  function togglePlay() {
    if (time >= 20 && !playing) time = 0;
    playing = !playing; lastFrame = 0; updatePlayButton(); updateTimelineUI(); markDirty();
  }

  function setMode(next) {
    mode = next;
    document.querySelectorAll("[data-mode]").forEach((button) => button.classList.toggle("active", button.dataset.mode === mode));
    document.querySelector("#calibrationPanel").hidden = mode !== "calibrate";
    document.querySelector("#demoPanel").hidden = mode === "calibrate";
    document.querySelector("#stageHint").textContent = mode === "calibrate" ? "Drag a corner · Arrow keys nudge · Shift moves 10 px" : mode === "flat" ? "Flat-screen backup · same 20-second timeline" : "Mapped rehearsal · landing check at 00:12";
    handles.hidden = mode !== "calibrate"; markDirty();
  }

  function selectSurface(name) {
    surface = name; selectedCorner = 0;
    document.querySelectorAll("[data-surface]").forEach((button) => {
      const selected = button.dataset.surface === surface; button.classList.toggle("active", selected); button.setAttribute("aria-checked", selected);
    });
    buildHandles(); markDirty();
  }

  function buildHandles() {
    handles.replaceChildren();
    ["TL", "TR", "BR", "BL"].forEach((label, index) => {
      const node = document.createElement("div"); node.className = `handle ${surface}`; node.textContent = label; node.dataset.index = index;
      node.addEventListener("pointerdown", startDrag); handles.append(node);
    });
    placeHandles();
  }

  function placeHandles() {
    if (mode !== "calibrate") return;
    const canvasRect = canvas.getBoundingClientRect(), handleRect = handles.getBoundingClientRect();
    [...handles.children].forEach((node, index) => {
      const point = project.surfaces[surface].corners[index];
      node.style.left = `${canvasRect.left - handleRect.left + point.x * canvasRect.width}px`;
      node.style.top = `${canvasRect.top - handleRect.top + point.y * canvasRect.height}px`;
      node.classList.toggle("selected", index === selectedCorner);
    });
  }

  function startDrag(event) {
    selectedCorner = Number(event.currentTarget.dataset.index); pushHistory();
    drag = { target: event.currentTarget, previous: clone(project.surfaces[surface].corners[selectedCorner]) };
    drag.target.setPointerCapture(event.pointerId); drag.target.addEventListener("pointermove", moveDrag); drag.target.addEventListener("pointerup", endDrag, { once: true }); placeHandles();
  }

  function moveDrag(event) {
    const rect = canvas.getBoundingClientRect();
    const candidate = { x: clamp((event.clientX - rect.left) / rect.width), y: clamp((event.clientY - rect.top) / rect.height) };
    const corners = project.surfaces[surface].corners, old = corners[selectedCorner]; corners[selectedCorner] = candidate;
    const check = validateQuad(corners);
    if (!check.valid) { corners[selectedCorner] = old; setStatus(check.reason, true); }
    else { setStatus(`${project.surfaces[surface].label} corner ${selectedCorner + 1} updated.`); persist(); markDirty(); }
  }

  function endDrag(event) {
    event.currentTarget.removeEventListener("pointermove", moveDrag); drag = null; persist(); markDirty();
  }

  function nudge(dx, dy) {
    const corners = project.surfaces[surface].corners, previous = clone(corners[selectedCorner]); pushHistory();
    corners[selectedCorner] = { x: clamp(previous.x + dx / project.frame.width), y: clamp(previous.y + dy / project.frame.height) };
    const check = validateQuad(corners);
    if (!check.valid) { corners[selectedCorner] = previous; history.pop(); setStatus(check.reason, true); }
    else { setStatus(`Nudged ${["TL","TR","BR","BL"][selectedCorner]} by ${Math.max(Math.abs(dx), Math.abs(dy))} px.`); persist(); }
    markDirty();
  }

  function undo() {
    if (!history.length) return;
    project = history.pop(); document.querySelector("#undoButton").disabled = !history.length; applyFrame(); persist(); setStatus("Undid the last mapping change.");
  }

  function reset() {
    pushHistory(); const preset = presetForFrame(project.frame) || "1920x1080"; project = createProject(preset); applyFrame(); persist(); setStatus("Reset both surfaces to the fictional demo layout.");
  }

  function saveMapping() {
    const output = clone(project); output.savedAt = new Date().toISOString(); output.generator = "Project Firefly 0.1";
    const blob = new Blob([JSON.stringify(output, null, 2) + "\n"], { type: "application/json" }), url = URL.createObjectURL(blob), link = document.createElement("a");
    link.href = url; link.download = "room-mapping.firefly.json"; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); setStatus("Mapping saved. Keep it private and outside source control.");
  }

  async function loadMapping(file) {
    try {
      const loaded = validateProject(JSON.parse(await file.text()));
      pushHistory();
      project = loaded;
      applyFrame();
      persist();
      buildHandles();
      setStatus(`Loaded ${file.name}.`);
    } catch (error) {
      setStatus(`Could not load mapping: ${error.message}`, true);
    }
  }

  function toggleStandby() {
    standby = !standby;
    document.querySelector("#standby").hidden = !standby;
    const button = document.querySelector("#standbyButton");
    button.classList.toggle("primary", standby);
    button.setAttribute("aria-pressed", standby);
    if (!standby) markDirty();
  }

  async function toggleFullscreen() {
    try { if (!document.fullscreenElement) await viewport.requestFullscreen(); else await document.exitFullscreen(); }
    catch { setStatus("Fullscreen was blocked by the browser. Click the preview, then try again.", true); }
  }

  document.querySelectorAll("[data-mode]").forEach((button) => button.addEventListener("click", () => setMode(button.dataset.mode)));
  document.querySelectorAll("[data-surface]").forEach((button) => button.addEventListener("click", () => selectSurface(button.dataset.surface)));
  document.querySelector("#playButton").addEventListener("click", togglePlay);
  document.querySelector("#restartButton").addEventListener("click", () => { time = 0; lastFrame = 0; updateTimelineUI(); markDirty(); });
  document.querySelector("#standbyButton").addEventListener("click", toggleStandby);
  document.querySelector("#fullscreenButton").addEventListener("click", toggleFullscreen);
  document.querySelector("#undoButton").addEventListener("click", undo);
  document.querySelector("#resetButton").addEventListener("click", reset);
  document.querySelector("#saveButton").addEventListener("click", saveMapping);
  document.querySelector("#loadButton").addEventListener("click", () => document.querySelector("#fileInput").click());
  document.querySelector("#fileInput").addEventListener("change", (event) => { if (event.target.files[0]) loadMapping(event.target.files[0]); event.target.value = ""; });
  document.querySelector("#framePreset").addEventListener("change", (event) => { pushHistory(); project.frame = clone(FRAME_PRESETS[event.target.value]); delete project.frame.label; applyFrame(); persist(); setStatus("Frame changed; normalized surface positions were preserved."); });
  scrubber.addEventListener("input", () => { time = Number(scrubber.value); playing = false; lastFrame = 0; updatePlayButton(); updateTimelineUI(); markDirty(); });
  document.querySelector("#helpButton").addEventListener("click", () => document.querySelector("#helpDialog").showModal());
  document.querySelector("#closeHelp").addEventListener("click", () => document.querySelector("#helpDialog").close());
  document.addEventListener("fullscreenchange", () => {
    document.body.classList.toggle("fullscreen", Boolean(document.fullscreenElement));
    fitFrame();
  });
  new ResizeObserver(fitFrame).observe(viewport);
  addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (key === "b" && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      if (!event.repeat) toggleStandby();
      return;
    }
    if (["INPUT", "SELECT", "TEXTAREA"].includes(event.target.tagName)) return;
    if ((event.ctrlKey || event.metaKey) && key === "z") { event.preventDefault(); undo(); return; }
    if (key === " ") { event.preventDefault(); togglePlay(); }
    else if (key === "r") { time = 0; lastFrame = 0; updateTimelineUI(); markDirty(); }
    else if (key === "f") toggleFullscreen();
    else if (key === "1") selectSurface("wall");
    else if (key === "2") selectSurface("shelf");
    else if (mode === "calibrate" && key.startsWith("arrow")) {
      event.preventDefault(); const step = event.shiftKey ? 10 : 1;
      nudge(key === "arrowleft" ? -step : key === "arrowright" ? step : 0, key === "arrowup" ? -step : key === "arrowdown" ? step : 0);
    }
  });

  buildHandles(); applyFrame(); updateTimelineUI(); updatePlayButton(); document.querySelector("#undoButton").disabled = true;
})();
