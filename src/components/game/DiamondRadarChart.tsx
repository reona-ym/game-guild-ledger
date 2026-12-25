import type { ReactNode } from 'react';

export interface DiamondRadarAxis {
  key: string;
  label: string;
  value: number;
  valueLabel?: string;
  color?: string;
  badge?: string | null;
  tooltip?: string;
  highlighted?: boolean;
}

export interface DiamondRadarChartProps {
  axes: DiamondRadarAxis[];
  max: number;
  ariaLabel: string;
  title?: string;
  accentColor?: string;
  footer?: ReactNode;
  className?: string;
}

const SVG_SIZE = 240;
const CENTER_X = 120;
const CENTER_Y = 120;
const RADIUS = 68;
const AXIS_ANGLES = [-90, 0, 90, 180];
const GRID_FRACTIONS = [0.25, 0.5, 0.75, 1];

interface LabelLayout {
  x: number;
  y: number;
  textAnchor: 'start' | 'middle' | 'end';
  badgeX: number;
  badgeY: number;
  badgeAnchor: 'start' | 'middle' | 'end';
}

const LABEL_LAYOUT: LabelLayout[] = [
  { x: CENTER_X, y: 18, textAnchor: 'middle', badgeX: CENTER_X, badgeY: 25, badgeAnchor: 'middle' },
  { x: 237, y: 116, textAnchor: 'end', badgeX: 237, badgeY: 121, badgeAnchor: 'end' },
  { x: CENTER_X, y: 232, textAnchor: 'middle', badgeX: CENTER_X, badgeY: 208, badgeAnchor: 'middle' },
  { x: 3, y: 116, textAnchor: 'start', badgeX: 3, badgeY: 121, badgeAnchor: 'start' },
];

function polarPoint(angleDeg: number, distance: number): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: CENTER_X + Math.cos(rad) * distance,
    y: CENTER_Y + Math.sin(rad) * distance,
  };
}

function pointsToString(points: { x: number; y: number }[]): string {
  return points.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
}

export function DiamondRadarChart({
  axes,
  max,
  ariaLabel,
  title,
  accentColor = '#f59e0b',
  footer,
  className = '',
}: DiamondRadarChartProps) {
  const safeMax = max > 0 ? max : 1;
  const visibleAxes = axes.slice(0, 4);
  const dataPoints = visibleAxes.map((axis, idx) => {
    const ratio = Math.max(0, Math.min(1, axis.value / safeMax));
    return polarPoint(AXIS_ANGLES[idx], RADIUS * ratio);
  });

  return (
    <div className={`min-w-0 ${className}`}>
      {title && (
        <p className="mb-1 text-center text-[10px] font-semibold tracking-wide text-amber-200/90">
          {title}
        </p>
      )}
      <div className="relative mx-auto w-full max-w-[230px]">
        <svg
          viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
          role="img"
          aria-label={ariaLabel}
          className="block h-auto w-full overflow-visible"
        >
          <title>{title ? `${title}（${ariaLabel}）` : ariaLabel}</title>

          {GRID_FRACTIONS.map((fraction) => (
            <polygon
              key={`grid-${fraction}`}
              points={pointsToString(
                AXIS_ANGLES.map((angle) => polarPoint(angle, RADIUS * fraction))
              )}
              fill="none"
              stroke={fraction === 1 ? '#5a4635' : '#3a2e24'}
              strokeWidth={fraction === 1 ? 1 : 0.75}
              strokeDasharray={fraction < 1 ? '2 2' : undefined}
            />
          ))}

          {AXIS_ANGLES.map((angle, idx) => {
            const outer = polarPoint(angle, RADIUS);
            return (
              <line
                key={`spoke-${idx}`}
                x1={CENTER_X}
                y1={CENTER_Y}
                x2={outer.x}
                y2={outer.y}
                stroke="#3a2e24"
                strokeWidth={0.75}
              />
            );
          })}

          {GRID_FRACTIONS.map((fraction) => (
            <text
              key={`tick-${fraction}`}
              x={CENTER_X + 4}
              y={CENTER_Y - RADIUS * fraction + 2}
              fontSize={6}
              fill="#8e7d6a"
              textAnchor="start"
            >
              {Math.round(fraction * 100)}%
            </text>
          ))}

          <polygon
            points={pointsToString(dataPoints)}
            fill={accentColor}
            fillOpacity={0.2}
            stroke={accentColor}
            strokeWidth={1.75}
            strokeLinejoin="round"
          />

          {visibleAxes.map((axis, idx) => {
            const point = dataPoints[idx];
            const layout = LABEL_LAYOUT[idx];
            const isHighlighted = Boolean(axis.highlighted);
            const labelText = `${axis.label} ${axis.valueLabel ?? Math.round(axis.value)}`;
            const badge = axis.badge ?? null;
            const badgeWidth = badge ? Math.max(26, badge.length * 9 + 10) : 0;
            const badgeRectX =
              layout.badgeAnchor === 'middle'
                ? layout.badgeX - badgeWidth / 2
                : layout.badgeAnchor === 'end'
                  ? layout.badgeX - badgeWidth
                  : layout.badgeX;
            const badgeTextX =
              layout.badgeAnchor === 'middle'
                ? layout.badgeX
                : layout.badgeAnchor === 'end'
                  ? layout.badgeX - badgeWidth / 2
                  : layout.badgeX + badgeWidth / 2;

            return (
              <g
                key={axis.key}
                style={{ cursor: axis.tooltip ? 'help' : 'default' }}
              >
                {axis.tooltip && <title>{axis.tooltip}</title>}
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={isHighlighted ? 4 : 2.8}
                  fill={axis.color ?? accentColor}
                  stroke={isHighlighted ? '#fde68a' : '#1e1712'}
                  strokeWidth={isHighlighted ? 1.5 : 1}
                />
                <circle
                  cx={layout.x}
                  cy={layout.y - 3}
                  r={16}
                  fill="transparent"
                />
                <text
                  x={layout.x}
                  y={layout.y}
                  fontSize={9.5}
                  fontWeight={isHighlighted ? 700 : 500}
                  fill={isHighlighted ? '#fde68a' : '#e8dbc9'}
                  textAnchor={layout.textAnchor}
                >
                  {labelText}
                </text>
                {badge && (
                  <>
                    <rect
                      x={badgeRectX}
                      y={layout.badgeY}
                      width={badgeWidth}
                      height={11}
                      rx={5.5}
                      fill="#f59e0b"
                      fillOpacity={0.22}
                      stroke="#f59e0b"
                      strokeOpacity={0.65}
                      strokeWidth={0.75}
                    />
                    <text
                      x={badgeTextX}
                      y={layout.badgeY + 8}
                      fontSize={7.5}
                      fontWeight={700}
                      fill="#fcd34d"
                      textAnchor="middle"
                    >
                      {badge}
                    </text>
                  </>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <table className="sr-only">
        <caption>{title ?? ariaLabel}</caption>
        <tbody>
          {visibleAxes.map((axis) => (
            <tr key={axis.key}>
              <th scope="row">{axis.label}</th>
              <td>{axis.valueLabel ?? Math.round(axis.value)}</td>
              <td>{axis.tooltip ?? ''}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {footer && <div className="mt-1">{footer}</div>}
    </div>
  );
}
