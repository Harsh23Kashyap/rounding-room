import { trace } from "./engine.js";
const $ = (id) => document.getElementById(id);
let data,
  net,
  item,
  result,
  stage = 0,
  timer = null;
const names = ["a", "b", "c", "d"];
function stop() {
  if (timer) clearInterval(timer);
  timer = null;
  $("play").textContent = "Play once";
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
function loadCase(id) {
  if (!Number.isInteger(id) || id < 0 || id >= data.inputs.length) {
    $("case-error").textContent = "Choose a whole-number case from 1 to 3,074.";
    return;
  }
  stop();
  item = data.inputs[id];
  result = trace(net, item);
  stage = 0;
  $("case").value = id + 1;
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
function chooseNetwork() {
  stop();
  net = data.networks.find((n) => n.id === $("network").value);
  setStatus();
  const c = data.concrete.find((x) => x.network === net.id);
  loadCase(
    c.first_error_witness?.case ?? c.first_nonoverlap_witness?.case ?? 0,
  );
}
function renderStage() {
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
    width = svg.clientWidth < 500 ? 600 : 840;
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
      svgNode(
        "text",
        { x: right - 2, y: y(i) - 13, "text-anchor": "end" },
        i < 2 ? "retain" : "discard at output",
      ),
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
}
function download(name, body, type) {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function load() {
  $("loading").textContent = "Loading checked evidence…";
  $("retry").hidden = true;
  try {
    const response = await fetch("./data.json");
    if (!response.ok) throw new Error("HTTP " + response.status);
    const incoming = await response.json();
    if (incoming.inputs.length !== 3074 || incoming.networks.length !== 14)
      throw new Error("Unexpected evidence shape");
    data = incoming;
    $("network").replaceChildren(
      ...data.networks.map((n) => new Option(label(n), n.id)),
    );
    $("network").value = "ddadd-delete-1";
    for (const id of [
      "network",
      "case",
      "load-case",
      "play",
      "reset",
      "export",
      "csv",
    ])
      $(id).disabled = false;
    chooseNetwork();
    $("loading").textContent =
      "Checked records loaded. Every displayed gate replays full binary64 TwoSum; exact errors use integer arithmetic.";
  } catch (error) {
    data = null;
    stop();
    for (const id of [
      "network",
      "case",
      "load-case",
      "play",
      "reset",
      "back",
      "next",
      "export",
      "csv",
      "error-witness",
      "overlap-witness",
    ])
      $(id).disabled = true;
    $("loading").textContent =
      "Evidence could not load. " +
      error.message +
      ". Retry to restore the desk.";
    $("retry").hidden = false;
  }
}
$("network").addEventListener("change", chooseNetwork);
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
    const c = data.concrete.find((x) => x.network === net.id);
    if (c[field]) loadCase(c[field].case);
  });
$("back").addEventListener("click", () => {
  stop();
  stage = Math.max(0, stage - 1);
  renderStage();
});
$("next").addEventListener("click", () => {
  stop();
  stage = Math.min(net.gates.length, stage + 1);
  renderStage();
});
$("reset").addEventListener("click", () => {
  stop();
  stage = 0;
  renderStage();
});
$("play").addEventListener("click", () => {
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
  if (result) renderStage();
});
$("retry").addEventListener("click", load);
try {
  $("notes").value = localStorage.getItem("rounding-room-notes") || "";
} catch {
  $("notes-status").textContent = "Browser storage is unavailable.";
}
$("notes").addEventListener("input", () => {
  try {
    localStorage.setItem("rounding-room-notes", $("notes").value);
    $("notes-status").textContent = "Notes saved locally.";
  } catch {
    $("notes-status").textContent =
      "Storage unavailable; export to retain notes.";
  }
});
$("clear").addEventListener("click", () => {
  $("notes").value = "";
  try {
    localStorage.removeItem("rounding-room-notes");
  } catch {}
  $("notes-status").textContent = "Notes cleared.";
});
$("export").addEventListener("click", () => {
  if (data)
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
  if (result)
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
