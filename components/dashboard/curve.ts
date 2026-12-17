// Monotone cubic segments keep the curves within the actual range of each interval.
export function curve(values: number[], width: number, height: number, limit: number) {
  const step = width / Math.max(values.length - 1, 1);
  const y = values.map((v) => height * (1 - v / limit));
  const slopes = y.map((v, i) =>
    i === 0 || i === y.length - 1 || (v - y[i - 1]) * (y[i + 1] - v) <= 0
      ? 0
      : (y[i + 1] - y[i - 1]) / 2,
  );
  return y.reduce(
    (p, v, i) =>
      i === 0
        ? 'M0 ' + v
        : p +
          ' C' +
          (i - 2 / 3) * step +
          ' ' +
          (y[i - 1] + slopes[i - 1] / 3) +
          ' ' +
          (i - 1 / 3) * step +
          ' ' +
          (v - slopes[i] / 3) +
          ' ' +
          i * step +
          ' ' +
          v,
    '',
  );
}
