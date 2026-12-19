import { forecast, type Profile } from "./engine";
self.onmessage = ({
  data: { p, first, last },
}: MessageEvent<{ p: Profile; first: number; last: number }>) => {
  const rows = [];
  for (let year = first; year <= last; year++) {
    const dates = Array.from(
      { length: 12 },
      (_, m) => year + "-" + String(m + 1).padStart(2, "0") + "-15",
    ).filter((d) => d >= p.date);
    if (year === first && !dates.includes(p.date)) dates.unshift(p.date);
    const samples = dates.map((d) => forecast(d, p).scores);
    rows.push(
      Array.from(
        { length: 6 },
        (_, i) =>
          Math.round(
            (samples.reduce((s, r) => s + r[i], 0) * 10) / samples.length,
          ) / 10,
      ),
    );
  }
  self.postMessage(rows);
};
