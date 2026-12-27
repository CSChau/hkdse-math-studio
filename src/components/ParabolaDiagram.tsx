import React, { useMemo } from 'react';
import type { QuadraticParabolaDiagramSpec } from '../types';
import { MathExpression } from './MathText';

interface ParabolaDiagramProps {
  diagram: QuadraticParabolaDiagramSpec;
}

/**
 * Renders a crisp, HKDSE Paper 2-style coordinate plane and quadratic parabola
 * directly as a responsive inline SVG (100% offline, zero external assets).
 */
export const ParabolaDiagram: React.FC<ParabolaDiagramProps> = ({ diagram }) => {
  const {
    a,
    h,
    k,
    equationLatex,
    hideNumericTicks = false,
    showVertex = false,
    vertexLabel,
    xIntercepts,
    yIntercept,
    horizontalLineY,
    horizontalLinePoints,
    shadeTriangle = false,
  } = diagram;

  const width = 340;
  const height = 225;
  const padX = 34;
  const padY = 26;

  const geometry = useMemo(() => {
    const f = (x: number) => a * (x - h) * (x - h) + k;

    // Collect key x-coordinates to frame the parabola cleanly around origin, vertex, and intercepts
    const keyXs = [0, h];
    if (xIntercepts) keyXs.push(xIntercepts[0], xIntercepts[1]);
    if (horizontalLinePoints) {
      for (const pt of horizontalLinePoints) keyXs.push(pt.x);
    }

    const rawMinX = Math.min(...keyXs);
    const rawMaxX = Math.max(...keyXs);
    const baseSpanX = Math.max(4.5, rawMaxX - rawMinX);
    const xMin = Math.min(rawMinX - baseSpanX * 0.42, -1.6);
    const xMax = Math.max(rawMaxX + baseSpanX * 0.42, 1.6);

    // Sample points along [xMin, xMax] to determine clean y-bounds
    const keyYs = [0, k, f(0)];
    if (yIntercept !== undefined) keyYs.push(yIntercept);
    if (horizontalLineY !== undefined) keyYs.push(horizontalLineY);
    if (horizontalLinePoints) {
      for (const pt of horizontalLinePoints) keyYs.push(pt.y);
    }

    // Add gentle shoulder values so parabola arms look well-proportioned
    const armRadius = Math.max(1.8, (xMax - xMin) * 0.28);
    keyYs.push(f(h - armRadius), f(h + armRadius));

    const rawMinY = Math.min(...keyYs);
    const rawMaxY = Math.max(...keyYs);
    const spanY = Math.max(4, rawMaxY - rawMinY);
    const yMin = rawMinY - spanY * 0.18;
    const yMax = rawMaxY + spanY * 0.18;

    const toSvgX = (x: number) =>
      padX + ((x - xMin) / (xMax - xMin)) * (width - 2 * padX);
    const toSvgY = (y: number) =>
      height - padY - ((y - yMin) / (yMax - yMin)) * (height - 2 * padY);

    // Generate smooth curve polyline clamped cleanly inside the plotting frame
    const pathParts: string[] = [];
    const steps = 120;
    let penDown = false;
    for (let i = 0; i <= steps; i++) {
      const x = xMin + (i / steps) * (xMax - xMin);
      const y = f(x);
      if (y < yMin - spanY * 0.08 || y > yMax + spanY * 0.08) {
        penDown = false;
        continue;
      }
      const sx = toSvgX(x);
      const sy = toSvgY(y);
      pathParts.push(`${penDown ? 'L' : 'M'}${sx.toFixed(1)},${sy.toFixed(1)}`);
      penDown = true;
    }

    const originX = toSvgX(0);
    const originY = toSvgY(0);

    return {
      pathD: pathParts.join(' '),
      originX,
      originY,
      toSvgX,
      toSvgY,
      xMin,
      xMax,
      yMin,
      yMax,
    };
  }, [a, h, k, xIntercepts, yIntercept, horizontalLineY, horizontalLinePoints]);

  const { pathD, originX, originY, toSvgX, toSvgY } = geometry;
  const axisYClamped = Math.max(padY, Math.min(height - padY, originY));
  const axisXClamped = Math.max(padX, Math.min(width - padX, originX));

  const vx = toSvgX(h);
  const vy = toSvgY(k);

  return (
    <div
      className="my-4 flex flex-col items-center rounded-2xl border border-[#E4E1D9] bg-[#FBFBF9] p-3 sm:p-4"
      aria-label="Quadratic function graph diagram"
    >
      <div className="mb-1.5 inline-flex items-center rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#16202A] border border-[#E4E1D9] shadow-2xs">
        <MathExpression latex={equationLatex} />
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full max-w-[360px] select-none"
        role="img"
        aria-label={`Graph of ${equationLatex}`}
      >
        <defs>
          <marker
            id="dse-axis-arrow"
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

        {/* Subtle shaded triangle ABV for area questions */}
        {shadeTriangle && xIntercepts && (
          <polygon
            points={`${toSvgX(xIntercepts[0]).toFixed(1)},${axisYClamped.toFixed(1)} ${toSvgX(xIntercepts[1]).toFixed(1)},${axisYClamped.toFixed(1)} ${vx.toFixed(1)},${vy.toFixed(1)}`}
            fill="#0F766E"
            fillOpacity="0.14"
            stroke="#0F766E"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
        )}

        {/* X-Axis */}
        <line
          x1={padX - 10}
          y1={axisYClamped}
          x2={width - padX + 12}
          y2={axisYClamped}
          stroke="#475569"
          strokeWidth="1.4"
          markerEnd="url(#dse-axis-arrow)"
        />
        <text
          x={width - padX + 16}
          y={axisYClamped + 4}
          fill="#16202A"
          fontSize="12"
          fontStyle="italic"
          fontFamily="Georgia, serif"
        >
          x
        </text>

        {/* Y-Axis */}
        <line
          x1={axisXClamped}
          y1={height - padY + 10}
          x2={axisXClamped}
          y2={padY - 12}
          stroke="#475569"
          strokeWidth="1.4"
          markerEnd="url(#dse-axis-arrow)"
        />
        <text
          x={axisXClamped - 12}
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
          x={axisXClamped - 13}
          y={axisYClamped + 14}
          fill="#475569"
          fontSize="11"
          fontStyle="italic"
          fontFamily="Georgia, serif"
        >
          O
        </text>

        {/* Optional Horizontal Line y = k for symmetry intersection problems */}
        {horizontalLineY !== undefined && (
          <>
            <line
              x1={padX}
              y1={toSvgY(horizontalLineY)}
              x2={width - padX}
              y2={toSvgY(horizontalLineY)}
              stroke="#1D4ED8"
              strokeWidth="1.3"
              strokeDasharray="5 4"
            />
            <text
              x={width - padX + 4}
              y={toSvgY(horizontalLineY) + 4}
              fill="#1D4ED8"
              fontSize="11"
              fontStyle="italic"
              fontWeight="600"
              fontFamily="Georgia, serif"
            >
              L
            </text>
          </>
        )}

        {/* Parabola Curve */}
        <path
          d={pathD}
          fill="none"
          stroke="#0F766E"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Horizontal Line Intersection Points A, B */}
        {horizontalLinePoints?.map((pt, idx) => {
          const px = toSvgX(pt.x);
          const py = toSvgY(pt.y);
          return (
            <g key={idx}>
              <circle cx={px} cy={py} r="3.8" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="1.2" />
              <text
                x={idx === 0 ? px - 6 : px + 6}
                y={py - 8}
                textAnchor={idx === 0 ? 'end' : 'start'}
                fill="#16202A"
                fontSize="11"
                fontWeight="700"
              >
                {pt.label}
              </text>
            </g>
          );
        })}

        {/* x-Intercept Dots & Labels */}
        {!hideNumericTicks && xIntercepts && (
          <>
            {xIntercepts.map((xi, idx) => {
              const px = toSvgX(xi);
              return (
                <g key={idx}>
                  <circle cx={px} cy={axisYClamped} r="3.4" fill="#0F766E" />
                  <text
                    x={px}
                    y={axisYClamped + (a > 0 ? -8 : 15)}
                    textAnchor="middle"
                    fill="#16202A"
                    fontSize="11"
                    fontWeight="600"
                  >
                    {shadeTriangle ? (idx === 0 ? `A(${xi}, 0)` : `B(${xi}, 0)`) : xi}
                  </text>
                </g>
              );
            })}
          </>
        )}

        {/* y-Intercept Dot & Label */}
        {!hideNumericTicks && yIntercept !== undefined && (
          <g>
            <circle cx={axisXClamped} cy={toSvgY(yIntercept)} r="3.4" fill="#D97706" />
            <text
              x={axisXClamped - 7}
              y={toSvgY(yIntercept) + 4}
              textAnchor="end"
              fill="#B45309"
              fontSize="11"
              fontWeight="700"
            >
              {yIntercept}
            </text>
          </g>
        )}

        {/* Vertex Marker */}
        {showVertex && (
          <g>
            <circle cx={vx} cy={vy} r="4" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.3" />
            <text
              x={vx}
              y={a > 0 ? vy + 16 : vy - 9}
              textAnchor="middle"
              fill="#16202A"
              fontSize="11"
              fontWeight="700"
            >
              {vertexLabel ?? (hideNumericTicks ? 'V' : `V(${h}, ${k})`)}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};
