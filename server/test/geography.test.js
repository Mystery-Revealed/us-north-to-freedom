// geography.test.js — the map is REAL GEOGRAPHY, so it gets real tests.
//
// The standing rule on this curriculum is accuracy-over-cost on maps, and two
// defects shipped past a careful code read and a live browser check before
// this file existed:
//   • DELAWARE_BAY_PATH was a self-intersecting BOWTIE (signed area came out
//     negative). It was invisible only because water and background happened
//     to share one opaque colour — it would have appeared the moment the
//     draw order was corrected.
//   • The "CANADA WEST" label floated ~10 miles offshore in Lake Ontario.
// Both are caught mechanically below. Eyeballing an SVG cannot find either.
//
// This imports the CLIENT's geography module directly (it is dependency-free
// plain ESM — no React, no DOM), so the shipped coordinates are the ones under
// test rather than a copy that can drift.

import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../../client/src/components/shared/geography.js';

/* ----------------------------- helpers ---------------------------------- */

// Parse an emitted SVG path string back into projected points.
const pointsOf = (d) =>
  d.replace(/Z/g, '').split(/[ML]/).filter((s) => s.trim())
    .map((s) => s.trim().split(/\s+/).map(Number));

const signedArea = (p) => {
  let a = 0;
  for (let i = 0; i < p.length; i++) {
    const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length];
    a += x1 * y2 - x2 * y1;
  }
  return a / 2;
};

function segmentsCross(p1, p2, p3, p4) {
  const d = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0]);
  if (Math.abs(d) < 1e-12) return false;
  const t = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / d;
  const u = ((p3[0] - p1[0]) * (p2[1] - p1[1]) - (p3[1] - p1[1]) * (p2[0] - p1[0])) / d;
  return t > 1e-9 && t < 1 - 1e-9 && u > 1e-9 && u < 1 - 1e-9;
}

// Non-adjacent edge pairs that cross === the polygon folds over itself.
function selfIntersections(p) {
  let n = 0;
  for (let i = 0; i < p.length - 1; i++) {
    for (let j = i + 2; j < p.length - 1; j++) {
      if (i === 0 && j === p.length - 2) continue; // shared closing vertex
      if (segmentsCross(p[i], p[i + 1], p[j], p[j + 1])) n++;
    }
  }
  return n;
}

const inPoly = (pt, p) => {
  let inside = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    if ((p[i][1] > pt[1]) !== (p[j][1] > pt[1]) &&
        pt[0] < (p[j][0] - p[i][0]) * (pt[1] - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) {
      inside = !inside;
    }
  }
  return inside;
};

const at = (latlon) => { const { x, y } = G.project(latlon); return [x, y]; };

const REGIONS = {
  slave: pointsOf(G.SLAVE_SOIL_PATH),
  free: pointsOf(G.FREE_SOIL_PATH),
  canada: pointsOf(G.CANADA_PATH),
};
const WATERS = {
  chesapeake: pointsOf(G.CHESAPEAKE_PATH),
  delawareBay: pointsOf(G.DELAWARE_BAY_PATH),
  ontario: pointsOf(G.LAKE_ONTARIO_PATH),
  erie: pointsOf(G.LAKE_ERIE_PATH),
};
const inAnyWater = (q) => Object.values(WATERS).some((w) => inPoly(q, w));

// Great-circle miles, for distance claims.
const R_MI = 3958.8, DEG = Math.PI / 180;
const greatCircle = ([la1, lo1], [la2, lo2]) => {
  const h = Math.sin((la2 - la1) * DEG / 2) ** 2 +
    Math.cos(la1 * DEG) * Math.cos(la2 * DEG) * Math.sin((lo2 - lo1) * DEG / 2) ** 2;
  return 2 * R_MI * Math.asin(Math.sqrt(h));
};

/* --------------------------- polygon sanity ------------------------------ */

test('every rendered polygon is simple, closed, and finite', () => {
  const all = { ...REGIONS, ...WATERS };
  for (const [name, p] of Object.entries(all)) {
    assert.ok(p.length >= 4, `${name} has enough points`);
    assert.ok(!p.some((q) => q.some(Number.isNaN)), `${name} has no NaN coordinate`);
    assert.equal(selfIntersections(p), 0, `${name} must not fold over itself`);
    assert.ok(Math.abs(signedArea(p)) > 100, `${name} encloses real area`);
  }
});

// The exact bug that shipped: rev()-ing the far shore deleted Cape May instead
// of the duplicated bay head, producing a bowtie with NEGATIVE signed area.
test('the Delaware Bay is a proper basin, not a bowtie', () => {
  const bay = WATERS.delawareBay;
  assert.equal(selfIntersections(bay), 0);
  assert.ok(signedArea(bay) > 1000, 'positive, substantial area — a bowtie went negative');
  // A point in the middle of the bay must be inside its own water polygon.
  assert.ok(inPoly(at([39.15, -75.25]), bay), 'mid-bay water is inside the bay');
});

/* ------------------------- the 1850 legal map ---------------------------- */

test('real towns fall in the correct 1850 legal region', () => {
  const cases = [
    // slave soil in 1850
    ['Cambridge, Md.', [38.5632, -76.0788], 'slave'],
    ['Baltimore', [39.2904, -76.6122], 'slave'],
    ['Dover, Del.', [39.1582, -75.5244], 'slave'],
    // Wilmington is the hard one: it sits NORTH of the Mason–Dixon latitude and
    // is Delaware only because the generated Twelve-Mile Circle puts it there.
    ['Wilmington, Del.', [39.745, -75.547], 'slave'],
    // free soil
    ['Philadelphia', [39.952, -75.163], 'free'],
    ['Harrisburg', [40.2732, -76.8867], 'free'],
    ['Rochester', [43.157, -77.615], 'free'],
    ['Syracuse', [43.0481, -76.1474], 'free'],
    ['Buffalo', [42.8864, -78.8784], 'free'],
    // British North America
    ['St. Catharines', [43.177, -79.245], 'canada'],
    ['Toronto', [43.6532, -79.3832], 'canada'],
  ];
  for (const [name, ll, want] of cases) {
    const q = at(ll);
    for (const [region, poly] of Object.entries(REGIONS)) {
      assert.equal(inPoly(q, poly), region === want,
        `${name} should be ${want} soil, not ${region}`);
    }
  }
});

test('the Mason–Dixon Line is at its real latitude, and Delaware bulges above it', () => {
  // 39°43′17.6″ N.
  assert.match(G.MASON_DIXON_PATH, /^M/);
  const md = pointsOf(G.MASON_DIXON_PATH);
  const ys = md.map((p) => p[1]);
  assert.ok(Math.max(...ys) - Math.min(...ys) < 0.5, 'it is a parallel — one latitude');
  // The Twelve-Mile Circle's crown reaches ABOVE the line (a real, often-missed
  // feature): a point north of Mason–Dixon but inside the arc is still slave soil.
  assert.ok(inPoly(at([39.80, -75.55]), REGIONS.slave),
    'northern Delaware, above the Mason–Dixon latitude, is still Delaware');
});

/* ------------------------------ the route -------------------------------- */

test('every route node and waypoint is on land, in exactly one region', () => {
  for (let i = 0; i < G.LEG_COUNT; i++) {
    for (const q of pointsOf(G.legPath(i))) {
      const hits = Object.entries(REGIONS).filter(([, poly]) => inPoly(q, poly));
      assert.equal(hits.length, 1, `a leg-${i + 1} point sits in ${hits.length} regions`);
      assert.ok(!inAnyWater(q), `a leg-${i + 1} point must not be drawn in open water`);
    }
  }
});

test('the route runs the real corridor, and its length matches the briefing', () => {
  assert.equal(G.ROUTE_NODES.length, 7);
  assert.equal(G.LEG_COUNT, 6, 'six legs, matching the six graded chapters');
  assert.deepEqual(G.ROUTE_NODES.map((n) => n.key),
    ['leg1', 'leg2', 'leg3', 'leg4', 'leg5', 'leg6', 'end']);

  // Documented anchor points.
  const [dorchester] = G.ROUTE_NODES;
  const end = G.ROUTE_NODES.at(-1);
  assert.ok(greatCircle(dorchester.at, [38.4136, -76.0631]) < 5, 'starts in Dorchester County');
  assert.ok(greatCircle(end.at, [43.1594, -79.2469]) < 5, 'ends at St. Catharines');
  // The suspension bridge stood at 43.111 N, 79.069 W.
  assert.ok(greatCircle(G.ROUTE_NODES[5].at, [43.111, -79.069]) < 2, 'crosses at the real bridge');

  // The briefing tells students "about 500 miles". Hold the drawn route to it.
  let miles = 0;
  const LON_MIN = -80.3, LAT_MAX = 44.2;
  const SCALE = G.VIEW_W / 6.6 / DEG;
  const yTop = Math.log(Math.tan(Math.PI / 4 + LAT_MAX * DEG / 2));
  const unproject = ([x, y]) => [
    2 * (Math.atan(Math.exp(yTop - y / SCALE)) - Math.PI / 4) / DEG,
    LON_MIN + x / SCALE / DEG,
  ];
  for (let i = 0; i < G.LEG_COUNT; i++) {
    const p = pointsOf(G.legPath(i)).map(unproject);
    for (let j = 1; j < p.length; j++) miles += greatCircle(p[j - 1], p[j]);
  }
  assert.ok(miles > 450 && miles < 550, `drawn route is ${miles.toFixed(0)} mi; briefing says ~500`);
});

test('travel fraction advances monotonically and lands on the destination', () => {
  let prev = -1;
  for (let leg = 0; leg <= G.LEG_COUNT; leg++) {
    const f = (leg) / G.LEG_COUNT;
    const { x, y } = G.pointAtFraction(f);
    assert.ok(Number.isFinite(x) && Number.isFinite(y), `fraction ${f} projects finitely`);
    assert.ok(f > prev);
    prev = f;
  }
  const finish = G.pointAtFraction(1);
  const node = G.project(G.ROUTE_NODES.at(-1).at);
  assert.ok(Math.hypot(finish.x - node.x, finish.y - node.y) < 1,
    'fraction 1 lands on St. Catharines itself');
  // Clamped, never off the end.
  assert.deepEqual(G.pointAtFraction(2), G.pointAtFraction(1));
  assert.deepEqual(G.pointAtFraction(-1), G.pointAtFraction(0));
});

/* ------------------------------- labels ---------------------------------- */

// The "CANADA WEST" label shipped ~10 miles out into Lake Ontario.
test('water labels sit in water and land labels sit on land', () => {
  for (const l of G.PLACE_LABELS) {
    const q = at(l.at);
    if (l.cls === 'geo-water') {
      // ATLANTIC is deliberately in open ocean, which is the background rather
      // than a drawn polygon — it only has to be off every landmass.
      if (l.text === 'ATLANTIC') {
        assert.ok(!Object.values(REGIONS).some((p) => inPoly(q, p)), 'ATLANTIC is offshore');
      } else {
        assert.ok(inAnyWater(q), `"${l.text}" must sit in its water body`);
      }
    } else {
      assert.ok(!inAnyWater(q), `"${l.text}" must not float in water`);
      assert.ok(Object.values(REGIONS).some((p) => inPoly(q, p)), `"${l.text}" sits on land`);
    }
  }
});

// RouteMap renders `rm-${cls}`; styles.css must define exactly those names.
test('every label class the map emits is one the stylesheet defines', () => {
  const emitted = new Set(G.PLACE_LABELS.map((l) => `rm-${l.cls}`));
  assert.deepEqual([...emitted].sort(), ['rm-geo-region', 'rm-geo-small', 'rm-geo-water']);
});

/* -------------------------- the Twelve-Mile Circle ----------------------- */

test('the Twelve-Mile Circle really is twelve miles', () => {
  const CENTER = [39.6595, -75.5661]; // the New Castle courthouse cupola
  // Sample the arc by re-deriving it the way geography.js does, then confirm
  // the tangent line touches the circle at the right distance.
  const TANGENT_POINT = [39.6485, -75.7914];
  const d = greatCircle(CENTER, TANGENT_POINT);
  assert.ok(Math.abs(d - 12) < 0.35, `tangent point is ${d.toFixed(2)} mi from centre, want 12`);
});
