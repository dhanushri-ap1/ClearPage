const { existsSync, readdirSync, readFileSync } = require("node:fs");
const path = require("node:path");
const Ajv = require("ajv");

const content = path.join(__dirname, "..", "content");
const schema = JSON.parse(readFileSync(path.join(content, "lesson.schema.json"), "utf8"));
const validate = new Ajv({ allErrors: true }).compile(schema);
const directory = path.join(content, "lessons");
const files = existsSync(directory) ? readdirSync(directory).filter((name) => name.endsWith(".json")) : [];
let errors = 0;

function fail(file, reason) {
  console.error(file + " " + reason);
  errors++;
}

for (const file of files) {
  const lesson = JSON.parse(readFileSync(path.join(content, "lessons", file), "utf8"));
  if (!validate(lesson)) {
    fail(file, JSON.stringify(validate.errors));
    continue;
  }
  if (file !== lesson.id + ".json") fail(file, "filename must match the lesson ID");
  if (lesson.tryIt.responses.length !== lesson.tryIt.options.length) fail(file, "each Try choice needs one response");
  const identifiers = [...lesson.paths.map((entry) => entry.id), ...lesson.paths.flatMap((entry) => entry.chunks.map((chunk) => chunk.id)), ...lesson.tangents.map((entry) => entry.id)];
  if (new Set(identifiers).size !== identifiers.length || identifiers.some((id) => ["hook", "explore", "try", "teach", "done"].includes(id))) {
    fail(file, "path, chunk, and tangent IDs must be distinct and must not reuse stage IDs");
  }
  for (const { chunks } of lesson.paths) {
    for (const chunk of chunks) {
      if (chunk.text.trim().split(/\s+/).length > 40) fail(file, chunk.id + " exceeds 40 words");
    }
  }
}

if (errors) process.exitCode = 1;
else console.log("Validated " + files.length + " curiosity lesson(s).");
