export function fromHex(text) {
  const m = /^(-?)0x([0-9a-f]+)\.([0-9a-f]+)p([+-]?\d+)$/i.exec(text);
  if (!m) throw new Error("Invalid saved hexadecimal float");
  return (
    (m[1] ? -1 : 1) *
    Number(BigInt("0x" + m[2] + m[3])) *
    2 ** (Number(m[4]) - 4 * m[3].length)
  );
}
export function units(value) {
  if (!Number.isFinite(value)) throw new Error("Nonfinite arithmetic");
  if (value === 0) return 0n;
  const view = new DataView(new ArrayBuffer(8));
  view.setFloat64(0, value);
  const bits = view.getBigUint64(0),
    negative = bits >> 63n;
  const exponent = Number((bits >> 52n) & 2047n);
  let mantissa = bits & ((1n << 52n) - 1n);
  if (exponent) mantissa += 1n << 52n;
  const shift = (exponent ? exponent - 1075 : -1074) + 256;
  if (shift < 0)
    throw new Error("Value outside this corpus exact-integer scale");
  const n = mantissa << BigInt(shift);
  return negative ? -n : n;
}
function gcd(a, b) {
  while (b) [a, b] = [b, a % b];
  return a;
}
export function rational(n, d) {
  if (!n) return "0";
  const sign = n < 0n ? "-" : "";
  n = n < 0n ? -n : n;
  const g = gcd(n, d);
  n /= g;
  d /= g;
  return sign + String(n) + (d === 1n ? "" : "/" + d);
}
export function trace(net, item) {
  const wires = item.inputs.map(fromHex),
    stages = [wires.slice()];
  const exact = wires.reduce((s, x) => s + units(x), 0n);
  for (const [a, b] of net.gates) {
    const x = wires[a],
      y = wires[b],
      s = x + y,
      xe = s - y,
      ye = s - xe,
      dx = x - xe,
      dy = y - ye,
      e = dx + dy;
    if (units(x) + units(y) !== units(s) + units(e))
      throw new Error("TwoSum conservation failed");
    wires[a] = s;
    wires[b] = e;
    stages.push(wires.slice());
  }
  let error = units(wires[0]) + units(wires[1]) - exact;
  if (error < 0n) error = -error;
  const magnitude = exact < 0n ? -exact : exact;
  return {
    stages,
    outputs: wires,
    nonoverlap: wires[0] + wires[1] === wires[0],
    absolute_error: rational(error, 1n << 256n),
    relative_error: exact ? rational(error, magnitude) : null,
    target_exceeded:
      !!exact &&
      error << BigInt(net.family === "ddadd" ? 156 : 157) >
        magnitude * ((1n << 52n) + 1n),
    exact_sum: rational(exact, 1n << 256n),
  };
}
