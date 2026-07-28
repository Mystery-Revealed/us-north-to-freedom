// RouteMap.jsx — Harriet Tubman's real corridor (spec §5: "route-map strip
// inching north"). REAL GEOGRAPHY, not a decorative graphic — see geography.js
// for the projection, the five documented simplifications, and the 1850
// free/slave shading this map is built on.
//
// Two sizes, one component, one source of geometry:
//   'strip' — small, docked in the journey loop, always visible. Cropped to a
//             route-focused bounding box (routeBounds()) so it stays legible
//             at phone width instead of showing the whole six-state frame at
//             a useless scale.
//   'full'  — the whole frame, shown once on the Decision Room-style ending
//             screen as the completed-journey payoff.
//
// The traveled line is drawn by ARC-LENGTH FRACTION (geography.js's
// pointAtFraction / routePathUpTo), not by jumping node to node — so the
// marker visibly "inches north" between legs rather than teleporting at
// chapter boundaries, matching the spec's own phrase for this element.
//
// COLOR NOTE (spec §5): crimson is reserved for exactly one place in this
// game — the Fugitive Slave Act card. The free/slave shading here uses a
// warm brass tone for 1850 slave soil and a cool steel tone for free soil,
// never red, so this informational map cannot be mistaken for a verdict.

import {
  VIEW_W, VIEW_H, SLAVE_SOIL_PATH, FREE_SOIL_PATH, CANADA_PATH,
  CHESAPEAKE_PATH, DELAWARE_BAY_PATH, LAKE_ONTARIO_PATH, LAKE_ERIE_PATH,
  CHOPTANK_PATH, DELAWARE_RIVER_PATH, NIAGARA_RIVER_PATH,
  MASON_DIXON_PATH, MASON_DIXON_LABEL, ROUTE_NODES, LEG_COUNT, PLACE_LABELS,
  legPath, project, pointAtFraction, routePathUpTo, routeBounds,
} from './geography.js';

// Whole-journey travel fraction (0..1) from a 0-based leg index (0..LEG_COUNT)
// and progress within that leg (0, 0.5, or 1 — before it / after decision 1 /
// after decision 2). Each leg is an equal 1/LEG_COUNT slice of the route.
export function fractionFor(legIndex, withinLeg = 0) {
  const clampedLeg = Math.max(0, Math.min(LEG_COUNT, legIndex));
  return Math.min(1, (clampedLeg + withinLeg) / LEG_COUNT);
}

export default function RouteMap({ fraction, size = 'strip' }) {
  const t = Math.max(0, Math.min(1, fraction ?? 0));
  const marker = pointAtFraction(t);
  const traveled = routePathUpTo(t);
  const bounds = size === 'strip' ? routeBounds(70) : { x: 0, y: 0, width: VIEW_W, height: VIEW_H };
  const showLabels = size === 'full';

  return (
    <div className={`route-map route-map-${size}`}>
      <svg
        viewBox={`${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`}
        className="route-map-svg"
        role="img"
        aria-label={`A map of the route from Maryland to Canada. The traveler has reached ${legLabelAt(t)}.`}
        preserveAspectRatio="xMidYMid meet"
      >
        {/* ORDER MATTERS. The land regions legitimately contain the bays —
            SLAVE_SOIL_PATH has no hole cut for the Chesapeake — so the water
            bodies must paint ON TOP of the land, not under it. Drawn
            underneath, the Chesapeake computed to the identical rgb as
            Maryland and the Eastern Shore stopped reading as a shore at all.
            Each water polygon is bounded by its own shoreline, so none of
            them spills onto land. */}
        <rect x={bounds.x - 5} y={bounds.y - 5} width={bounds.width + 10} height={bounds.height + 10} className="rm-water" />

        <path d={SLAVE_SOIL_PATH} className="rm-slave" />
        <path d={FREE_SOIL_PATH} className="rm-free" />
        <path d={CANADA_PATH} className="rm-canada" />

        <path d={CHESAPEAKE_PATH} className="rm-water" />
        <path d={DELAWARE_BAY_PATH} className="rm-water" />
        <path d={LAKE_ONTARIO_PATH} className="rm-water" />
        <path d={LAKE_ERIE_PATH} className="rm-water" />

        {/* The rivers the game's own answers turn on: the Choptank is what
            Leg 2 tells you to keep on your shoulder, and the Niagara is the
            whole premise of Leg 6. */}
        <path d={CHOPTANK_PATH} className="rm-river" />
        <path d={DELAWARE_RIVER_PATH} className="rm-river" />
        <path d={NIAGARA_RIVER_PATH} className="rm-river" />

        <path d={MASON_DIXON_PATH} className="rm-border" />

        {showLabels && PLACE_LABELS.map((l) => {
          const p = project(l.at);
          return <text key={l.text} x={p.x} y={p.y} className={`rm-label rm-${l.cls}`}>{l.text}</text>;
        })}
        {showLabels && (() => {
          const p = project(MASON_DIXON_LABEL.at);
          return <text x={p.x} y={p.y} className="rm-label rm-mdline">{MASON_DIXON_LABEL.text}</text>;
        })()}

        {/* The full route, faint — so a student can see how far is left. */}
        {Array.from({ length: LEG_COUNT }, (_, i) => (
          <path key={i} d={legPath(i)} className="rm-route-ahead" />
        ))}
        {/* The traveled portion, solid gold. */}
        <path d={traveled} className="rm-route-done" />

        {ROUTE_NODES.map((n, i) => {
          const p = project(n.at);
          const reached = i / LEG_COUNT <= t + 0.0001;
          return (
            <g key={n.key}>
              <circle cx={p.x} cy={p.y} r={size === 'strip' ? 5 : 4} className={`rm-node ${reached ? 'reached' : ''}`} />
              {showLabels && (
                <text x={p.x + 8} y={p.y + 4} className="rm-node-label">{n.label}</text>
              )}
            </g>
          );
        })}

        <circle cx={marker.x} cy={marker.y} r={size === 'strip' ? 8 : 7} className="rm-marker-halo" />
        <circle cx={marker.x} cy={marker.y} r={size === 'strip' ? 4 : 3.5} className="rm-marker" />
      </svg>
    </div>
  );
}

// floor, not round: rounding announced the NEXT town half a leg early, so a
// screen-reader user mid-way through Leg 3 was told they had reached
// Philadelphia.
function legLabelAt(t) {
  const idx = Math.min(ROUTE_NODES.length - 1, Math.floor(t * LEG_COUNT));
  return ROUTE_NODES[idx].label;
}
