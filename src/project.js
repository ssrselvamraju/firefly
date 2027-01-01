(() => {
const { clone, validateQuad } = typeof require === "function" ? require("./geometry.js") : window.FFGeometry;

const SCHEMA = "org.project-firefly.mapping";
const VERSION = 1;
const FRAME_PRESETS = {
  "1920x1080": { width: 1920, height: 1080, label: "16:9" },
  "1920x1200": { width: 1920, height: 1200, label: "16:10" },
  "1600x1200": { width: 1600, height: 1200, label: "4:3" }
};

const DEFAULT_SURFACES = {
  wall: {
    label: "Story wall",
    corners: [{ x: .12, y: .11 }, { x: .86, y: .14 }, { x: .81, y: .67 }, { x: .16, y: .70 }]
  },
  shelf: {
    label: "Landing shelf",
    corners: [{ x: .25, y: .70 }, { x: .76, y: .68 }, { x: .84, y: .87 }, { x: .18, y: .89 }]
  }
};

function createProject(preset = "1920x1080") {
  const frame = FRAME_PRESETS[preset] || FRAME_PRESETS["1920x1080"];
  return {
    schema: SCHEMA,
    version: VERSION,
    frame: { width: frame.width, height: frame.height },
    coordinateSystem: "normalized-clockwise-tl",
    surfaces: clone(DEFAULT_SURFACES)
  };
}

function validateProject(input) {
  if (!input || typeof input !== "object") throw new Error("Mapping must be a JSON object.");
  if (input.schema !== SCHEMA || input.version !== VERSION) throw new Error("This mapping schema is not supported.");
  const { width, height } = input.frame || {};
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 320 || height < 240 || width > 8192 || height > 8192) throw new Error("Frame dimensions are invalid.");
  if (input.coordinateSystem !== "normalized-clockwise-tl") throw new Error("Unknown coordinate system.");
  for (const name of ["wall", "shelf"]) {
    const result = validateQuad(input.surfaces?.[name]?.corners);
    if (!result.valid) throw new Error(`${name}: ${result.reason}`);
  }
  return clone(input);
}

function presetForFrame(frame) {
  return Object.entries(FRAME_PRESETS).find(([, value]) => value.width === frame.width && value.height === frame.height)?.[0] || null;
}

const FFProject = { SCHEMA, VERSION, FRAME_PRESETS, createProject, validateProject, presetForFrame };
if (typeof window !== "undefined") window.FFProject = FFProject;
if (typeof module !== "undefined") module.exports = FFProject;
})();
