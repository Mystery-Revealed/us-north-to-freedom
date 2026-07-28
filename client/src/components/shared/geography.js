// geography.js — the real geography behind the route map strip.
//
// EVERY COORDINATE IN THIS FILE IS A REAL LATITUDE AND LONGITUDE. Nothing is
// eyeballed into place. The route is Harriet Tubman's documented corridor, the
// coastlines and borders are the real ones, and the free/slave shading is the
// legal map of 1850 — which is the whole point of the last two legs.
//
// PROJECTION: Mercator (conformal), so shapes are locally correct rather than
// stretched. Longitude maps linearly to x; latitude maps through
// y = ln(tan(π/4 + φ/2)). ONE shared scale factor drives both axes, so the map
// cannot be silently squashed. The frame is deliberately tall — the corridor
// runs about 500 miles roughly north-north-west, which is exactly why spec §5
// calls this a "strip".
//
// COMPOSITION RULE: every region polygon below is built from the NAMED
// polylines in the section above it, never from re-typed coordinates. A
// shoreline and the region it bounds therefore cannot drift apart. (Lesson
// carried over from the Mexican Cession map on the War with Mexico build,
// where hand-traced slice/reverse chains produced three silent shape bugs.)
//
// ---------------------------------------------------------------------------
// DOCUMENTED SIMPLIFICATIONS (stated, not hidden)
// ---------------------------------------------------------------------------
//  1. Coastlines are generalized to 8–12 points each. Barrier islands, the
//     Chesapeake's tidal rivers, and Long Island's east end are not drawn.
//  2. The Delaware "Wedge" — the ~800-acre triangle between the North Line, the
//     Twelve-Mile Circle, and the Mason–Dixon Line, disputed until 1921 — is
//     about a pixel wide at VIEW_W = 1000, so the arc runs straight into the
//     Mason–Dixon Line. The arc's real northward bulge ABOVE that line IS
//     drawn, because it is real, visible at this scale, and usually missed.
//  3. The Philadelphia → Rochester leg follows the documented CENTRAL
//     Pennsylvania line — Reading, Williamsport, Elmira — rather than the
//     eastern line through New York City and Albany. Both were real; the Elmira
//     route (John W. Jones moved roughly 800 people through it) is the one that
//     matches this game's westward finish at Niagara.
//  4. Virginia, Ohio, and New England appear only where they cross the frame
//     edge. This is a corridor map, not a map of the United States.
//  5. Free/slave shading is LEGAL STATUS IN 1850. Delaware is shaded as a slave
//     state, which it legally was until the Thirteenth Amendment, even though
//     the large majority of Black Delawareans were already free.
//  6. Region polygons are closed along lines OUTSIDE the visible frame, so the
//     SVG viewBox clips them and no false coastline appears at the edges.

const DEG = Math.PI / 180;

// Visible frame: the whole corridor plus a margin of context.
const LON_MIN = -80.3;
const LON_MAX = -73.7;
const LAT_MIN = 37.5;
const LAT_MAX = 44.2;

// Closure lines, deliberately outside the frame (simplification 6).
const OUT_N = 44.6;
const OUT_S = 36.9;
const OUT_W = -80.7;
const OUT_E = -73.3;

const mercY = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * DEG) / 2));

// One scale for both axes — Mercator is only conformal if you don't cheat here.
export const VIEW_W = 1000;
const SCALE = VIEW_W / (LON_MAX - LON_MIN) / DEG; // px per radian
const Y_TOP = mercY(LAT_MAX);
export const VIEW_H = Math.round((Y_TOP - mercY(LAT_MIN)) * SCALE);

/** [lat, lon] → { x, y } in the SVG viewBox. */
export function project([lat, lon]) {
  return {
    x: (lon - LON_MIN) * DEG * SCALE,
    y: (Y_TOP - mercY(lat)) * SCALE,
  };
}

const path = (pts, close = false) =>
  pts.map((p, i) => {
    const { x, y } = project(p);
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ') + (close ? ' Z' : '');

const rev = (pts) => [...pts].reverse();

// ---------------------------------------------------------------------------
// Named shared polylines
// ---------------------------------------------------------------------------

// Atlantic coast, Cape Charles (Va.) north to Cape Henlopen (Del.).
const COAST_DELMARVA = [
  [37.08, -75.97], [37.30, -75.86], [37.55, -75.62], [37.84, -75.42],
  [38.10, -75.20], [38.33, -75.08], [38.55, -75.05], [38.79, -75.09],
];

// Delaware Bay, Delaware (west) shore: Cape Henlopen up to the river mouth.
const BAY_WEST = [
  [38.79, -75.09], [38.98, -75.19], [39.17, -75.38], [39.30, -75.47],
  [39.45, -75.53],
];

// Delaware Bay, New Jersey (east) shore: river mouth down to Cape May.
const BAY_EAST = [
  [39.45, -75.53], [39.33, -75.30], [39.20, -75.15], [39.05, -74.98],
  [38.93, -74.96],
];

// Atlantic coast, Cape May north to the frame's east edge on Long Island.
const COAST_NJ_NY = [
  [38.93, -74.96], [39.10, -74.72], [39.36, -74.42], [39.75, -74.10],
  [40.10, -74.05], [40.47, -74.00], [40.60, -73.85], [40.63, -73.70],
];

// The Delaware River, bay head north to the New York line. Also the
// Pennsylvania / New Jersey border for its whole length.
const DELAWARE_RIVER = [
  [39.45, -75.53], [39.62, -75.51], [39.79, -75.42], [39.87, -75.31],
  [39.95, -75.14], [40.08, -74.83], [40.22, -74.77], [40.42, -75.03],
  [40.69, -75.21], [40.97, -75.13], [41.17, -74.86], [41.37, -74.69],
  [41.60, -75.05], [41.95, -75.28], [42.00, -75.36],
];

// The Twelve-Mile Circle: Delaware's northern boundary. A real 12-statute-mile
// arc centred on the New Castle courthouse cupola — GENERATED, not hand-plotted,
// because a hand-plotted circle is never a circle. Its top reaches ≈39.83 °N,
// which is NORTH of the Mason–Dixon Line at 39.7215 °N.
const CIRCLE_CENTER = [39.6595, -75.5661];
const CIRCLE_R_MI = 12;
const MI_PER_DEG_LAT = 69.055;
const D_LAT = CIRCLE_R_MI / MI_PER_DEG_LAT;
const D_LON = CIRCLE_R_MI / (MI_PER_DEG_LAT * Math.cos(CIRCLE_CENTER[0] * DEG));

// Swept from where the circle crosses the Mason–Dixon Line on the west
// (θ ≈ 159.1°) over the top to the Delaware River on the east (θ ≈ 49.7°).
const ARC_START_DEG = 159.1;
const ARC_END_DEG = 49.7;
const DE_ARC = Array.from({ length: 41 }, (_, i) => {
  const t = (ARC_START_DEG - (ARC_START_DEG - ARC_END_DEG) * (i / 40)) * DEG;
  return [CIRCLE_CENTER[0] + D_LAT * Math.sin(t), CIRCLE_CENTER[1] + D_LON * Math.cos(t)];
});
const ARC_WEST_END = DE_ARC[0];            // meets the Mason–Dixon Line
const ARC_RIVER_END = DE_ARC[DE_ARC.length - 1]; // meets the Delaware River

// The Mason–Dixon Line: 39°43′17.6″ N. Ordered EAST → WEST.
const MASON_DIXON_LAT = 39.7215;
const MASON_DIXON = [
  [MASON_DIXON_LAT, ARC_WEST_END[1]], [MASON_DIXON_LAT, -76.5],
  [MASON_DIXON_LAT, -77.5], [MASON_DIXON_LAT, -78.5],
  [MASON_DIXON_LAT, -79.5], [MASON_DIXON_LAT, LON_MIN],
];

// Delaware's western border: the Tangent Line from Middle Point up to its
// tangent with the Twelve-Mile Circle, then the short North Line.
// The tangent point is where this line just touches the Twelve-Mile Circle, so
// it must sit EXACTLY 12 miles from the circle's centre. [39.5479, -75.7871]
// measured 14.05 miles out — close enough to look right, which is exactly the
// kind of "eyeballed" value this file's header promises not to contain.
const DE_TANGENT_LINE = [
  [38.4508, -75.6926], [39.0000, -75.7400], [39.6485, -75.7914],
  [MASON_DIXON_LAT, -75.7914],
];

// The Transpeninsular Line: Delaware's southern border, 38°27′ N.
const TRANSPENINSULAR = [[38.4511, -75.0485], [38.4511, -75.6926]];

// Pennsylvania / New York: the 42nd parallel, Delaware River west to Lake Erie.
const PA_NY_LINE = [
  [42.00, -75.36], [42.00, -76.50], [42.00, -77.50], [42.00, -78.50],
  [42.00, -79.76],
];

// Lake Erie, United States shore, ordered WEST → EAST to Buffalo.
const ERIE_SOUTH = [
  [42.13, -80.30], [42.15, -80.08], [42.06, -79.90], [42.02, -79.76],
  [42.20, -79.60], [42.34, -79.46], [42.48, -79.33], [42.65, -79.10],
  [42.79, -78.99], [42.88, -78.91],
];

// Lake Erie, Canadian shore, ordered EAST → WEST from Fort Erie.
const ERIE_NORTH = [
  [42.90, -78.92], [42.86, -79.15], [42.80, -79.35], [42.70, -79.65],
  [42.62, -79.95], [42.55, -80.30],
];

// The Niagara River, Buffalo down to Lake Ontario. The suspension bridge stood
// in the gorge below the falls, at 43.111 °N, 79.069 °W.
const NIAGARA_RIVER = [
  [42.88, -78.91], [42.96, -78.95], [43.03, -79.02], [43.08, -79.06],
  [43.11, -79.07], [43.17, -79.05], [43.26, -79.06],
];
const CANADA_NIAGARA_BANK = [
  [43.26, -79.06], [43.17, -79.07], [43.10, -79.08], [43.02, -79.05],
  [42.90, -78.92],
];

// Lake Ontario, United States shore, Niagara mouth EAST to Cape Vincent.
const ONTARIO_SOUTH = [
  [43.26, -79.06], [43.32, -78.70], [43.34, -78.20], [43.31, -77.72],
  [43.28, -77.60], [43.31, -77.20], [43.36, -76.80], [43.46, -76.52],
  [43.75, -76.21], [43.95, -76.21], [44.10, -76.36], [44.20, -76.48],
];

// Lake Ontario, Canadian shore, Kingston WEST and round to the Niagara mouth.
const CANADA_SHORE = [
  [44.20, -76.48], [44.05, -77.00], [43.98, -77.60], [44.05, -78.30],
  [43.94, -78.85], [43.85, -79.10], [43.65, -79.38], [43.55, -79.60],
  [43.30, -79.80], [43.20, -79.55], [43.20, -79.25], [43.26, -79.06],
];

// The Choptank — the river of Leg 2. Mouth on the Chesapeake, then east and
// north through Cambridge and Denton toward its headwaters near Delaware.
const CHOPTANK = [
  [38.58, -76.28], [38.55, -76.13], [38.66, -75.99], [38.76, -75.94],
  [38.885, -75.83], [38.97, -75.81], [39.02, -75.73],
];

// The Chesapeake: west shore south→north, then east shore north→south.
const CHESAPEAKE_WEST = [
  [37.08, -76.00], [37.25, -76.20], [37.60, -76.30], [38.00, -76.36],
  [38.30, -76.41], [38.60, -76.45], [38.90, -76.45], [39.15, -76.50],
  [39.35, -76.35], [39.55, -76.09],
];
const CHESAPEAKE_EAST = [
  [39.55, -76.09], [39.35, -76.15], [39.20, -76.20], [38.95, -76.20],
  [38.70, -76.22], [38.55, -76.17], [38.30, -76.10], [38.00, -76.00],
  [37.60, -75.90], [37.30, -75.90], [37.08, -75.97],
];

// ---------------------------------------------------------------------------
// Regions, composed only from the polylines above
// ---------------------------------------------------------------------------

// Slave soil in 1850: Maryland, Delaware, and the Virginia corner of the frame.
// Bounded north by the Mason–Dixon Line and the Twelve-Mile Circle, east by the
// Delaware River, bay, and ocean; closed off-frame to the south and west.
export const SLAVE_SOIL_PATH = path([
  [MASON_DIXON_LAT, OUT_W],
  ...rev(MASON_DIXON),
  ...DE_ARC.slice(1),
  ...rev(DELAWARE_RIVER.slice(0, 3)).slice(1),   // arc → down the river to the bay
  ...rev(BAY_WEST).slice(1),
  ...rev(COAST_DELMARVA).slice(1),
  [OUT_S, -75.95],
  [OUT_S, OUT_W],
], true);

// Free soil in 1850: Pennsylvania, New Jersey, and New York inside the frame.
// Legally free, and after the Fugitive Slave Act not safe — which is the point
// Legs 4 and 6 are making.
export const FREE_SOIL_PATH = path([
  [MASON_DIXON_LAT, OUT_W],
  ...rev(MASON_DIXON),
  ...DE_ARC.slice(1),
  ...rev(DELAWARE_RIVER.slice(0, 3)).slice(1),   // down Delaware's east border
  ...BAY_EAST.slice(1),
  ...COAST_NJ_NY.slice(1),
  [40.63, OUT_E],
  [OUT_N, OUT_E],
  [OUT_N, -76.30],
  ...rev(ONTARIO_SOUTH),
  ...rev(NIAGARA_RIVER).slice(1),
  ...rev(ERIE_SOUTH).slice(1),
  [42.13, OUT_W],
], true);

// Canada West — free under British law since abolition across the empire in
// 1834. The reason the road ends here rather than in a free state.
export const CANADA_PATH = path([
  [OUT_N, -76.30],
  [OUT_N, OUT_W],
  [42.55, OUT_W],
  ...rev(ERIE_NORTH),
  ...rev(CANADA_NIAGARA_BANK).slice(1),
  ...rev(CANADA_SHORE).slice(1),
], true);

export const CHESAPEAKE_PATH = path([...CHESAPEAKE_WEST, ...CHESAPEAKE_EAST.slice(1)], true);
// BAY_WEST runs Cape Henlopen → bay head; BAY_EAST runs bay head → Cape May.
// Concatenating them directly (dropping only the DUPLICATED bay head) walks the
// shoreline once around the water. Reversing BAY_EAST here instead produced a
// self-intersecting bowtie whose signed area came out NEGATIVE — invisible only
// while water and background shared one opaque colour.
export const DELAWARE_BAY_PATH = path([...BAY_WEST, ...BAY_EAST.slice(1)], true);
export const LAKE_ONTARIO_PATH = path([...ONTARIO_SOUTH, ...CANADA_SHORE.slice(1)], true);
export const LAKE_ERIE_PATH = path([
  ...ERIE_SOUTH,
  ...ERIE_NORTH.slice(1),
  [42.13, OUT_W],
], true);

export const CHOPTANK_PATH = path(CHOPTANK);
export const DELAWARE_RIVER_PATH = path(DELAWARE_RIVER);
export const NIAGARA_RIVER_PATH = path(NIAGARA_RIVER);
export const MASON_DIXON_PATH = path(MASON_DIXON);
export const PA_NY_LINE_PATH = path(PA_NY_LINE);
export const DE_BORDER_PATH = path([...rev(TRANSPENINSULAR), ...DE_TANGENT_LINE.slice(1)]);

// ---------------------------------------------------------------------------
// The route: seven real places, joined by lines that follow real ground.
// ---------------------------------------------------------------------------

export const ROUTE_NODES = [
  { key: 'leg1', label: 'Dorchester County', sub: 'Maryland', at: [38.44, -76.06] },
  { key: 'leg2', label: 'The night country', sub: 'the Choptank', at: [38.97, -75.81] },
  { key: 'leg3', label: 'Wilmington', sub: 'Delaware', at: [39.745, -75.547] },
  { key: 'leg4', label: 'Philadelphia', sub: 'Pennsylvania', at: [39.952, -75.163] },
  { key: 'leg5', label: 'Rochester', sub: 'New York', at: [43.157, -77.615] },
  { key: 'leg6', label: 'The suspension bridge', sub: 'Niagara', at: [43.111, -79.069] },
  { key: 'end', label: 'St. Catharines', sub: 'Canada', at: [43.177, -79.245] },
];

// Waypoints BETWEEN the nodes. Segment i runs ROUTE_NODES[i] → ROUTE_NODES[i+1].
const LEG_WAYPOINTS = [
  // 1 → 2: north up the Eastern Shore and along the Choptank.
  [[38.58, -76.07], [38.70, -75.98], [38.885, -75.83]],
  // 2 → 3: the documented Delaware line — Camden, Blackbird, Middletown, New Castle.
  [[39.114, -75.545], [39.36, -75.67], [39.45, -75.68], [39.66, -75.567]],
  // 3 → 4: up the Delaware, the short hop every account describes.
  [[39.82, -75.42], [39.89, -75.30]],
  // 4 → 5: the central Pennsylvania line — Reading, Williamsport, Elmira.
  [[40.34, -75.93], [40.80, -76.55], [41.24, -77.00], [41.70, -76.90], [42.09, -76.81], [42.60, -77.20]],
  // 5 → 6: west along the Lake Ontario plain to the gorge.
  [[43.22, -78.20], [43.28, -78.70], [43.20, -78.98]],
  // 6 → 7: across the bridge, then on into town.
  [[43.15, -79.14]],
];

/** SVG path for one leg of the journey (0-based segment index). */
export function legPath(i) {
  return path([ROUTE_NODES[i].at, ...(LEG_WAYPOINTS[i] || []), ROUTE_NODES[i + 1].at]);
}

export const LEG_COUNT = LEG_WAYPOINTS.length;

// Every point the route passes through, in travel order: node, its waypoints,
// next node, ... This is the single source both legPath() (above, per-leg) and
// the marker's "inching north" animation (below, whole-route) draw from, so
// they can never draw two different roads.
const ROUTE_POINTS = ROUTE_NODES.reduce((acc, node, i) => {
  acc.push(node.at);
  if (LEG_WAYPOINTS[i]) acc.push(...LEG_WAYPOINTS[i]);
  return acc;
}, []);

const routeProjected = ROUTE_POINTS.map(project);
const routeSegLens = routeProjected.slice(1).map((p, i) => {
  const prev = routeProjected[i];
  return Math.hypot(p.x - prev.x, p.y - prev.y);
});
const ROUTE_TOTAL_LEN = routeSegLens.reduce((a, b) => a + b, 0);

/**
 * A point along the whole route at travel fraction t (0 = Dorchester County,
 * 1 = St. Catharines), by ARC LENGTH in projected screen space — so the
 * marker moves at a visually even pace along the real, unevenly-spaced
 * waypoints, not just jumping node to node.
 */
export function pointAtFraction(t) {
  const target = Math.max(0, Math.min(1, t)) * ROUTE_TOTAL_LEN;
  let walked = 0;
  for (let i = 0; i < routeSegLens.length; i++) {
    const segLen = routeSegLens[i];
    if (walked + segLen >= target || i === routeSegLens.length - 1) {
      const local = segLen > 0 ? (target - walked) / segLen : 0;
      const a = routeProjected[i], b = routeProjected[i + 1];
      return { x: a.x + (b.x - a.x) * local, y: a.y + (b.y - a.y) * local };
    }
    walked += segLen;
  }
  return routeProjected[routeProjected.length - 1];
}

/** SVG path for the whole route from the start up to travel fraction t. */
export function routePathUpTo(t) {
  const target = Math.max(0, Math.min(1, t)) * ROUTE_TOTAL_LEN;
  const pts = [routeProjected[0]];
  let walked = 0;
  for (let i = 0; i < routeSegLens.length; i++) {
    const segLen = routeSegLens[i];
    if (walked + segLen >= target) {
      const local = segLen > 0 ? (target - walked) / segLen : 0;
      const a = routeProjected[i], b = routeProjected[i + 1];
      pts.push({ x: a.x + (b.x - a.x) * local, y: a.y + (b.y - a.y) * local });
      break;
    }
    pts.push(routeProjected[i + 1]);
    walked += segLen;
  }
  return pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
}

// Bounding box (in viewBox units) around the route, padded, for a cropped
// "strip" view that stays legible on a phone instead of showing the whole
// six-state frame at a tiny scale.
export function routeBounds(padPx = 60) {
  const xs = routeProjected.map((p) => p.x);
  const ys = routeProjected.map((p) => p.y);
  const minX = Math.min(...xs) - padPx, maxX = Math.max(...xs) + padPx;
  const minY = Math.min(...ys) - padPx, maxY = Math.max(...ys) + padPx;
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

// Static place labels for orientation. Every one is positioned by a real
// coordinate; none is nudged to make room.
export const PLACE_LABELS = [
  // 43.80 put this label ~10 miles offshore, floating in Lake Ontario.
  { text: 'CANADA WEST', at: [44.05, -78.60], cls: 'geo-region' },
  { text: 'NEW YORK', at: [42.60, -76.40], cls: 'geo-region' },
  { text: 'PENNSYLVANIA', at: [40.95, -77.60], cls: 'geo-region' },
  { text: 'MARYLAND', at: [39.35, -77.40], cls: 'geo-region' },
  { text: 'VIRGINIA', at: [38.10, -78.40], cls: 'geo-region' },
  { text: 'N.J.', at: [40.05, -74.55], cls: 'geo-small' },
  { text: 'DEL.', at: [39.02, -75.42], cls: 'geo-small' },
  { text: 'Lake Ontario', at: [43.68, -77.40], cls: 'geo-water' },
  { text: 'Lake Erie', at: [42.45, -79.75], cls: 'geo-water' },
  { text: 'Chesapeake', at: [38.05, -76.28], cls: 'geo-water' },
  { text: 'ATLANTIC', at: [38.60, -74.30], cls: 'geo-water' },
];

// The Mason–Dixon Line's own label sits on the line.
export const MASON_DIXON_LABEL = { text: 'Mason–Dixon Line', at: [MASON_DIXON_LAT, -78.30] };
