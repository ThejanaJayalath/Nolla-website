/**
 * Particle Earth — coarse continent outlines ([lon, lat] degrees) rasterised
 * with point-in-polygon on an even Fibonacci sphere.  No image / network needed.
 */
type Poly = [number, number][];

const LAND: Poly[] = [
  // North America
  [[-168,66],[-156,71],[-140,69.5],[-125,69],[-110,68],[-95,68],[-90,64],[-94,59],[-85,55],[-80,52],[-78,58],[-72,61],[-65,60],[-60,55],[-56,52],[-66,45],[-70,42],[-75,38],[-76,35],[-81,31],[-80,26],[-83,29],[-89,30],[-94,29],[-97,26],[-97,21],[-92,19],[-87,21],[-88,16],[-83,10],[-79,9],[-83,8],[-86,11],[-92,15],[-96,16],[-105,20],[-109,24],[-112,29],[-117,32],[-121,35],[-124,40],[-124,47],[-128,51],[-134,57],[-140,60],[-150,60],[-155,57],[-163,55],[-158,58],[-165,61]],
  // Greenland
  [[-73,78],[-60,82],[-30,83],[-20,78],[-20,70],[-30,67],[-42,60],[-50,63],[-55,68],[-60,76]],
  // South America
  [[-78,9],[-72,12],[-62,10],[-52,5],[-50,0],[-44,-2],[-35,-6],[-38,-13],[-40,-22],[-48,-26],[-53,-34],[-58,-38],[-62,-40],[-65,-45],[-68,-52],[-72,-54],[-75,-48],[-73,-40],[-71,-30],[-70,-18],[-76,-14],[-81,-5],[-80,0],[-77,4]],
  // Eurasia
  [[-10,37],[-9,43],[-1,46],[-4,48],[2,51],[8,54],[9,57],[5,60],[6,63],[15,69],[25,71],[35,69],[45,68],[60,69],[68,72],[80,73],[100,77],[113,74],[130,71],[150,71],[170,70],[180,66],[178,62],[165,60],[160,54],[156,51],[150,59],[140,54],[135,44],[129,40],[126,37],[122,40],[121,31],[120,24],[110,20],[108,16],[106,10],[103,2],[100,6],[98,16],[94,17],[92,21],[88,22],[86,20],[80,15],[78,8],[76,10],[73,18],[72,21],[67,24],[62,25],[57,26],[56,26],[59,22],[52,16],[44,12],[43,15],[39,21],[35,28],[34,31],[36,35],[30,36],[27,37],[23,36],[19,41],[14,45],[12,44],[18,40],[16,38],[12,41],[9,44],[3,43],[0,39],[-5,36]],
  // Africa
  [[-17,21],[-16,28],[-10,35],[-6,36],[10,37],[11,33],[20,31],[25,32],[32,31],[34,28],[38,20],[43,12],[51,12],[48,5],[40,-3],[40,-15],[35,-24],[32,-29],[27,-34],[20,-35],[18,-32],[14,-22],[12,-13],[13,-6],[9,3],[5,6],[-4,5],[-8,4],[-13,8],[-17,14]],
  // Australia
  [[114,-22],[122,-18],[130,-12],[136,-12],[142,-11],[146,-19],[153,-26],[151,-34],[145,-38],[138,-35],[131,-31],[124,-34],[115,-34],[114,-27]],
  // British Isles, Japan, SE-Asia islands, Madagascar, Sri Lanka, NZ
  [[-10,52],[-6,58],[-3,59],[2,53],[1,51],[-5,50]],
  [[130,31],[135,34],[141,38],[142,45],[140,41],[133,36]],
  [[95,5],[106,-6],[104,-5],[98,0]],
  [[109,2],[117,7],[119,1],[116,-4],[110,-3]],
  [[44,-25],[50,-15],[47,-12],[43,-17]],
  [[79.8,9.8],[81.8,7.5],[81,6],[80,5.9],[79.7,7.5]],
  [[172,-35],[178,-38],[174,-41],[167,-46],[170,-44]],
  // Antarctica
  [[-180,-72],[180,-72],[180,-90],[-180,-90]],
];

function inPoly(lon: number, lat: number, p: Poly): boolean {
  let inside = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i], [xj, yj] = p[j];
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const isLand = (lon: number, lat: number) => LAND.some(p => inPoly(lon, lat, p));

/* Sri Lanka — highlighted: it's where NIOLLA lives */
const SL = { lon: 80.7, lat: 7.6 };

export type Globe = {
  pos: Float32Array;   // xyz on a sphere of radius R
  kind: Uint8Array;    // 0 land · 1 ocean · 2 orbit ring · 3 halo
  home: Float32Array;  // 1 for the Sri Lanka highlight, else 0
};

export function generateGlobe(count: number, R: number): Globe {
  const pos = new Float32Array(count * 3);
  const kind = new Uint8Array(count);
  const home = new Float32Array(count);

  const LAND_N = Math.floor(count * 0.50);
  const OCEAN_N = Math.floor(count * 0.18);
  const RING_N = Math.floor(count * 0.10);

  /* even Fibonacci candidates → split land / ocean */
  const land: number[][] = [], ocean: number[][] = [];
  const cand = 9000, ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < cand; i++) {
    const y = 1 - (i / (cand - 1)) * 2;
    const r = Math.sqrt(1 - y * y), th = ga * i;
    const lat = Math.asin(y) * 180 / Math.PI;
    let lon = ((th * 180 / Math.PI + 180) % 360 + 360) % 360 - 180;
    const pt = [r * Math.cos(th), y, r * Math.sin(th), lon, lat];
    (isLand(lon, lat) ? land : ocean).push(pt);
  }

  let idx = 0;
  const put = (p: number[], k: number) => {
    pos[idx * 3] = p[0] * R; pos[idx * 3 + 1] = p[1] * R; pos[idx * 3 + 2] = p[2] * R;
    kind[idx] = k;
    if (k === 0) {
      const dl = Math.abs(p[3] - SL.lon), dt = Math.abs(p[4] - SL.lat);
      if (dl < 5 && dt < 5) home[idx] = 1;
    }
    idx++;
  };

  /* land: keep Sri Lanka's neighbourhood fully, thin the rest to fit */
  const stride = Math.max(1, land.length / LAND_N);
  for (let f = 0; f < land.length && idx < LAND_N; f += stride) put(land[Math.floor(f)], 0);
  /* make sure the highlight exists even if thinned away */
  for (const p of land) {
    if (Math.abs(p[3] - SL.lon) < 3 && Math.abs(p[4] - SL.lat) < 3 && idx < LAND_N + 40) put(p, 0);
  }
  const landEnd = idx;

  /* ocean: sparse dim dots */
  const os = Math.max(1, ocean.length / OCEAN_N);
  for (let f = 0; f < ocean.length && idx < landEnd + OCEAN_N; f += os) put(ocean[Math.floor(f)], 1);

  /* orbit ring (tilted) */
  for (let k = 0; k < RING_N && idx < count; k++) {
    const a = (k / RING_N) * Math.PI * 2;
    const rr = R * 1.32;
    const x = rr * Math.cos(a), z = rr * Math.sin(a);
    const tilt = 0.42; // radians
    pos[idx * 3] = x;
    pos[idx * 3 + 1] = z * Math.sin(tilt);
    pos[idx * 3 + 2] = z * Math.cos(tilt);
    kind[idx] = 2; idx++;
  }

  /* halo — faint shell of stars around the planet */
  while (idx < count) {
    const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    const rr = R * (1.5 + Math.random() * 0.9);
    pos[idx * 3] = rr * Math.sin(ph) * Math.cos(th);
    pos[idx * 3 + 1] = rr * Math.cos(ph);
    pos[idx * 3 + 2] = rr * Math.sin(ph) * Math.sin(th);
    kind[idx] = 3; idx++;
  }
  return { pos, kind, home };
}
