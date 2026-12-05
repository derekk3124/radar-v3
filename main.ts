import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
for (const name of readdirSync('/input')) {
  const list = [];
  const rows = [];
  for (const g of JSON.parse(readFileSync('/input/' + name)).games) {
    const y = g.daily_visits.filter(Boolean).map(Math.log);
    if (y.some((a, i) => a - y[i - 1] > 1.5)) continue;
    const n = y.length;
    const s = n ** 3 / 12;
    const r = y.reduce((a, b, i) => a + (i - (n - 1) / 2) * b, 0) / s;
    if (g.daily_visits[0]) list.push(r);
    if (g.visits < 25000 && (n > 5 || y[0] < 7)) rows.push([g, y.reduce((a, b) => a + b, 0) / n + r * (n - 1) / 2, s, r]);
  }
  const d = list.sort((a, b) => a - b)[list.length >> 1];
  writeFileSync('/output/' + name.slice(0, -3) + '.out', JSON.stringify(rows
    .map(([g, u, s, r]) => {
      const q = 1 / (1 + (g.visits / g.favorites / g.avg_session_min) ** 2 / 7);
      const a = (s < 15 ? 5 * (q - 1) + 45 * d : 0) + s * (r - 1.5 * d - 0.04);
      const b = u + g.visits / 8e4 - 8 + 10 * d + (s < 15 ? 0.15 + 1.5 * d : r - d) * (3 + 10 * q);
      return [0.5 ** a + 0.5 ** (5 * b), g.id];
    })
    .sort((a, b) => a[0] - b[0])
    .filter((a, i) => d > -0.016 && i < 10 && (i < 2 || i < 3.5 + 250 * d || a[0] < 0.5))
    .map((a) => a[1])));
}
