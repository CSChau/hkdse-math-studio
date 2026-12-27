import React, { useMemo } from 'react';
import type {
  GraphDiagramSpec,
  NumberLineDiagramSpec,
  StraightLineDiagramSpec,
} from '../types';
import { MathExpression } from './MathText';
import { ParabolaDiagram } from './ParabolaDiagram';

const StraightLineDiagram: React.FC<{ diagram: StraightLineDiagramSpec }> = ({ diagram }) => {
  const { lines, equationBadgeLatex, hideNumericTicks = false, points, shadePolygon } = diagram;
  const width = 340;
  const height = 225;
  const padX = 36;
  const padY = 26;

  const geometry = useMemo(() => {
    const keyXs: number[] = [0];
    const keyYs: number[] = [0];

    for (const line of lines) {
      if (Math.abs(line.A) > 1e-6) keyXs.push(-line.C / line.A);
      if (Math.abs(line.B) > 1e-6) keyYs.push(-line.C / line.B);
    }
    if (points) {
      for (const p of points) {
        keyXs.push(p.x);
        keyYs.push(p.y);
      }
    }
    if (shadePolygon) {
      for (const [px, py] of shadePolygon) {
        keyXs.push(px);
        keyYs.push(py);
      }
    }

    const rawMinX = Math.min(...keyXs);
    const rawMaxX = Math.max(...keyXs);
    const spanX = Math.max(4.5, rawMaxX - rawMinX);
    const xMin = Math.min(rawMinX - spanX * 0.35, -1.8);
    const xMax = Math.max(rawMaxX + spanX * 0.35, 1.8);

    const rawMinY = Math.min(...keyYs);
    const rawMaxY = Math.max(...keyYs);
    const spanY = Math.max(4.5, rawMaxY - rawMinY);
    const yMin = Math.min(rawMinY - spanY * 0.35, -1.8);
    const yMax = Math.max(rawMaxY + spanY * 0.35, 1.8);

    const toSvgX = (x: number) => padX + ((x - xMin) / (xMax - xMin)) * (width - 2 * padX);
    const toSvgY = (y: number) =>
      height - padY - ((y - yMin) / (yMax - yMin)) * (height - 2 * padY);

    // Clip each line Ax + By + C = 0 cleanly to the plotting box [xMin, xMax] x [yMin, yMax]
    const clippedLines = lines.map((line, idx) => {
      const candidates: Array<[number, number]> = [];
      const addIfInside = (x: number, y: number) => {
        const eps = 1e-4;
        if (x >= xMin - eps && x <= xMax + eps && y >= yMin - eps && y <= yMax + eps) {
          if (!candidates.some(([cx, cy]) => Math.hypot(cx - x, cy - y) < 1e-3)) {
            candidates.push([x, y]);
          }
        }
      };

      if (Math.abs(line.B) > 1e-6) {
        addIfInside(xMin, (-line.C - line.A * xMin) / line.B);
        addIfInside(xMax, (-line.C - line.A * xMax) / line.B);
      }
      if (Math.abs(line.A) > 1e-6) {
        addIfInside((-line.C - line.B * yMin) / line.A, yMin);
        addIfInside((-line.C - line.B * yMax) / line.A, yMax);
      }

      const p1 = candidates[0] ?? [xMin, 0];
      const p2 = candidates[1] ?? [xMax, 0];
      // Order left-to-right for cleaner label placement
      const [start, end] = p1[0] <= p2[0] ? [p1, p2] : [p2, p1];

      return {
        x1: toSvgX(start[0]),
        y1: toSvgY(start[1]),
        x2: toSvgX(end[0]),
        y2: toSvgY(end[1]),
        color: line.color ?? (idx === 0 ? '#0369A1' : '#D97706'),
        label: line.label,
        dashed: line.dashed ?? false,
      };
    });

    return {
      clippedLines,
      originX: toSvgX(0),
      originY: toSvgY(0),
      toSvgX,
      toSvgY,
    };
  }, [lines, points, shadePolygon]);

  const { clippedLines, originX, originY, toSvgX, toSvgY } = geometry;
  const axisX = Math.max(padX, Math.min(width - padX, originX));
  const axisY = Math.max(padY, Math.min(height - padY, originY));

  return (
    <div
      className="my-4 flex flex-col items-center rounded-2xl border border-[#E4E1D9] bg-[#FBFBF9] p-3 sm:p-4"
      aria-label="Straight line coordinate graph diagram"
    >
      {equationBadgeLatex && (
        <div className="mb-1.5 inline-flex items-center rounded-lg border border-[#E4E1D9] bg-white px-2.5 py-1 text-xs font-semibold text-[#16202A] shadow-2xs">
          <MathExpression latex={equationBadgeLatex} />
        </div>
      )}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full max-w-[360px] select-none"
        role="img"
        aria-label={equationBadgeLatex ? `Graph of ${equationBadgeLatex}` : 'Straight line graph'}
      >
        <defs>
          <marker
            id="dse-line-axis-arrow"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#475569" />
          </marker>
        </defs>

        {/* Optional shaded triangle bounded by line & axes */}
        {shadePolygon && shadePolygon.length >= 3 && (
          <polygon
            points={shadePolygon
              .map(([px, py]) => `${toSvgX(px).toFixed(1)},${toSvgY(py).toFixed(1)}`)
              .join(' ')}
            fill="#0369A1"
            fillOpacity="0.14"
            stroke="#0369A1"
            strokeWidth="1.1"
            strokeDasharray="3 3"
          />
        )}

        {/* X-Axis */}
        <line
          x1={padX - 10}
          y1={axisY}
          x2={width - padX + 12}
          y2={axisY}
          stroke="#475569"
          strokeWidth="1.4"
          markerEnd="url(#dse-line-axis-arrow)"
        />
        <text
          x={width - padX + 16}
          y={axisY + 4}
          fill="#16202A"
          fontSize="12"
          fontStyle="italic"
          fontFamily="Georgia, serif"
        >
          x
        </text>

        {/* Y-Axis */}
        <line
          x1={axisX}
          y1={height - padY + 10}
          x2={axisX}
          y2={padY - 12}
          stroke="#475569"
          strokeWidth="1.4"
          markerEnd="url(#dse-line-axis-arrow)"
        />
        <text
          x={axisX - 12}
          y={padY - 12}
          fill="#16202A"
          fontSize="12"
          fontStyle="italic"
          fontFamily="Georgia, serif"
        >
          y
        </text>

        {/* Origin O */}
        <text
          x={axisX - 13}
          y={axisY + 14}
          fill="#475569"
          fontSize="11"
          fontStyle="italic"
          fontFamily="Georgia, serif"
        >
          O
        </text>

        {/* Straight lines */}
        {clippedLines.map((ln, idx) => (
          <g key={idx}>
            <line
              x1={ln.x1}
              y1={ln.y1}
              x2={ln.x2}
              y2={ln.y2}
              stroke={ln.color}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeDasharray={ln.dashed ? '5 4' : undefined}
            />
            {ln.label && (
              <text
                x={Math.min(width - 28, Math.max(24, ln.x2 + (ln.x2 > width - 60 ? -20 : 6)))}
                y={Math.min(height - 14, Math.max(20, ln.y2 + (ln.y2 < 40 ? 14 : -6)))}
                fill={ln.color}
                fontSize="11.5"
                fontWeight="700"
                fontStyle="italic"
                fontFamily="Georgia, serif"
              >
                {ln.label}
              </text>
            )}
          </g>
        ))}

        {/* Optional highlighted points */}
        {!hideNumericTicks &&
          points?.map((pt, idx) => {
            const sx = toSvgX(pt.x);
            const sy = toSvgY(pt.y);
            return (
              <g key={idx}>
                <circle
                  cx={sx}
                  cy={sy}
                  r="3.8"
                  fill={pt.color ?? '#0F766E'}
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                />
                <text
                  x={sx + (pt.x >= 0 ? 6 : -6)}
                  y={sy + (pt.y >= 0 ? -8 : 14)}
                  textAnchor={pt.x >= 0 ? 'start' : 'end'}
                  fill="#16202A"
                  fontSize="11"
                  fontWeight="700"
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
      </svg>
    </div>
  );
};

const NumberLineDiagram: React.FC<{ diagram: NumberLineDiagramSpec }> = ({ diagram }) => {
  const { rays, interval, captionLatex } = diagram;
  const width = 340;
  const height = 104;
  const padX = 28;
  const lineY = 58;

  const { minTick, maxTick, ticks, toSvgX } = useMemo(() => {
    const vals: number[] = [0];
    if (rays) {
      for (const r of rays) vals.push(r.bound);
    }
    if (interval) {
      vals.push(interval.left, interval.right);
    }
    const lo = Math.floor(Math.min(...vals)) - 2;
    const hi = Math.ceil(Math.max(...vals)) + 2;
    const step = hi - lo > 10 ? 2 : 1;
    const tickList: number[] = [];
    for (let t = lo; t <= hi; t += step) tickList.push(t);

    return {
      minTick: lo,
      maxTick: hi,
      ticks: tickList,
      toSvgX: (v: number) => padX + ((v - lo) / Math.max(1, hi - lo)) * (width - 2 * padX),
    };
  }, [rays, interval]);

  const leftEdge = padX - 8;
  const rightEdge = width - padX + 8;

  return (
    <div
      className="my-4 flex flex-col items-center rounded-2xl border border-[#E4E1D9] bg-[#FBFBF9] p-3 sm:p-4"
      aria-label="Linear inequality number line diagram"
    >
      {captionLatex && (
        <div className="mb-1 inline-flex items-center rounded-lg border border-[#E4E1D9] bg-white px-2.5 py-0.5 text-xs font-semibold text-[#16202A]">
          <MathExpression latex={captionLatex} />
        </div>
      )}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full max-w-[360px] select-none"
        role="img"
        aria-label={`Number line from ${minTick} to ${maxTick}`}
      >
        <defs>
          <marker
            id="dse-nl-arrow-right"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#475569" />
          </marker>
          <marker
            id="dse-nl-sol-arrow"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#7C3AED" />
          </marker>
        </defs>

        {/* Base number line */}
        <line
          x1={leftEdge}
          y1={lineY}
          x2={rightEdge}
          y2={lineY}
          stroke="#475569"
          strokeWidth="1.5"
          markerEnd="url(#dse-nl-arrow-right)"
        />

        {/* Tick marks & integer labels */}
        {ticks.map((v) => {
          const sx = toSvgX(v);
          return (
            <g key={v}>
              <line x1={sx} y1={lineY - 4} x2={sx} y2={lineY + 4} stroke="#64748B" strokeWidth="1.2" />
              <text
                x={sx}
                y={lineY + 19}
                textAnchor="middle"
                fill={v === 0 ? '#16202A' : '#475569'}
                fontSize="11"
                fontWeight={v === 0 ? '700' : '500'}
              >
                {v}
              </text>
            </g>
          );
        })}

        {/* Bounded Interval (Compound AND) */}
        {interval && (
          <g>
            <line
              x1={toSvgX(interval.left)}
              y1={lineY - 18}
              x2={toSvgX(interval.right)}
              y2={lineY - 18}
              stroke="#7C3AED"
              strokeWidth="3"
            />
            <line
              x1={toSvgX(interval.left)}
              y1={lineY}
              x2={toSvgX(interval.left)}
              y2={lineY - 18}
              stroke="#7C3AED"
              strokeWidth="1.5"
              strokeDasharray="2 2"
            />
            <line
              x1={toSvgX(interval.right)}
              y1={lineY}
              x2={toSvgX(interval.right)}
              y2={lineY - 18}
              stroke="#7C3AED"
              strokeWidth="1.5"
              strokeDasharray="2 2"
            />
            <circle
              cx={toSvgX(interval.left)}
              cy={lineY - 18}
              r="5"
              fill={interval.leftInclusive ? '#7C3AED' : '#FFFFFF'}
              stroke="#7C3AED"
              strokeWidth="2.2"
            />
            <circle
              cx={toSvgX(interval.right)}
              cy={lineY - 18}
              r="5"
              fill={interval.rightInclusive ? '#7C3AED' : '#FFFFFF'}
              stroke="#7C3AED"
              strokeWidth="2.2"
            />
            <text
              x={toSvgX(interval.left)}
              y={lineY - 28}
              textAnchor="middle"
              fill="#5B21B6"
              fontSize="10.5"
              fontWeight="700"
            >
              {interval.left}
            </text>
            <text
              x={toSvgX(interval.right)}
              y={lineY - 28}
              textAnchor="middle"
              fill="#5B21B6"
              fontSize="10.5"
              fontWeight="700"
            >
              {interval.right}
            </text>
          </g>
        )}

        {/* Solution Rays (Single or Compound OR) */}
        {rays?.map((ray, idx) => {
          const sx = toSvgX(ray.bound);
          const rayY = lineY - 18;
          const endX = ray.dir === 'right' ? rightEdge - 4 : leftEdge + 4;
          return (
            <g key={idx}>
              <line
                x1={sx}
                y1={lineY}
                x2={sx}
                y2={rayY}
                stroke="#7C3AED"
                strokeWidth="1.5"
                strokeDasharray="2 2"
              />
              <line
                x1={sx}
                y1={rayY}
                x2={endX}
                y2={rayY}
                stroke="#7C3AED"
                strokeWidth="3"
                markerEnd="url(#dse-nl-sol-arrow)"
              />
              <circle
                cx={sx}
                cy={rayY}
                r="5"
                fill={ray.inclusive ? '#7C3AED' : '#FFFFFF'}
                stroke="#7C3AED"
                strokeWidth="2.2"
              />
              <text
                x={sx}
                y={rayY - 10}
                textAnchor="middle"
                fill="#5B21B6"
                fontSize="10.5"
                fontWeight="700"
              >
                {ray.bound}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

interface QuestionDiagramProps {
  diagram: GraphDiagramSpec;
}

export const QuestionDiagram: React.FC<QuestionDiagramProps> = ({ diagram }) => {
  if (diagram.kind === 'quadratic_parabola') {
    return <ParabolaDiagram diagram={diagram} />;
  }
  if (diagram.kind === 'straight_line') {
    return <StraightLineDiagram diagram={diagram} />;
  }
  return <NumberLineDiagram diagram={diagram} />;
};
