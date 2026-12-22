import { useMemo } from 'react'

/** Dotted print-screen masthead: blue dots shrink toward the middle, rose dots grow to the right edge. */
export default function Halftone({ width, height }: { width: number; height: number }) {
  const [blue, rose] = useMemo(() => {
    const out = ['', '']
    const dot = (x: number, y: number, r: number) => `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(2 * r).toFixed(2)} 0a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0-${(2 * r).toFixed(2)} 0`
    for (let row = 0, y = 0; y <= height + 4; row++, y += 6.2) {
      for (let x = row % 2 ? 3.55 : 0; x <= width + 4; x += 7.1) {
        const t = x / width
        if (t < 0.5) { const r = 2.6 * (1 - t / 0.5); if (r > 0.25) out[0] += dot(x, y, r) }
        else if (t > 0.58) { const r = 0.4 + 2.2 * ((t - 0.58) / 0.42); out[1] += dot(x, y, r) }
      }
    }
    return out
  }, [width, height])
  return <svg className="halftone" viewBox={`0 0 ${width} ${height}`} height={height} preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d={blue} fill="#afc6ec" /><path d={rose} fill="#e9b9c9" /></svg>
}
