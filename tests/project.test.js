const test = require("node:test");
const assert = require("node:assert/strict");
const { SCHEMA, VERSION, createProject, presetForFrame, validateProject } = require("../src/project.js");

test("default mapping uses a portable, versioned normalized format", () => {
  const project = createProject();
  assert.equal(project.schema, SCHEMA);
  assert.equal(project.version, VERSION);
  assert.equal(project.coordinateSystem, "normalized-clockwise-tl");
  assert.equal(project.surfaces.wall.corners.length, 4);
  assert.equal(project.surfaces.shelf.corners.length, 4);
});

test("JSON round trip preserves independent surfaces", () => {
  const source = createProject("1920x1200");
  source.surfaces.shelf.corners[0].x = .27;
  const result = validateProject(JSON.parse(JSON.stringify(source)));
  assert.deepEqual(result, source);
  assert.notDeepEqual(result.surfaces.wall.corners, result.surfaces.shelf.corners);
  assert.equal(presetForFrame(result.frame), "1920x1200");
});

test("validation rejects unknown schemas and folded surfaces", () => {
  const unknown = createProject(); unknown.version = 99;
  assert.throws(() => validateProject(unknown), /not supported/);
  const folded = createProject(); [folded.surfaces.wall.corners[1], folded.surfaces.wall.corners[2]] = [folded.surfaces.wall.corners[2], folded.surfaces.wall.corners[1]];
  assert.throws(() => validateProject(folded), /wall/);
});

test("all supported frame presets validate", () => {
  for (const preset of ["1920x1080", "1920x1200", "1600x1200"]) assert.doesNotThrow(() => validateProject(createProject(preset)));
});
