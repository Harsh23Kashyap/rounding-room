import { trace } from "./engine.js";
const $ = (id) => document.getElementById(id);
let data,
  net,
  item,
  result,
  stage = 0,
  timer = null,
  ready = false,
  caseReady = false,
  loadEpoch = 0,
  clearedNotes = null;
const evidenceHash =
  "af6b0c477fe2e7d58b9abd4ccaa6c2e57ff55ce8327aaa9ff718310f59dc40b7";
const names = ["a", "b", "c", "d"];
function stop() {
  if (timer) clearInterval(timer);
  timer = null;
  $("play").textContent = matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "Show output"
    : "Play once";
}
function label(n) {
  return (
    n.family +
    " · " +
    (n.deleted_gate ? "delete gate " + n.deleted_gate : "original shape")
  );
}
function svgNode(tag, attributes, text) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attributes)) e.setAttribute(k, v);
  if (text !== undefined) e.textContent = text;
  return e;
}
function setStatus() {
  const a = data.abstract.find((x) => x.network === net.id),
    c = data.concrete.find((x) => x.network === net.id);
  const proof = a.negative_property_status === "unsat";
  $("network-status").replaceChildren();
  for (const [heading, text, style] of [
    [
      proof ? "Nonoverlap proved" : "Nonoverlap not proved",
      proof
        ? "Abstract negative-property query: UNSAT"
        : "Abstract SAT; may not be a concrete failure",
      proof ? "proof" : "",
    ],
    [
      `${c.nonoverlap_failures} overlap failures`,
      `${c.cases} concrete input cases`,
      c.nonoverlap_failures ? "error" : "",
    ],
    [
      `${c.error_target_exceedances} accuracy failures`,
      "Observed error-target exceedances",
      c.error_target_exceedances ? "error" : "",
    ],
  ]) {
    const p = document.createElement("p");
    p.className = "status-line " + style;
    const strong = document.createElement("strong");
    strong.textContent = heading;
    p.append(strong, document.createTextNode(text));
    $("network-status").append(p);
  }
  $("error-witness").disabled = !c.first_error_witness;
  $("overlap-witness").disabled = !c.first_nonoverlap_witness;
}
function loadCase(id, preferredStage = 0) {
  if (!ready || !data || !net) return;
  if (!Number.isInteger(id) || id < 0 || id >= data.inputs.length) {
    dirtyCase();
    $("case").setAttribute("aria-invalid", "true");
    $("case-error").textContent = "Choose a whole-number case from 1 to 3,074.";
    return;
  }
  stop();
  item = data.inputs[id];
  result = trace(net, item);
  stage = Number.isInteger(preferredStage)
    ? Math.max(0, Math.min(net.gates.length, preferredStage))
    : 0;
  caseReady = true;
  $("keep-case").hidden = true;
  for (const e of document.querySelectorAll(".case-output")) e.hidden = false;
  for (const id of ["play", "reset", "stage", "export", "csv"])
    $(id).disabled = false;
  $("stage").replaceChildren(
    ...Array.from(
      { length: net.gates.length + 1 },
      (_, i) => new Option(i ? `After gate ${i}` : "Input", String(i)),
    ),
  );
  $("case").value = id + 1;
  $("case").removeAttribute("aria-invalid");
  $("case-error").textContent = "";
  $("case-label").textContent =
    `Case ${id + 1} · ${item.stratum.replaceAll("_", " ")}`;
  $("case-verdict").textContent =
    `${result.nonoverlap ? "Nonoverlap holds on this input." : "Nonoverlap fails on this input."} ${result.target_exceeded ? "The accuracy target is exceeded." : result.relative_error === null ? "Exact sum is zero: relative error is undefined." : "The accuracy target is not exceeded on this input."}`;
  $("absolute").textContent = result.absolute_error;
  $("relative").textContent =
    result.relative_error ?? "Undefined (exact sum zero)";
  $("input-hex").textContent = item.inputs
    .map((v, i) => names[i] + " = " + v)
    .join(" · ");
  $("trace-table").replaceChildren(
    ...result.stages.map((w, i) => {
      const tr = document.createElement("tr");
      for (const value of [String(i), ...w.map((v) => v.toPrecision(17))]) {
        const td = document.createElement("td");
        td.textContent = value;
        tr.append(td);
      }
      return tr;
    }),
  );
  renderStage();
}
function chooseNetwork(preferredCase, preferredStage = 0) {
  if (!ready || !data) return;
  stop();
  net = data.networks.find((n) => n.id === $("network").value);
  setStatus();
  const c = data.concrete.find((x) => x.network === net.id);
  loadCase(
    Number.isInteger(preferredCase) &&
      preferredCase >= 0 &&
      preferredCase < data.inputs.length
      ? preferredCase
      : (c.first_error_witness?.case ?? c.first_nonoverlap_witness?.case ?? 0),
    preferredStage,
  );
}
function renderStage() {
  if (!ready || !caseReady || !result) return;
  $("stage").value = String(stage);
  $("stage-label").textContent = `Stage ${stage} / ${net.gates.length}`;
  $("stage-description").textContent = stage
    ? `Gate ${stage}: TwoSum(${names[net.gates[stage - 1][0]]}, ${names[net.gates[stage - 1][1]]}). Rounded sum stays on the first wire; its residual stays on the second.`
    : "Inputs loaded. Each gate preserves the exact sum across its two wires.";
  $("back").disabled = stage === 0;
  $("next").disabled = stage === net.gates.length;
  $("wire-values").replaceChildren(
    ...result.stages[stage].map((v, i) => {
      const p = document.createElement("p");
      const s = document.createElement("span");
      s.textContent = names[i];
      p.append(s, document.createTextNode(v.toPrecision(17)));
      return p;
    }),
  );
  const svg = $("diagram"),
    width = Math.max(240, svg.clientWidth);
  svg.setAttribute("viewBox", `0 0 ${width} 340`);
  svg.replaceChildren(
    svgNode(
      "title",
      { id: "diagram-title" },
      label(net) + " accumulation circuit",
    ),
    svgNode(
      "desc",
      { id: "diagram-desc" },
      `Stage ${stage} of ${net.gates.length}. Four wires, each gate applies TwoSum. The stage table lists the values. Final outputs retain a and b.`,
    ),
  );
  const left = 45,
    right = width - 35,
    y = (i) => 65 + i * 65,
    x = (i) => left + ((right - left) * (i + 1)) / (net.gates.length + 1);
  for (let i = 0; i < 4; i++) {
    svg.append(
      svgNode("line", {
        x1: left,
        y1: y(i),
        x2: right,
        y2: y(i),
        stroke: "#cba9bb",
        "stroke-width": 1.5,
      }),
      svgNode("text", { x: 15, y: y(i) + 5 }, names[i]),
    );
  }
  net.gates.forEach(([a, b], i) => {
    const color = i < stage ? "#ffd084" : "#a98ca4";
    svg.append(
      svgNode("line", {
        x1: x(i),
        x2: x(i),
        y1: y(a),
        y2: y(b),
        stroke: color,
        "stroke-width": i === stage - 1 ? 4 : 2,
      }),
    );
    for (const w of [a, b]) {
      svg.append(
        svgNode("circle", {
          cx: x(i),
          cy: y(w),
          r: 7,
          fill: "#3a263e",
          stroke: color,
          "stroke-width": 2,
        }),
        svgNode("path", {
          d: `M${x(i) - 4},${y(w)}h8m-4,-4v8`,
          stroke: color,
          "stroke-width": 1,
        }),
      );
    }
    svg.append(
      svgNode(
        "text",
        { x: x(i), y: 320, "text-anchor": "middle" },
        String(i + 1),
      ),
    );
  });
  syncLink();
}
function download(name, body, type) {
  if (!ready || !caseReady || !result) return;
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function lock(yes) {
  for (const id of [
    "network",
    "case",
    "load-case",
    "play",
    "reset",
    "stage",
    "back",
    "next",
    "export",
    "csv",
    "error-witness",
    "overlap-witness",
  ])
    $(id).disabled = yes;
}
function syncLink() {
  if (!ready || !caseReady || !item) return;
  const q = new URLSearchParams({
    network: net.id,
    case: String(item.id + 1),
    stage: String(stage),
  });
  history.replaceState(null, "", location.pathname + "?" + q + location.hash);
}
function dirtyCase() {
  if (!ready || !item) return;
  stop();
  caseReady = false;
  for (const e of document.querySelectorAll(".case-output")) e.hidden = true;
  for (const id of ["play", "reset", "stage", "back", "next", "export", "csv"])
    $(id).disabled = true;
  $("keep-case").hidden = false;
  $("case-error").textContent =
    "Input changed. Load it or keep the loaded input before reviewing or exporting.";
}
async function load() {
  const token = ++loadEpoch;
  const previous =
    ready && item ? { network: net.id, case: item.id, stage } : null;
  ready = false;
  caseReady = false;
  result = null;
  stop();
  lock(true);
  $("keep-case").hidden = true;
  $("network-status").replaceChildren();
  for (const e of document.querySelectorAll(".case-output")) e.hidden = true;
  $("loading").textContent = "Loading and verifying saved evidence…";
  $("retry").hidden = true;
  try {
    const response = await fetch("./data.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const bytes = await response.arrayBuffer();
    const actual = [
      ...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    ]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("");
    if (actual !== evidenceHash)
      throw Error("Saved evidence hash does not match");
    const incoming = JSON.parse(new TextDecoder().decode(bytes));
    if (incoming.inputs.length !== 3074 || incoming.networks.length !== 14)
      throw new Error("Unexpected evidence shape");
    if (token !== loadEpoch) return;
    data = incoming;
    $("network").replaceChildren(
      ...data.networks.map((n) => new Option(label(n), n.id)),
    );
    const q = new URLSearchParams(location.search),
      network = previous?.network || q.get("network");
    $("network").value = data.networks.some((n) => n.id === network)
      ? network
      : "ddadd-delete-1";
    ready = true;
    lock(false);
    const chosenCase =
      previous?.case ?? (q.has("case") ? Number(q.get("case")) - 1 : undefined);
    const chosenStage =
      previous?.stage ?? (q.has("stage") ? Number(q.get("stage")) : 0);
    chooseNetwork(chosenCase, chosenStage);
    $("loading").textContent =
      "Saved records verified. Every gate replays full binary64 TwoSum; exact errors use integer arithmetic.";
  } catch (error) {
    if (token !== loadEpoch) return;
    data = null;
    result = null;
    ready = false;
    caseReady = false;
    stop();
    lock(true);
    $("loading").textContent =
      "Evidence could not load. " +
      error.message +
      ". Retry to restore the desk.";
    $("retry").hidden = false;
  }
}
$("network").addEventListener("change", () => chooseNetwork());
$("case").addEventListener("input", dirtyCase);
$("keep-case").addEventListener("click", () => {
  if (ready && item) loadCase(item.id, stage);
});
$("stage").addEventListener("change", () => {
  if (!ready || !caseReady) return;
  stop();
  stage = Number($("stage").value);
  renderStage();
});
$("load-case").addEventListener("click", () =>
  loadCase(Number($("case").value) - 1),
);
$("case").addEventListener("keydown", (e) => {
  if (e.key === "Enter") loadCase(Number($("case").value) - 1);
});
for (const [id, field] of [
  ["error-witness", "first_error_witness"],
  ["overlap-witness", "first_nonoverlap_witness"],
])
  $(id).addEventListener("click", () => {
    if (!ready || !data || !net) return;
    const c = data.concrete.find((x) => x.network === net.id);
    if (c[field]) loadCase(c[field].case);
  });
$("back").addEventListener("click", () => {
  if (!ready || !caseReady || !result) return;
  stop();
  stage = Math.max(0, stage - 1);
  renderStage();
});
$("next").addEventListener("click", () => {
  if (!ready || !caseReady || !result) return;
  stop();
  stage = Math.min(net.gates.length, stage + 1);
  renderStage();
});
$("reset").addEventListener("click", () => {
  if (!ready || !caseReady || !result) return;
  stop();
  stage = 0;
  renderStage();
});
$("play").addEventListener("click", () => {
  if (!ready || !caseReady || !result) return;
  if (timer) {
    stop();
    return;
  }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    stage = net.gates.length;
    renderStage();
    return;
  }
  if (stage === net.gates.length) stage = 0;
  $("play").textContent = "Pause";
  timer = setInterval(() => {
    stage++;
    renderStage();
    if (stage === net.gates.length) stop();
  }, 650);
});
new IntersectionObserver(
  (entries) => {
    if (entries.some((e) => !e.isIntersecting)) stop();
  },
  { threshold: 0 },
).observe(document.querySelector(".circuit"));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
window.addEventListener("resize", () => {
  if (ready && caseReady && result) renderStage();
});
$("retry").addEventListener("click", async () => {
  await load();
  if (ready && caseReady) $("case-label").focus();
});
matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", stop);
$("notes").addEventListener("focus", stop);
try {
  $("notes").value = localStorage.getItem("rounding-room-notes") || "";
} catch {
  $("notes-status").textContent = "Browser storage is unavailable.";
}
function saveNotes() {
  try {
    localStorage.setItem("rounding-room-notes", $("notes").value);
    $("notes-status").textContent = "Notes saved locally.";
  } catch {
    $("notes-status").textContent =
      "Storage unavailable; export to retain notes.";
  }
}
$("notes").addEventListener("input", saveNotes);
$("clear").addEventListener("click", () => {
  clearedNotes = $("notes").value;
  $("notes").value = "";
  $("undo").disabled = false;
  saveNotes();
  $("notes").focus();
});
$("undo").addEventListener("click", () => {
  if (clearedNotes === null) return;
  $("notes").value = clearedNotes;
  clearedNotes = null;
  $("undo").disabled = true;
  saveNotes();
  $("notes").focus();
});
$("export").addEventListener("click", () => {
  if (ready && caseReady && result)
    download(
      "rounding-room-review.json",
      JSON.stringify(
        {
          network: net,
          input: item,
          abstract: data.abstract.find((x) => x.network === net.id),
          concrete_summary: data.concrete.find((x) => x.network === net.id),
          replay: result,
          selected_stage: stage,
          review_url: location.href,
          notes: $("notes").value,
          scope:
            "Full TwoSum semantics. Sample pass is not correctness; abstract SAT is not a concrete failure.",
        },
        null,
        2,
      ) + "\n",
      "application/json",
    );
});
$("csv").addEventListener("click", () => {
  if (ready && caseReady && result)
    download(
      "rounding-room-trace.csv",
      "stage,a,b,c,d\n" +
        result.stages
          .map((w, i) => [i, ...w.map((v) => v.toPrecision(17))].join(","))
          .join("\n") +
        "\n",
      "text/csv",
    );
});
load();
