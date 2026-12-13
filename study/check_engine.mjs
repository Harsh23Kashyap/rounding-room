import fs from "node:fs";
import readline from "node:readline";
import assert from "node:assert/strict";
import { trace, fromHex } from "../website/engine.js";
const data = JSON.parse(
    fs.readFileSync(new URL("../website/data.json", import.meta.url)),
  ),
  networks = new Map(data.networks.map((n) => [n.id, n]));
let count = 0;
for await (const line of readline.createInterface({
  input: fs.createReadStream(new URL("concrete.jsonl", import.meta.url)),
})) {
  const r = JSON.parse(line);
  const result = trace(networks.get(r.network), data.inputs[r.case]);
  assert.deepEqual(result.outputs, r.outputs.map(fromHex));
  for (const key of [
    "absolute_error",
    "relative_error",
    "nonoverlap",
    "target_exceeded",
  ])
    assert.equal(result[key], r[key], `${r.network}/${r.case}/${key}`);
  count++;
}
assert.equal(count, 43036);
console.log(
  `PASS: all ${count} browser-engine output vectors, exact errors and property flags match scientific records`,
);
