// ---------- Headout blimp, built like a modelled asset: one main body + parts attached to it ----------
// Body: a hull of revolution whose profile is measured from the logo outline (radius 1, nose toward +X).
// Windows: two crescent panels per side, generated ON the hull surface from the logo's cut-out paths,
//          so they wrap the body and close to a point at both tips (no painted texture, no seams).
// Fins: four copies of the logo's tail fin in a +. Gondola: the logo's gondola, given depth.
const BLIMP_EDGES = {"U": {"x": [-1.5007, -1.5004, -1.4993, -1.4975, -1.4951, -1.4919, -1.488, -1.4834, -1.4781, -1.4721, -1.4655, -1.4581, -1.45, -1.4413, -1.4319, -1.4218, -1.411, -1.3996, -1.3875, -1.3748, -1.3614, -1.3474, -1.3328, -1.3175, -1.3016, -1.2852, -1.2681, -1.2504, -1.2321, -1.2133, -1.1939, -1.174, -1.1535, -1.1325, -1.111, -1.0889, -1.0664, -1.0434, -1.0199, -0.9959, -0.9715, -0.9467, -0.9214, -0.8957, -0.8696, -0.8431, -0.8163, -0.7891, -0.7615, -0.7336, -0.7054, -0.6769, -0.6482, -0.6191, -0.5898, -0.5602, -0.5304, -0.5004, -0.4702, -0.4398, -0.4093, -0.3786, -0.3477, -0.3168, -0.2857, -0.2546, -0.2234, -0.1921, -0.1608, -0.1294, -0.0981, -0.0668, -0.0354, -0.0042, 0.0271, 0.0582, 0.0893, 0.1202, 0.151, 0.1817, 0.2123, 0.2427, 0.2729, 0.3029, 0.3327, 0.3622, 0.3916, 0.4206, 0.4494, 0.4779, 0.5061, 0.534, 0.5615, 0.5887, 0.6156, 0.6421, 0.6681, 0.6938, 0.7191, 0.744, 0.7684, 0.7923, 0.8158, 0.8389, 0.8614, 0.8834, 0.905, 0.926, 0.9465, 0.9664, 0.9858, 1.0046, 1.0229, 1.0405, 1.0576, 1.0741, 1.09, 1.1052, 1.1199, 1.1339, 1.1473, 1.16, 1.1721, 1.1835, 1.1942, 1.2043, 1.2138, 1.2225, 1.2305, 1.2379, 1.2446, 1.2506, 1.2559, 1.2605, 1.2643, 1.2675, 1.27, 1.2718, 1.2728, 1.2732], "lo": [0.1453, 0.1455, 0.146, 0.1468, 0.148, 0.1494, 0.1512, 0.1532, 0.1555, 0.158, 0.1608, 0.1638, 0.1669, 0.1703, 0.1738, 0.1774, 0.1811, 0.1849, 0.1888, 0.1927, 0.1967, 0.2007, 0.2048, 0.2088, 0.2128, 0.2169, 0.2209, 0.2248, 0.2287, 0.2326, 0.2365, 0.2403, 0.244, 0.2477, 0.2514, 0.255, 0.2585, 0.262, 0.2654, 0.2688, 0.2721, 0.2754, 0.2786, 0.2817, 0.2849, 0.2879, 0.291, 0.2939, 0.2969, 0.2998, 0.3026, 0.3055, 0.3082, 0.311, 0.3137, 0.3164, 0.3191, 0.3217, 0.3243, 0.3269, 0.3294, 0.3319, 0.3344, 0.3369, 0.3394, 0.3418, 0.3443, 0.3467, 0.3491, 0.3514, 0.3538, 0.3561, 0.3585, 0.3608, 0.3631, 0.3654, 0.3676, 0.3699, 0.3721, 0.3742, 0.3763, 0.3783, 0.3803, 0.3822, 0.3841, 0.3859, 0.3876, 0.3892, 0.3908, 0.3922, 0.3936, 0.3949, 0.3961, 0.3971, 0.3981, 0.399, 0.3997, 0.4003, 0.4008, 0.4012, 0.4015, 0.4016, 0.4016, 0.4014, 0.4011, 0.4007, 0.4002, 0.3995, 0.3987, 0.3978, 0.3968, 0.3956, 0.3944, 0.3931, 0.3917, 0.3902, 0.3886, 0.3871, 0.3855, 0.3839, 0.3823, 0.3807, 0.3791, 0.3776, 0.3762, 0.3749, 0.3736, 0.3724, 0.3714, 0.3704, 0.3696, 0.3688, 0.3682, 0.3677, 0.3672, 0.3669, 0.3666, 0.3664, 0.3663, 0.3663], "hi": [0.1453, 0.1459, 0.1476, 0.1503, 0.1542, 0.159, 0.1649, 0.1716, 0.1792, 0.1876, 0.1967, 0.2065, 0.2168, 0.2275, 0.2387, 0.2502, 0.262, 0.274, 0.2862, 0.2985, 0.3108, 0.3231, 0.3353, 0.3475, 0.3596, 0.3716, 0.3834, 0.3951, 0.4066, 0.4178, 0.4289, 0.4398, 0.4504, 0.4608, 0.471, 0.481, 0.4907, 0.5003, 0.5096, 0.5186, 0.5275, 0.5362, 0.5446, 0.5528, 0.5609, 0.5687, 0.5764, 0.5839, 0.5912, 0.5983, 0.6053, 0.612, 0.6186, 0.6251, 0.6314, 0.6375, 0.6435, 0.6493, 0.655, 0.6605, 0.6658, 0.671, 0.6761, 0.681, 0.6857, 0.6903, 0.6947, 0.6989, 0.703, 0.7069, 0.7107, 0.7142, 0.7176, 0.7208, 0.7238, 0.7265, 0.7291, 0.7314, 0.7335, 0.7355, 0.7372, 0.7387, 0.74, 0.7411, 0.742, 0.7426, 0.7431, 0.7433, 0.7433, 0.7431, 0.7426, 0.7419, 0.741, 0.7398, 0.7383, 0.7367, 0.7347, 0.7325, 0.73, 0.7272, 0.7241, 0.7207, 0.717, 0.713, 0.7087, 0.704, 0.6989, 0.6935, 0.6877, 0.6815, 0.6748, 0.6678, 0.6602, 0.6523, 0.6438, 0.6349, 0.6254, 0.6155, 0.605, 0.5939, 0.5824, 0.5703, 0.5578, 0.5447, 0.5312, 0.5174, 0.5032, 0.4887, 0.4742, 0.4597, 0.4454, 0.4314, 0.4182, 0.4058, 0.3946, 0.3849, 0.377, 0.3711, 0.3675, 0.3663]}, "L": {"x": [-1.5302, -1.5299, -1.5288, -1.527, -1.5245, -1.5212, -1.5173, -1.5126, -1.5072, -1.5012, -1.4944, -1.4869, -1.4787, -1.4698, -1.4603, -1.45, -1.4391, -1.4275, -1.4152, -1.4023, -1.3887, -1.3745, -1.3596, -1.3441, -1.3279, -1.3112, -1.2938, -1.2759, -1.2573, -1.2382, -1.2185, -1.1983, -1.1774, -1.1561, -1.1342, -1.1118, -1.0889, -1.0655, -1.0417, -1.0173, -0.9925, -0.9673, -0.9416, -0.9155, -0.889, -0.8621, -0.8348, -0.8072, -0.7792, -0.7508, -0.7222, -0.6932, -0.664, -0.6345, -0.6047, -0.5746, -0.5444, -0.5139, -0.4832, -0.4523, -0.4213, -0.3901, -0.3588, -0.3273, -0.2958, -0.2641, -0.2324, -0.2006, -0.1688, -0.137, -0.1051, -0.0733, -0.0415, -0.0097, 0.022, 0.0537, 0.0852, 0.1167, 0.148, 0.1792, 0.2103, 0.2411, 0.2718, 0.3023, 0.3326, 0.3626, 0.3924, 0.4219, 0.4512, 0.4801, 0.5088, 0.5371, 0.5651, 0.5927, 0.62, 0.6469, 0.6734, 0.6995, 0.7252, 0.7504, 0.7753, 0.7996, 0.8235, 0.8469, 0.8698, 0.8922, 0.914, 0.9354, 0.9562, 0.9764, 0.9961, 1.0153, 1.0338, 1.0518, 1.0691, 1.0859, 1.102, 1.1175, 1.1324, 1.1466, 1.1602, 1.1731, 1.1854, 1.197, 1.2079, 1.2182, 1.2278, 1.2366, 1.2448, 1.2523, 1.2591, 1.2652, 1.2706, 1.2752, 1.2792, 1.2824, 1.2849, 1.2867, 1.2878, 1.2882], "lo": [-0.5216, -0.5219, -0.5225, -0.5236, -0.5251, -0.5269, -0.5292, -0.5317, -0.5346, -0.5377, -0.5411, -0.5446, -0.5483, -0.5522, -0.5562, -0.5602, -0.5643, -0.5684, -0.5725, -0.5766, -0.5807, -0.5847, -0.5887, -0.5927, -0.5965, -0.6003, -0.604, -0.6077, -0.6113, -0.6148, -0.6182, -0.6215, -0.6248, -0.628, -0.6311, -0.6341, -0.6371, -0.64, -0.6428, -0.6456, -0.6483, -0.6509, -0.6535, -0.656, -0.6585, -0.6609, -0.6632, -0.6655, -0.6677, -0.6699, -0.672, -0.6741, -0.6761, -0.678, -0.6799, -0.6817, -0.6835, -0.6851, -0.6867, -0.6882, -0.6897, -0.691, -0.6923, -0.6935, -0.6945, -0.6955, -0.6963, -0.697, -0.6976, -0.6981, -0.6984, -0.6986, -0.6986, -0.6984, -0.698, -0.6975, -0.6967, -0.6955, -0.6943, -0.6931, -0.6917, -0.6901, -0.6884, -0.6865, -0.6844, -0.6822, -0.6798, -0.6772, -0.6744, -0.6715, -0.6683, -0.665, -0.6614, -0.6576, -0.6537, -0.6494, -0.645, -0.6403, -0.6353, -0.6301, -0.6246, -0.6188, -0.6127, -0.6063, -0.5995, -0.5924, -0.585, -0.5771, -0.5689, -0.5602, -0.5511, -0.5416, -0.5315, -0.5209, -0.5099, -0.4982, -0.486, -0.4732, -0.4598, -0.4458, -0.4312, -0.4159, -0.4, -0.3834, -0.3663, -0.3486, -0.3305, -0.312, -0.2932, -0.2742, -0.2553, -0.2367, -0.2188, -0.2017, -0.1861, -0.1722, -0.1608, -0.1521, -0.1467, -0.1449], "hi": [-0.5216, -0.5214, -0.5209, -0.5199, -0.5185, -0.5168, -0.5148, -0.5124, -0.5098, -0.5068, -0.5036, -0.5002, -0.4966, -0.4928, -0.4889, -0.4848, -0.4807, -0.4765, -0.4723, -0.468, -0.4637, -0.4594, -0.4552, -0.451, -0.4468, -0.4428, -0.4388, -0.4348, -0.431, -0.4272, -0.4236, -0.42, -0.4166, -0.4133, -0.41, -0.4069, -0.4039, -0.4009, -0.3981, -0.3954, -0.3928, -0.3902, -0.3878, -0.3855, -0.3832, -0.3811, -0.379, -0.377, -0.3751, -0.3732, -0.3715, -0.3698, -0.3681, -0.3665, -0.365, -0.3636, -0.3621, -0.3608, -0.3595, -0.3582, -0.357, -0.3558, -0.3546, -0.3535, -0.3524, -0.3513, -0.3502, -0.3492, -0.3481, -0.3471, -0.3461, -0.3451, -0.3441, -0.3431, -0.342, -0.341, -0.34, -0.3389, -0.3378, -0.3367, -0.3355, -0.3342, -0.3329, -0.3315, -0.33, -0.3285, -0.3268, -0.3251, -0.3233, -0.3215, -0.3195, -0.3174, -0.3153, -0.3131, -0.3107, -0.3083, -0.3057, -0.3031, -0.3003, -0.2974, -0.2945, -0.2914, -0.2882, -0.2848, -0.2814, -0.2778, -0.2742, -0.2704, -0.2665, -0.2624, -0.2583, -0.254, -0.2497, -0.2452, -0.2406, -0.2359, -0.2312, -0.2263, -0.2214, -0.2165, -0.2115, -0.2064, -0.2014, -0.1964, -0.1914, -0.1865, -0.1817, -0.177, -0.1725, -0.1682, -0.1642, -0.1604, -0.157, -0.1539, -0.1512, -0.149, -0.1472, -0.1459, -0.1452, -0.1449]}};
function makeBlimpKit(T) {
  const LOGO_C = [380, 180.9], R0 = 176, TILT = 5.8 * Math.PI / 180, ct = Math.cos(TILT), st = Math.sin(TILT);
  const L2H = (x, y) => { const dx = x - LOGO_C[0], dy = -(y - LOGO_C[1]); return [(dx * ct + dy * st) / R0, (-dx * st + dy * ct) / R0]; };
  const NOSE = 1.5, TAIL = 1.949;
  const rAt = x => x >= 0 ? Math.sqrt(Math.max(0, 1 - (x / NOSE) ** 2)) : Math.pow(Math.max(0, 1 - (x / TAIL) ** 2), 0.88);

  // The logo body is not round: its top and bottom edges (from the logo outline) give each slice its own height and centre.
  const cub = (p0, p1, p2, p3, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]); });
  const TOP = [...cub([140.486, 111.617], [207.763, 62.422], [295.022, 18.1137], [361.484, 7.57969], 60), ...cub([361.484, 7.57969], [489.685, -12.6739], [626.845, 35.761], [643.732, 142.079], 90)].map(([x, y]) => L2H(x, y));
  const BOT = [...cub([175.021, 324.959], [208.143, 335.059], [244.306, 343.041], [279.873, 347.873], 20), [515.803, 315.294], ...cub([515.803, 315.294], [596.22, 277.827], [655.461, 216.252], [643.732, 142.079], 90)].map(([x, y]) => L2H(x, y));
  const edgeAt = (P, x) => { for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i]; if (x0 !== x1 && (x - x0) * (x - x1) <= 0) return y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return null; };
  const XE = Math.max(TOP[0][0], BOT[0][0]);   // where the fins take over; behind it the body just tapers
  const slice = x => {
    const xe = Math.max(x, XE), t = edgeAt(TOP, xe), b = edgeAt(BOT, xe);
    if (t == null || b == null) return { c: 0, hw: rAt(x) };
    return { c: (t + b) / 2, hw: (t - b) / 2 * (x < XE ? rAt(x) / rAt(XE) : 1) };
  };

  // body
  const prof = [], xj = -0.9 * TAIL, rj = rAt(xj), capL = rj * 0.62;
  for (let i = 0; i <= 14; i++) { const a = (i / 14) * Math.PI / 2; prof.push(new T.Vector2(rj * Math.sin(a), xj - capL * Math.cos(a))); }
  for (let i = 1; i <= 140; i++) { const k = i / 140, x = xj + (NOSE - xj) * (0.5 - 0.5 * Math.cos(k * Math.PI)); prof.push(new T.Vector2(i === 140 ? 0 : rAt(x), x)); }
  const hullGeo = new T.LatheGeometry(prof, 192); hullGeo.rotateZ(-Math.PI / 2);
  { const NX = L2H(643.732, 142.079)[0] / NOSE, a = hullGeo.attributes.position;   // NX: reach the logo's nose tip exactly
    for (let i = 0; i < a.count; i++) { const x0 = a.getX(i), x = x0 > 0 ? x0 * NX : x0, r = rAt(Math.max(x0, xj)), { c, hw } = slice(Math.max(x, xj)), k = r > 1e-4 ? hw / r : 0; a.setXYZ(i, x, c + a.getY(i) * k, a.getZ(i) * k); } }
  hullGeo.computeVertexNormals();

  // window panels: a (along-axis) x (across) grid between the lower and upper edge, lifted 0.4% off the body
  const panel = (E, side) => {
    const NU = E.x.length, NV = 14, pos = [], idx = [];
    for (let i = 0; i < NU; i++) {
      const x = E.x[i], r = rAt(x), { c, hw } = slice(x);
      for (let j = 0; j <= NV; j++) {
        const Y = r * (E.lo[i] + (E.hi[i] - E.lo[i]) * (j / NV));   // the window edge height in the logo
        const h = Math.max(-0.999, Math.min(0.999, (Y - c) / hw));
        pos.push(x, c + 1.004 * hw * h, side * 1.004 * hw * Math.sqrt(1 - h * h));
      }
    }
    for (let i = 0; i < NU - 1; i++) for (let j = 0; j < NV; j++) {
      const a = i * (NV + 1) + j, b = a + NV + 1;
      if (side > 0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
    // normals straight from the hull surface (y^2 + z^2 = r(x)^2), so panels shade exactly like the body under them
    const nor = [];
    for (let k = 0; k < pos.length; k += 3) { const x = pos[k], r = rAt(x), rp = (rAt(x + 1e-3) - rAt(x - 1e-3)) / 2e-3, nx = -r * rp, ny = pos[k + 1], nz = pos[k + 2], m = Math.hypot(nx, ny, nz) || 1; nor.push(nx / m, ny / m, nz / m); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
  };
  const winGeos = [panel(BLIMP_EDGES.U, 1), panel(BLIMP_EDGES.L, 1), panel(BLIMP_EDGES.U, -1), panel(BLIMP_EDGES.L, -1)];
  const interp = (xs, ys, x) => { if (x <= xs[0]) return ys[0]; for (let i = 1; i < xs.length; i++) if (x <= xs[i]) { const k = (x - xs[i - 1]) / (xs[i] - xs[i - 1]); return ys[i - 1] + (ys[i] - ys[i - 1]) * k; } return ys[ys.length - 1]; };
  const BAND = (() => {
    const U = BLIMP_EDGES.U, L = BLIMP_EDGES.L, x0 = Math.max(U.x[0], L.x[0]) + 0.02, x1 = Math.min(U.x[U.x.length - 1], L.x[L.x.length - 1]) - 0.02, N = 140, o = { x: [], lo: [], hi: [] };
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), x = x0 + (x1 - x0) * (0.5 - 0.5 * Math.cos(Math.PI * u));
      const top = interp(U.x, U.lo, x), bot = interp(L.x, L.hi, x), c = (top + bot) / 2, w = (top - bot) / 2 * Math.pow(Math.sin(Math.PI * u), 0.55);
      o.x.push(x); o.lo.push(c - w); o.hi.push(c + w);
    }
    return o;
  })();
  const bandGeos = [panel(BAND, 1), panel(BAND, -1)];

  const shapeFrom = segs => { const s = new T.Shape(); for (const g of segs) { const P = []; for (let i = 1; i < g.length; i += 2) P.push(...L2H(g[i], g[i + 1])); if (g[0] === 'M') s.moveTo(P[0], P[1]); else if (g[0] === 'L') s.lineTo(P[0], P[1]); else s.bezierCurveTo(...P); } return s; };
  const extrude = (shape, depth, bevel, bsize) => { const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bsize, bevelSegments: 6, curveSegments: 32 }); g.translate(0, 0, -depth / 2); g.computeVertexNormals(); return g; };
  // the whole tail from the logo outline: top fin, the neck, bottom fin (a different, longer shape), closed inside the hull
  const finGeo = extrude(shapeFrom([['M', 200, 140], ['L', 140.486, 111.617], ['C', 138.314, 108.576, 134.731, 104.884, 129.138, 102.603], ['C', 118.604, 98.3138, 9.40781, 90.6576, 1.20862, 108.413], ['C', -6.93627, 126.061, 28.1954, 194.532, 43.4535, 210.659], ['C', 38.5665, 220.759, 36.5031, 230.044, 37.752, 238.026], ['C', 39.0552, 246.171, 43.8878, 254.37, 51.544, 262.46], ['C', 42.0417, 282.768, 29.8786, 358.353, 43.0734, 372.579], ['C', 56.3767, 386.914, 157.862, 345.918, 166.55, 338.588], ['C', 171.871, 334.081, 174.098, 328.597, 175.021, 324.959], ['L', 205, 300], ['L', 235, 220]]), 0.07, 0.035, 0.004);
  const gondGeo = extrude(shapeFrom([['M', 279.873, 347.873], ['L', 307.728, 375.349], ['C', 316.959, 384.471, 329.339, 389.792, 342.317, 390.009], ['C', 356.109, 390.281, 376.199, 389.575, 400.96, 385.666], ['C', 429.087, 381.213, 454.662, 373.991, 471.495, 368.561], ['C', 484.309, 364.435, 494.952, 355.421, 501.196, 343.475], ['L', 515.803, 315.294], ['L', 400, 300]]), 0.34, 0.16, 0.004);

  // one shader for every part: 0 = flat colour (logo), 1 = soft light, 2 = cartoon cel shading (lit / shadow tones)
  const U = { uLook: { value: 2 }, uSoft: { value: 0.35 } };
  const vert = `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = -mv.xyz; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * mv; }`;
  const frag = `uniform float uLook; uniform float uSoft; uniform vec3 uLit; uniform vec3 uShade; varying vec3 vN; varying vec3 vV;
    void main(){
      vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
      vec3 L = normalize(vec3(-0.45, 0.75, 0.5));
      float d = dot(n, L), rim = pow(1.0 - max(dot(n, normalize(vV)), 0.0), 3.0);
      vec3 soft = uLit * (0.74 + 0.26 * max(d, 0.0) + 0.05 * rim);
      float w = 0.015 + uSoft * 0.35, t = smoothstep(0.38 - w, 0.38 + w, d * 0.5 + 0.5);
      float hi = smoothstep(0.86, 0.95, d) * 0.12;                  // a small soft highlight on the top, like the reference
      vec3 toon = mix(uShade, uLit, t) + hi;
      gl_FragColor = vec4(uLook < 0.5 ? uLit : uLook < 1.5 ? soft : toon, 1.0);
    }`;
  const material = (lift) => new T.ShaderMaterial({ uniforms: { uLook: U.uLook, uSoft: U.uSoft, uLit: { value: new T.Color() }, uShade: { value: new T.Color() } }, vertexShader: vert, fragmentShader: frag, side: lift ? T.DoubleSide : T.FrontSide, polygonOffset: !!lift, polygonOffsetFactor: lift ? -2 : 0, polygonOffsetUnits: lift ? -2 : 0 });
  const bodyMat = material(false), winMat = material(true), bandMat = material(true);
  const PAL = { purps: ['#8a2bff', '#5512c4'], white: ['#ffffff', '#d9c9ff'], win: ['#6a12de', '#4a0aa8'], band: ['#ffffff', '#ddd0ff'] };
  const setCol = (m, [a, b]) => { m.uniforms.uLit.value.set(a); m.uniforms.uShade.value.set(b); };
  // look: { shade: 'toon' | 'soft' | 'flat', body: 'purps' | 'white', soft: 0..1 }
  function setLook(o) {
    U.uLook.value = o.shade === 'flat' ? 0 : o.shade === 'soft' ? 1 : 2;
    if (o.soft != null) U.uSoft.value = o.soft;
    const purps = o.body !== 'white';
    setCol(bodyMat, purps ? PAL.purps : PAL.white);
    setCol(winMat, purps ? PAL.band : PAL.win);    // like the logo: the two windows (top and bottom) are the stripes, the band between is body colour
    setCol(bandMat, PAL.band);
    bandMat.visible = false;
  }
  setLook({ shade: 'toon', body: 'purps' });

  const centre = new T.Vector3();
  const build = () => {
    const g = new T.Group();
    g.add(new T.Mesh(hullGeo, bodyMat));
    winGeos.forEach(w => g.add(new T.Mesh(w, winMat)));
    bandGeos.forEach(w => g.add(new T.Mesh(w, bandMat)));
    g.add(new T.Mesh(finGeo, bodyMat)); // one upright tail, exactly the logo's outline; no side fins
    g.add(new T.Mesh(gondGeo, bodyMat));
    if (!centre.lengthSq()) new T.Box3().setFromObject(g).getCenter(centre);
    g.children.forEach(ch => ch.position.sub(centre));
    const wrap = new T.Group(); wrap.add(g); return wrap;
  };
  return { build, U, setLook, bodyMat, winMat, bandMat, length: NOSE + TAIL + 0.35 };
}
