import { useEffect, useState } from "react";
const COLORS = { low: "#2E8B57", medium: "#D9930D", high: "#C7372F" };
export const LABEL = { low: "Low risk", medium: "Medium risk", high: "High risk" };

export default function Gauge({ score, level }) {
  const [v, setV] = useState(0);
  useEffect(() => { const t = setTimeout(() => setV(score), 80); return () => clearTimeout(t); }, [score]);
  const angle = -90 + (v / 100) * 180;
  const arc = (a, b, c) => {
    const p = (d) => [110 + 90 * Math.cos((Math.PI * (180 + d)) / 180), 110 + 90 * Math.sin((Math.PI * (180 + d)) / 180)];
    const [x1, y1] = p(a), [x2, y2] = p(b);
    return <path d={`M${x1} ${y1} A90 90 0 0 1 ${x2} ${y2}`} stroke={c} strokeWidth="18" fill="none" />;
  };
  return (
    <div className="gauge" role="img" aria-label={`${LABEL[level]}, score ${score} out of 100`}>
      <svg viewBox="0 0 220 128">
        {arc(0, 59, COLORS.low)}{arc(61, 119, COLORS.medium)}{arc(121, 180, COLORS.high)}
        <g className="needle" style={{ transform: `rotate(${angle}deg)`, transformOrigin: "110px 110px" }}>
          <path d="M110 110 106 34h8Z" fill="#101828" /><circle cx="110" cy="110" r="9" fill="#101828" />
        </g>
      </svg>
      <div className="gauge-num">{score}<small>/100</small></div>
      <div className={`badge ${level}`}>{LABEL[level]}</div>
    </div>
  );
}
