/* 立体几何：棱柱、棱锥、棱台、旋转体和翻折。多面体画隐藏线，圆柱圆锥圆台和球按轮廓画。 */
(function (root) {
  const M = () => root.ChuanMath;

  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function mul(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function norm(a) {
    const L = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / L, a[1] / L, a[2] / L];
  }
  function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; }
  function lerp(a, b, t) { return add(mul(a, 1 - t), mul(b, t)); }

  function rodrigues(p, origin, axis, ang) {
    const k = norm(axis);
    const v = sub(p, origin);
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const crossed = cross(k, v);
    return add(origin, add(add(mul(v, c), mul(crossed, s)), mul(k, dot(k, v) * (1 - c))));
  }

  function slerp(a, b, t) {
    const u = norm(a);
    const v = norm(b);
    let c = Math.max(-1, Math.min(1, dot(u, v)));
    const omega = Math.acos(c);
    if (omega < 1e-4) return u;
    const s = Math.sin(omega);
    return add(mul(u, Math.sin((1 - t) * omega) / s), mul(v, Math.sin(t * omega) / s));
  }

  function degLabel(rad) {
    const d = (rad * 180) / Math.PI;
    if (Math.abs(d - 45) < 0.08) return "45°";
    if (Math.abs(d - 60) < 0.08) return "60°";
    if (Math.abs(d - 30) < 0.08) return "30°";
    if (Math.abs(d - 90) < 0.08) return "90°";
    return d.toFixed(1) + "°";
  }

  function plain(n) {
    return M().plainNum(n);
  }

  function ringBasis(normal) {
    let n = normal && normal.length === 3 ? normal : [0, 0, 1];
    if (Math.hypot(n[0], n[1], n[2]) < 1e-8) n = [0, 0, 1];
    n = norm(n);
    const tmp = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
    const u = norm(cross(n, tmp));
    const v = cross(n, u);
    return { u, v };
  }

  function sampleRing(ring, count) {
    const n = count || 72;
    if (!ring || !(ring.radius > 1e-4)) return [];
    const { u, v } = ringBasis(ring.normal);
    const pts = [];
    for (let i = 0; i < n; i += 1) {
      const t = (i / n) * Math.PI * 2;
      pts.push(add(ring.center, add(mul(u, Math.cos(t) * ring.radius), mul(v, Math.sin(t) * ring.radius))));
    }
    return pts;
  }

  function convexHull(items) {
    const pts = items.slice().sort((a, b) => a.x - b.x || a.y - b.y);
    if (pts.length <= 1) return pts;
    const turn = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const lower = [];
    pts.forEach((p) => {
      while (lower.length >= 2 && turn(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
      lower.push(p);
    });
    const upper = [];
    for (let i = pts.length - 1; i >= 0; i -= 1) {
      const p = pts[i];
      while (upper.length >= 2 && turn(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
      upper.push(p);
    }
    lower.pop();
    upper.pop();
    return lower.concat(upper);
  }

  function cubeBase(a) {
    const s = a || 2;
    const P = {
      A: [0, 0, 0], B: [s, 0, 0], C: [s, s, 0], D: [0, s, 0],
      A1: [0, 0, s], B1: [s, 0, s], C1: [s, s, s], D1: [0, s, s],
    };
    P.E = mid(P.A, P.B);
    P.F = mid(P.A1, P.B1);
    P.M = mid(P.B, P.C);
    const faces = [
      ["bottom", ["A", "B", "C", "D"]],
      ["top", ["A1", "B1", "C1", "D1"]],
      ["front", ["A", "B", "B1", "A1"]],
      ["right", ["B", "C", "C1", "B1"]],
      ["back", ["D", "C", "C1", "D1"]],
      ["left", ["A", "D", "D1", "A1"]],
    ];
    return { points: P, faces, style: "solid", center: [s / 2, s / 2, s / 2] };
  }

  function orient(ids, points, solidCenter) {
    const a = points[ids[0]];
    const b = points[ids[1]];
    const c = points[ids[2]];
    const n = cross(sub(b, a), sub(c, a));
    const center = ids.reduce((s, id) => add(s, points[id]), [0, 0, 0]).map((v) => v / ids.length);
    if (dot(n, sub(center, solidCenter)) < 0) return ids.slice().reverse();
    return ids.slice();
  }

  const catalog = [
    {
      id: "cube",
      title: "正方体",
      chapter: "必修第二册 8.5–8.6，选择性必修第一册 1.4",
      intro: "棱长按题目填。平行、垂直这些结论和棱长无关，坐标会按你填的棱长写。",
      fields: [
        { key: "a", label: "棱长", value: "2", min: 0.4, max: 8, step: 0.1, slide: true },
      ],
      proofs: [
        {
          id: "parallel",
          title: "线面平行",
          theorem: "平面外一条直线，若和这个平面内的一条直线平行，则它和这个平面平行。",
          view: { yaw: -0.85, pitch: 0.42 },
          steps: [
            {
              title: "先把线和面分开看",
              text: "E、F 分别是 AB、A₁B₁ 的中点。要证 EF ∥ 平面 BCC₁B₁。右侧面是目标平面，EF 在左前方，不在这个平面上。",
              hotFaces: ["right"],
              hotPoints: ["E", "F"],
              aux: [["E", "F"]],
            },
            {
              title: "在平面内找一条对照直线",
              text: "连接 BB₁。它就在右侧面里，而且是竖直的棱。",
              hotFaces: ["right"],
              hotLines: [["B", "B1"], ["E", "F"]],
              aux: [["E", "F"]],
            },
            {
              title: "说明这两条直线平行",
              text: "四边形 ABB₁A₁ 是正方形。E、F 是一组对边的中点，所以 EF 与 AA₁、BB₁ 都垂直于底面，方向相同。因此 EF ∥ BB₁。",
              hotLines: [["E", "F"], ["B", "B1"], ["A", "A1"]],
              aux: [["E", "F"]],
            },
            {
              title: "用判定定理收束",
              text: "BB₁ 在平面 BCC₁B₁ 内，EF 不在这个平面内，而且 EF ∥ BB₁。由线面平行的判定定理，EF ∥ 平面 BCC₁B₁。",
              hotFaces: ["right"],
              hotLines: [["E", "F"], ["B", "B1"]],
              aux: [["E", "F"]],
            },
            {
              title: "用空间向量再核一次",
              text: "以 A 为原点，AB、AD、AA₁ 为 x、y、z 轴，棱长为 a。E(a/2, 0, 0)，F(a/2, 0, a)，B(a, 0, 0)，B₁(a, 0, a)。EF=(0,0,a)=BB₁，所以平行。平面 x=a 的法向量是 (1,0,0)，与 EF 的数量积为 0，E 又不在这个平面上，结论相同。",
              hotFaces: ["right"],
              aux: [["E", "F"]],
              axes: true,
              view: { yaw: -0.7, pitch: 0.5 },
            },
          ],
        },
        {
          id: "perp",
          title: "线面垂直",
          theorem: "一条直线和平面内两条相交直线都垂直，则它和这个平面垂直。",
          view: { yaw: 0.95, pitch: 0.48 },
          steps: [
            {
              title: "看清要证的线和面",
              text: "要证 A₁C ⊥ 平面 AB₁D₁。先把截面 AB₁D₁ 涂出来，再看体对角线方向的线段 A₁C。",
              hotFaces: [],
              section: ["A", "B1", "D1"],
              hotLines: [["A1", "C"]],
            },
            {
              title: "建系",
              text: "以 A 为原点，AB、AD、AA₁ 分别为 x、y、z 轴，棱长为 a。这是人教 A 版处理正方体最稳的建系方式：三条棱两两垂直。",
              axes: true,
              section: ["A", "B1", "D1"],
              view: { yaw: 0.8, pitch: 0.55 },
            },
            {
              title: "写出要用的坐标",
              text: "A₁(0,0,a)，C(a,a,0)，B₁(a,0,a)，D₁(0,a,a)。于是 A₁C=(a,a,−a)，AB₁=(a,0,a)，AD₁=(0,a,a)。",
              axes: true,
              section: ["A", "B1", "D1"],
              hotLines: [["A1", "C"], ["A", "B1"], ["A", "D1"]],
            },
            {
              title: "先证垂直于平面内第一条直线",
              text: "A₁C·AB₁ = a²+0−a² = 0，所以 A₁C ⊥ AB₁。",
              section: ["A", "B1", "D1"],
              hotLines: [["A1", "C"], ["A", "B1"]],
            },
            {
              title: "再证垂直于平面内第二条直线",
              text: "A₁C·AD₁ = 0+a²−a² = 0，所以 A₁C ⊥ AD₁。",
              section: ["A", "B1", "D1"],
              hotLines: [["A1", "C"], ["A", "D1"]],
            },
            {
              title: "判定定理",
              text: "AB₁ 与 AD₁ 交于 A，而且都在平面 AB₁D₁ 内。因此 A₁C ⊥ 平面 AB₁D₁。垂足 H 在截面内部，图上的直角标记标在 H 处。",
              section: ["A", "B1", "D1"],
              hotLines: [["A1", "C"]],
              foot: true,
            },
          ],
        },
        {
          id: "dihedral",
          title: "二面角",
          theorem: "二面角的平面角，是用垂直于棱的平面去截这两个半平面，得到的两条射线的夹角。向量做法是做法向量，再对照图形决定要锐角还是钝角。",
          view: { yaw: -1.05, pitch: 0.62 },
          steps: [
            {
              title: "作出截面和交线",
              text: "看平面 A₁BC 和底面 ABCD。两个平面的交线是 BC。",
              section: ["A1", "B", "C"],
              hotFaces: ["bottom"],
              hotLines: [["B", "C"]],
            },
            {
              title: "作出平面角",
              text: "M 是 BC 的中点。底面内，MO 方向 (−1,0,0) 垂直于 BC。截面内，方向 (−1,0,1) 也垂直于 BC。∠ 就是二面角的平面角。",
              section: ["A1", "B", "C"],
              hotFaces: ["bottom"],
              arc: "dihedral",
            },
            {
              title: "向量计算",
              text: "BA₁=(−2,0,2)，BC=(0,2,0)，法向量 n₁=BA₁×BC=(−4,0,−4)。底面法向量 n₂=(0,0,1)。|n₁·n₂|/(|n₁||n₂|)=1/√2，夹角 45°。看图，截面相对底面是锐角，就取 45°，不取 135°。",
              section: ["A1", "B", "C"],
              arc: "dihedral",
              axes: true,
            },
            {
              title: "用面积射影复核",
              text: "A₁ 在底面的射影是 A，△A₁BC 的射影是 △ABC。原三角形在 B 处为直角，A₁B = a√2，BC = a，面积是 a²/√2。射影面积是 a²/2。cosθ = 射影面积/原面积 = √2/2，θ = 45°。这个比和棱长无关。",
              section: ["A1", "B", "C"],
              arc: "dihedral",
            },
          ],
        },
      ],
    },
    {
      id: "box",
      title: "长方体",
      chapter: "必修第二册 8.3、8.6",
      intro: "把题目里的长、宽、高填在左边。底面对角线和高决定体对角线与底面的夹角。",
      fields: [
        { key: "a", label: "长 AB", value: "4", min: 0.4, max: 12, step: 0.1, slide: true },
        { key: "b", label: "宽 AD", value: "3", min: 0.4, max: 12, step: 0.1, slide: true },
        { key: "h", label: "高 AA₁", value: "2", min: 0.4, max: 12, step: 0.1, slide: true },
      ],
      proofs: [
        {
          id: "slope",
          title: "体对角线与底面所成角",
          theorem: "斜线和它在平面内的射影所成的角，就是这条斜线和平面所成的角。",
          view: { yaw: -0.9, pitch: 0.48 },
          steps: [
            {
              title: "先找射影",
              text: "体对角线是 AC₁。它在底面的射影是 AC。要量的角在 A。侧棱垂直底面，所以直角在 C。",
              hotFaces: ["bottom"],
              show: ["tri", "mark"],
            },
            {
              title: "在直角三角形里写正切",
              text: "Rt△ACC₁ 中，AC 是底面对角线，CC₁ = h，所以 tanθ = h/AC。",
              hotFaces: ["bottom"],
              show: ["tri", "mark", "arc"],
            },
          ],
        },
        {
          id: "outsphere",
          title: "外接球",
          theorem: "长方体的外接球以体对角线为直径，球心是体对角线的中点。",
          view: { yaw: -0.75, pitch: 0.55 },
          steps: [
            {
              title: "直径是体对角线",
              text: "八个顶点到体对角线中点的距离都等于对角线的一半，所以这个球过全部顶点。",
              show: ["diag", "ball"],
            },
            {
              title: "半径",
              text: "体对角线长 √(AB²+AD²+h²)。半径是它的一半。",
              show: ["diag", "ball"],
            },
          ],
        },
      ],
    },
    {
      id: "triprism",
      title: "直三棱柱",
      chapter: "必修第二册 8.3、8.6",
      intro: "底面直角在 A。填两条直角边和侧棱，斜边、体积和线面角会跟着算。",
      fields: [
        { key: "ab", label: "直角边 AB", value: "4", min: 0.4, max: 12, step: 0.1, slide: true },
        { key: "ac", label: "直角边 AC", value: "3", min: 0.4, max: 12, step: 0.1, slide: true },
        { key: "h", label: "高", value: "2", min: 0.4, max: 12, step: 0.1, slide: true },
      ],
      proofs: [
        {
          id: "slope",
          title: "体积，以及斜边上的对角线",
          theorem: "直棱柱的体积等于底面积乘高。面上的对角线和底面所成角，正切等于高比这条底边。",
          view: { yaw: 0.85, pitch: 0.5 },
          steps: [
            {
              title: "底面是直角三角形",
              text: "∠A = 90°。BC = √(AB²+AC²)。底面积是 AB·AC/2，体积等于底面积乘高。",
              show: ["right", "height"],
            },
            {
              title: "对角线和底面所成角",
              text: "BC₁ 在底面的射影是 BC。tanθ = h/BC。直角在 C。",
              hotFaces: ["hyp"],
              show: ["tri", "mark", "arc"],
            },
          ],
        },
      ],
    },
    {
      id: "prism3",
      title: "正三棱柱",
      chapter: "必修第二册 8.3、8.6",
      intro: "底面是正三角形。填边长和侧棱，体积以及侧面对角线和底面的夹角会跟着算。",
      fields: [
        { key: "s", label: "底面边长", value: "2", min: 0.4, max: 12, step: 0.1, slide: true },
        { key: "h", label: "高", value: "2", min: 0.4, max: 12, step: 0.1, slide: true },
      ],
      proofs: [
        {
          id: "slope",
          title: "侧面的对角线与底面",
          theorem: "侧棱垂直底面。侧面的对角线和底面所成角，正切等于高比这条底边。",
          view: { yaw: -0.7, pitch: 0.5 },
          steps: [
            {
              title: "底面积和体积",
              text: "正三角形面积是 (√3/4)·边长²。直棱柱体积等于底面积乘高。",
              show: ["height"],
            },
            {
              title: "对角线和底面所成角",
              text: "AC₁ 是侧面 ACC₁A₁ 的对角线，在底面的射影是 AC。tanθ = 高/边长。",
              hotFaces: ["side2"],
              show: ["tri", "mark", "arc"],
            },
          ],
        },
      ],
    },
    {
      id: "hex",
      title: "正六棱柱",
      chapter: "必修第二册 8.3、8.6",
      intro: "正六边形的中心到顶点等于边长。填边长和高，体积和对径方向的体对角线会跟着算。",
      fields: [
        { key: "s", label: "底面边长", value: "2", min: 0.4, max: 8, step: 0.1, slide: true },
        { key: "h", label: "高", value: "2", min: 0.4, max: 12, step: 0.1, slide: true },
      ],
      proofs: [
        {
          id: "slope",
          title: "体积，以及体对角线与底面",
          theorem: "正六边形可以分成六个边长相等的正三角形。体对角线在底面的射影是对径。",
          view: { yaw: -0.65, pitch: 0.55 },
          steps: [
            {
              title: "底面积和体积",
              text: "正六边形分成六个正三角形，底面积是 (3√3/2)·边长²。体积等于底面积乘高。",
              show: ["height"],
            },
            {
              title: "体对角线和底面所成角",
              text: "AD₁ 在底面的射影是对径 AD。对径等于边长的 2 倍，所以 tanθ = 高/(2·边长)。直角在 D。",
              show: ["tri", "mark", "arc"],
            },
          ],
        },
      ],
    },
    {
      id: "tet",
      title: "正四面体",
      chapter: "必修第二册 8.3，选择性必修第一册 1.4",
      intro: "只填棱长。高、体积会变，相邻两面的二面角始终是 arccos(1/3)。",
      fields: [
        { key: "s", label: "棱长", value: "2", min: 0.4, max: 8, step: 0.1, slide: true },
      ],
      proofs: [
        {
          id: "dihedral",
          title: "相邻两面的二面角",
          theorem: "在棱的中点作平面角：底面内垂直于棱的射线，和侧面内垂直于棱的射线，夹出的就是二面角。",
          view: { yaw: 0.7, pitch: 0.62 },
          steps: [
            {
              title: "高和体积",
              text: "顶点在底面重心的正上方。高是 (√6/3)·棱长，体积是 棱长³·√2/12。",
              show: ["height"],
            },
            {
              title: "平面角的位置",
              text: "M 是 AB 的中点。底面里，M 指向重心的方向垂直于 AB。侧面里，M 指向顶点的方向也垂直于 AB。弧就是侧面和底面所成的角，正四面体里它等于任意相邻两面的二面角。",
              show: ["height", "arc"],
            },
            {
              title: "余弦是 1/3",
              text: "这个角的余弦是 1/3，大约 70.5°，正切是 2√2。面上的 60° 是三角形的内角，和这个二面角是两个角。",
              show: ["height", "arc"],
            },
          ],
        },
      ],
    },
    {
      id: "tetra",
      title: "任意四面体",
      chapter: "必修第二册 8.3、8.6，选择性必修第一册 1.4",
      intro: "A 放在原点，B 在 x 轴上。C、垂足 H 和高按题目的坐标填。体积用底面积乘高再除以 3。",
      fields: [
        { key: "ab", label: "底边 AB", value: "4", min: 0.4, max: 12, step: 0.1, slide: true },
        { key: "cx", label: "C 的 x", value: "1", min: -8, max: 12, step: 0.1, slide: true, signed: true },
        { key: "cy", label: "C 的 y", value: "3", min: 0.3, max: 12, step: 0.1, slide: true },
        { key: "hx", label: "垂足 H 的 x", value: "2", min: -8, max: 12, step: 0.1, slide: true, signed: true },
        { key: "hy", label: "垂足 H 的 y", value: "1", min: -8, max: 12, step: 0.1, slide: true, signed: true },
        { key: "h", label: "高 DH", value: "3", min: 0.4, max: 12, step: 0.1, slide: true },
      ],
      proofs: [
        {
          id: "volume",
          title: "体积和射影",
          theorem: "四面体体积等于底面积乘对应高，再除以 3。用向量时，它等于标量三重积的绝对值除以 6。",
          view: { yaw: -0.85, pitch: 0.58 },
          steps: [
            {
              title: "高的垂足",
              text: "H 是 D 在底面的射影，DH 垂直底面。直角画在 H。",
              show: ["height", "mark"],
            },
            {
              title: "垂足和重心不是同一个点",
              text: "底面重心是三个顶点坐标的平均。垂足 H 由 D 的水平坐标决定，一般不和重心重合。",
              show: ["height", "mark", "centroid"],
            },
            {
              title: "两种体积公式",
              text: "体积 = 底面积 × 高 / 3。向量式是 |AB·(AC×AD)|/6。1/6 是因为先得到以这三条棱为边的平行六面体，四面体是它的六分之一。底面积已经含有 1/2，所以几何公式里只再除以 3。",
              show: ["height", "mark"],
            },
          ],
        },
      ],
    },
    {
      id: "corner",
      title: "直角三棱锥",
      chapter: "必修第二册 8.3、8.6，选择性必修第一册 1.4",
      intro: "三条棱两两垂直。填 PA、PB、PC，体积和外接球半径按长方体的体对角线来算。",
      fields: [
        { key: "pa", label: "PA", value: "3", min: 0.4, max: 12, step: 0.1, slide: true },
        { key: "pb", label: "PB", value: "4", min: 0.4, max: 12, step: 0.1, slide: true },
        { key: "pc", label: "PC", value: "5", min: 0.4, max: 12, step: 0.1, slide: true },
      ],
      proofs: [
        {
          id: "ball",
          title: "体积和外接球",
          theorem: "三条棱两两垂直时，体积等于三条棱乘积的六分之一。外接球和补成的长方体共用，直径是长方体的体对角线。",
          view: { yaw: 1.05, pitch: 0.58 },
          steps: [
            {
              title: "墙角",
              text: "P 处三条棱两两垂直。底面 PAB 是直角三角形，斜边 AB = √(PA²+PB²)。",
              show: ["right"],
            },
            {
              title: "体积",
              text: "V = (1/6)·PA·PB·PC。先算底面 PAB 的面积，再乘高 PC、除以 3，得到同一个结果。",
              show: ["right"],
            },
            {
              title: "外接球",
              text: "把这三条棱补成一个长方体。长方体的体对角线 PQ 就是外接球的直径，Q 不是三棱锥的顶点。球心 O 是 PQ 的中点，半径是 √(PA²+PB²+PC²)/2。",
              show: ["right", "ball"],
            },
          ],
        },
      ],
    },
    {
      id: "pyr3",
      title: "正三棱锥",
      chapter: "必修第二册 8.6，选择性必修第一册 1.4",
      intro: "底面是正三角形，顶点在底面中心正上方。高等于边长的 √6/3 时，它就是正四面体。",
      fields: [
        { key: "s", label: "底面边长", value: "2", min: 0.4, max: 12, step: 0.1, slide: true },
        { key: "h", label: "高 PO", value: "2", min: 0.4, max: 12, step: 0.1, slide: true },
      ],
      proofs: [
        {
          id: "dihedral",
          title: "侧面与底面所成角",
          theorem: "平面角作在底边的中点：两条射线都垂直于这条棱，一条在底面内，一条在侧面内。",
          view: { yaw: 0.72, pitch: 0.66 },
          steps: [
            {
              title: "高垂直底面",
              text: "O 是底面中心，PO 垂直底面。侧棱和底面的夹角，与侧面和底面的二面角，是两个角。",
              show: ["height", "mark"],
            },
            {
              title: "平面角在底边中点",
              text: "M 是 AB 的中点。OM 垂直 AB，PM 也垂直 AB，所以 ∠PMO 是侧面 PAB 与底面所成二面角的平面角。",
              hotFaces: ["front"],
              show: ["height", "mark", "arc"],
            },
            {
              title: "正切",
              text: "OM 是底面边长的 √3/6。tanθ = h/OM。高等于边长的 √6/3 时，θ = arccos(1/3)。",
              hotFaces: ["front"],
              show: ["height", "mark", "arc"],
            },
          ],
        },
      ],
    },
    {
      id: "pyramid",
      title: "正四棱锥",
      chapter: "必修第二册 8.6，选择性必修第一册 1.4",
      intro: "底面是正方形，顶点在底面中心正上方。填边长和高，侧面与底面的二面角是 arctan(2h/边长)。",
      fields: [
        { key: "s", label: "底面边长", value: "2", min: 0.4, max: 12, step: 0.1, slide: true },
        { key: "h", label: "高 PO", value: "2", min: 0.4, max: 12, step: 0.1, slide: true },
      ],
      proofs: [
        {
          id: "angle",
          title: "侧面与底面所成角",
          theorem: "高垂直底面。侧面与底面的二面角，要在棱上取垂线来作平面角，不要拿侧棱和底面的夹角代替。",
          view: { yaw: 0.75, pitch: 0.72 },
          steps: [
            {
              title: "先看高",
              text: "O 是底面中心，PO ⊥ 底面。直角标记在 O。侧棱 PB 是斜的，它和底面的夹角不是侧面和底面的二面角。",
              hotLines: [["P", "O"]],
              marks: ["height"],
            },
            {
              title: "在棱 BC 上作平面角",
              text: "M 是 BC 中点。PM ⊥ BC，OM ⊥ BC，所以 ∠PMO 是侧面 PBC 与底面所成二面角的平面角。",
              hotFaces: ["front"],
              arc: "side",
              marks: ["height"],
            },
            {
              title: "用正切写出角度",
              text: "OM 是底面边长的一半，PO = h，所以 tanθ = 2h/边长。边长为 2、高为 1 时是 45°，高为 √3 时是 60°。",
              arc: "side",
              marks: ["height"],
            },
          ],
        },
      ],
    },
    {
      id: "frustum",
      title: "正四棱台",
      chapter: "必修第二册 8.3，选择性必修第一册 1.4",
      intro: "上下底都是正方形，中心对齐。填两条边长和高，体积和侧面与下底的夹角会跟着算。",
      fields: [
        { key: "ba", label: "下底边长", value: "2", min: 0.4, max: 12, step: 0.1, slide: true },
        { key: "ta", label: "上底边长", value: "1", min: 0.3, max: 12, step: 0.1, slide: true },
        { key: "h", label: "高", value: "1.5", min: 0.3, max: 12, step: 0.1, slide: true },
      ],
      proofs: [
        {
          id: "dihedral",
          title: "体积，以及侧面与底面所成角",
          theorem: "棱台体积是 h/3·(S₁+S₂+√(S₁S₂))。侧面和底面的平面角，作在底棱中点，两条射线都垂直于这条棱。",
          view: { yaw: -0.2, pitch: 0.55 },
          steps: [
            {
              title: "套体积公式",
              text: "S₁、S₂ 是下底和上底的面积。V = h/3·(S₁+S₂+√(S₁S₂))。上下底平行，对应边平行。",
              show: ["height"],
            },
            {
              title: "侧面和底面的平面角",
              text: "M 是下底一条棱的中点。两条射线都垂直于这条棱，一条沿底面指向台内，一条沿侧面指向上底棱的中点。水平缩进是两边长差的一半，tanθ = 高 / 这段缩进。",
              hotFaces: ["front"],
              show: ["height", "arc"],
            },
          ],
        },
      ],
    },
    {
      id: "cylinder",
      title: "圆柱",
      chapter: "必修第二册 8.3",
      intro: "填底面半径和高。轴截面是长为直径、宽为高的矩形，外接球过上下底的圆周。",
      fields: [
        { key: "r", label: "底面半径 r", value: "3/2", min: 0.3, max: 8, step: 0.1, slide: true },
        { key: "h", label: "高", value: "3", min: 0.3, max: 12, step: 0.1, slide: true },
      ],
      proofs: [
        {
          id: "measure",
          title: "体积、侧面积和外接球",
          theorem: "圆柱体积是 πr²h，侧面积是 2πrh。外接球过上下底的圆周，球心在轴的中点。",
          view: { yaw: 0.7, pitch: 0.42 },
          steps: [
            {
              title: "轴截面",
              text: "过轴的截面是矩形，宽是直径 2r，高是 h。体积 = πr²h，侧面积 = 2πrh。",
              show: ["section", "axis"],
            },
            {
              title: "外接球",
              text: "上下底圆周在同一个球上。球心是轴的中点，半径是轴截面矩形对角线的一半：R = √(r²+(h/2)²)。",
              show: ["section", "axis", "ball"],
            },
          ],
        },
      ],
    },
    {
      id: "cone",
      title: "圆锥",
      chapter: "必修第二册 8.3、8.6",
      intro: "填底面半径和高。母线、高和半径围成直角三角形，直角在底面圆心。",
      fields: [
        { key: "r", label: "底面半径 r", value: "3/2", min: 0.3, max: 8, step: 0.1, slide: true },
        { key: "h", label: "高 PO", value: "3", min: 0.3, max: 12, step: 0.1, slide: true },
      ],
      proofs: [
        {
          id: "angle",
          title: "母线、体积、和底面所成角",
          theorem: "直圆锥的母线和底面所成角，等于侧面和底面的二面角。正切等于高比半径。",
          view: { yaw: -0.85, pitch: 0.48 },
          steps: [
            {
              title: "母线和高",
              text: "PO 垂直底面，OA 是半径，PA 是母线。母线长 l = √(r²+h²)。体积 = (1/3)πr²h。",
              show: ["tri", "mark"],
            },
            {
              title: "母线和底面所成角",
              text: "PA 在底面的射影是 OA 所在直线。角在 A，tanα = h/r。直圆锥里，这个角就是侧面和底面所成的角。",
              show: ["tri", "mark", "arc"],
            },
          ],
        },
      ],
    },
    {
      id: "conefrust",
      title: "圆台",
      chapter: "必修第二册 8.3",
      intro: "填上下底半径和高。母线是直角三角形的斜边，两条直角边是高和半径差。",
      fields: [
        { key: "R", label: "下底半径 R", value: "2", min: 0.3, max: 8, step: 0.1, slide: true },
        { key: "r", label: "上底半径 r", value: "1", min: 0.2, max: 8, step: 0.1, slide: true },
        { key: "h", label: "高", value: "2", min: 0.3, max: 12, step: 0.1, slide: true },
      ],
      proofs: [
        {
          id: "volume",
          title: "体积和母线",
          theorem: "圆台体积是 (1/3)πh(R²+Rr+r²)。母线是直角三角形的斜边，直角边是高和两底半径之差。",
          view: { yaw: 0.75, pitch: 0.4 },
          steps: [
            {
              title: "可以补成圆锥",
              text: "上下底平行。母线延长后交于一点，圆台是大圆锥截去小圆锥剩下的部分。",
              show: ["axis"],
            },
            {
              title: "体积",
              text: "体积 = (1/3)πh(R²+Rr+r²)。",
              show: ["axis"],
            },
            {
              title: "母线",
              text: "母线、高、半径差围成直角三角形。母线 l = √(h²+(R−r)²)。",
              show: ["axis", "slant"],
            },
          ],
        },
      ],
    },
    {
      id: "sphere",
      title: "球",
      chapter: "必修第二册 8.3",
      intro: "填球的半径，以及截面到球心的距离。截面半径满足 ρ²+d² = R²。",
      fields: [
        { key: "R", label: "半径 R", value: "2", min: 0.4, max: 8, step: 0.1, slide: true },
        { key: "d", label: "截面到球心 d", value: "1", min: 0, max: 8, step: 0.1, slide: true, allowZero: true },
      ],
      proofs: [
        {
          id: "section",
          title: "截面圆",
          theorem: "球心向截面作垂线，垂足是截面圆的圆心。设距离为 d，截面半径 ρ = √(R²−d²)。",
          view: { yaw: 0.6, pitch: 0.35 },
          steps: [
            {
              title: "垂足是圆心",
              text: "球心 O，半径是左边的 R。截面平行于水平面，圆心在竖轴上，到 O 的距离是 d。",
              show: ["cut"],
            },
            {
              title: "勾股关系",
              text: "球心、截面圆心、圆上一点构成直角三角形。ρ² + d² = R²。d = 0 时截面是大圆。d = R 时截面缩成一点，d 更大则平面与球没有公共点。",
              show: ["cut"],
            },
          ],
        },
        {
          id: "inscribed",
          title: "内接正方体",
          theorem: "正方体的体对角线等于外接球的直径。球心是正方体的中心。",
          hideFields: ["d"],
          view: { yaw: -0.8, pitch: 0.5 },
          steps: [
            {
              title: "八个顶点在球面上",
              text: "球心就是正方体中心。体对角线是球的直径，长度是 2R。",
              show: ["cube", "diag"],
            },
            {
              title: "反求棱长",
              text: "设棱长为 a，则 a√3 = 2R，a = 2R/√3。图上的正方体就是按这个棱长放进球里的。",
              show: ["cube", "diag"],
            },
          ],
        },
      ],
    },
    {
      id: "fold",
      title: "翻折",
      chapter: "必修第二册 8.5，翻折后仍要用平行的判定",
      intro: "矩形沿 AB、DC 的中点连线翻起。填纸的长和宽，以及翻起的角度。",
      fields: [
        { key: "len", label: "长 AB", value: "4", min: 0.6, max: 12, step: 0.1, slide: true },
        { key: "wid", label: "宽 AD", value: "3", min: 0.6, max: 12, step: 0.1, slide: true },
        { key: "angle", label: "翻起角度 θ", value: "60", min: 0, max: 140, step: 1, slide: true, allowZero: true },
      ],
      proofs: [
        {
          id: "fold",
          title: "翻折后的二面角和平行",
          theorem: "折痕上的点不动。垂直于折痕的截面里，两条射线的夹角就是二面角的平面角。",
          view: { yaw: 1.05, pitch: 0.62 },
          steps: [
            {
              title: "先看这张纸",
              text: "EF 是折痕。θ 为 0 时左右两半还在同一张纸上。拖动左边的角度，A、D 绕 EF 转到 A′、D′。",
              forceAngle: 0,
            },
            {
              title: "绕折痕旋转",
              text: "E、F 不动，A、D 转到 A′、D′。虚线是翻折前的位置。当前角度就是左边的 θ。",
            },
            {
              title: "平面角画在哪里",
              text: "折痕 EF 沿纸的宽边方向。在 E 处用垂直于 EF 的平面去截，弧所对的就是二面角。它等于翻起的角度，不是侧边 A′B 和底边的夹角。",
              arc: "fold",
            },
            {
              title: "算点到平面的距离",
              text: "A 到折痕的距离是 AB 的一半。翻起 θ 后，A′ 到固定半平面的距离等于这段距离乘 sinθ。左边改数，图上的距离跟着变。",
              arc: "fold",
            },
            {
              title: "顺手证一条平行",
              text: "翻折前 AD ∥ EF。绕 EF 旋转时，A、D 转过同一个角，A′D′ 仍然平行于 EF。EF 在固定半平面内，A′D′ 已经离开这个平面，所以 A′D′ ∥ 平面 EFCB。",
              hotLines: [["Ap", "Dp"], ["E", "F"]],
            },
          ],
        },
      ],
    },
  ];

  function clampField(field, raw) {
    let n = null;
    try { n = M().parseExpr(raw == null ? "" : String(raw)); } catch (err) { n = null; }
    if (n == null || !Number.isFinite(n)) {
      try { n = M().parseExpr(String(field.value)); } catch (err) { n = Number(field.value); }
    }
    if (!Number.isFinite(n)) n = field.min != null ? field.min : 1;
    const min = field.min != null ? field.min : 0.3;
    const max = field.max != null ? field.max : 12;
    if (field.signed || field.allowZero) return Math.max(min, Math.min(max, n));
    return Math.max(min, Math.min(max, Math.abs(n)));
  }

  function dimsOf(scene, params) {
    const bag = (params && params.known && params.known[scene.id]) || {};
    const dim = {};
    (scene.fields || []).forEach((field) => {
      const raw = bag[field.key] != null && bag[field.key] !== "" ? bag[field.key] : field.value;
      dim[field.key] = clampField(field, raw);
    });
    return dim;
  }

  function shows(step, flag) {
    return (step.show || []).indexOf(flag) >= 0;
  }

  function polyGraph(model, step, proof, note, extras) {
    const graph = decorateSolid(model, step, note, extras || {});
    const shown = new Set(model.labelIds || Object.keys(model.points));
    (extras && extras.extraLabels || []).forEach((id) => shown.add(id));
    (extras && extras.aux || []).forEach((pair) => pair.forEach((id) => shown.add(id)));
    (step.hotLines || []).forEach((pair) => pair.forEach((id) => shown.add(id)));
    (step.hotPoints || []).forEach((id) => shown.add(id));
    const skip = new Set(extras && extras.skipLabels || []);
    graph.labels = labelList(model.points, [...shown].filter((id) => model.points[id] && !skip.has(id)));
    graph.view = step.view || proof.view;
    return graph;
  }

  function boxModel(a, b, h) {
    const P = {
      A: [0, 0, 0], B: [a, 0, 0], C: [a, b, 0], D: [0, b, 0],
      A1: [0, 0, h], B1: [a, 0, h], C1: [a, b, h], D1: [0, b, h],
    };
    return {
      points: P,
      faces: [
        ["bottom", ["A", "B", "C", "D"]],
        ["top", ["A1", "B1", "C1", "D1"]],
        ["front", ["A", "B", "B1", "A1"]],
        ["right", ["B", "C", "C1", "B1"]],
        ["back", ["D", "C", "C1", "D1"]],
        ["left", ["A", "D", "D1", "A1"]],
      ],
      center: [a / 2, b / 2, h / 2],
      labelIds: ["A", "B", "C", "D", "A1", "B1", "C1", "D1"],
    };
  }

  function rightPrism(ab, ac, h) {
    const P = {
      A: [0, 0, 0], B: [ab, 0, 0], C: [0, ac, 0],
      A1: [0, 0, h], B1: [ab, 0, h], C1: [0, ac, h],
    };
    return {
      points: P,
      faces: [
        ["bottom", ["A", "B", "C"]],
        ["top", ["A1", "B1", "C1"]],
        ["front", ["A", "B", "B1", "A1"]],
        ["left", ["A", "C", "C1", "A1"]],
        ["hyp", ["B", "C", "C1", "B1"]],
      ],
      center: [ab / 3, ac / 3, h / 2],
      labelIds: ["A", "B", "C", "A1", "B1", "C1"],
    };
  }

  function regularPrism(s, h) {
    const s3 = Math.sqrt(3);
    const P = {
      A: [0, 0, 0], B: [s, 0, 0], C: [s / 2, (s * s3) / 2, 0],
      A1: [0, 0, h], B1: [s, 0, h], C1: [s / 2, (s * s3) / 2, h],
    };
    return {
      points: P,
      faces: [
        ["bottom", ["A", "B", "C"]],
        ["top", ["A1", "B1", "C1"]],
        ["side0", ["A", "B", "B1", "A1"]],
        ["side1", ["B", "C", "C1", "B1"]],
        ["side2", ["C", "A", "A1", "C1"]],
      ],
      center: [s / 2, (s * s3) / 6, h / 2],
      labelIds: ["A", "B", "C", "A1", "B1", "C1"],
    };
  }

  function hexModel(s, h) {
    const P = { O: [0, 0, 0], O1: [0, 0, h] };
    const ids = ["A", "B", "C", "D", "E", "F"];
    ids.forEach((id, i) => {
      const t = (i * Math.PI) / 3;
      P[id] = [s * Math.cos(t), s * Math.sin(t), 0];
      P[id + "1"] = [s * Math.cos(t), s * Math.sin(t), h];
    });
    const bottom = ids.slice();
    const top = ids.map((id) => id + "1");
    const faces = [["bottom", bottom], ["top", top]];
    ids.forEach((id, i) => {
      const next = ids[(i + 1) % ids.length];
      faces.push(["side" + i, [id, next, next + "1", id + "1"]]);
    });
    return {
      points: P,
      faces,
      center: [0, 0, h / 2],
      labelIds: ["A", "B", "C", "D", "E", "F", "A1", "D1", "O", "O1"],
    };
  }

  function triPyramid(s, h) {
    const s3 = Math.sqrt(3);
    const P = {
      A: [0, 0, 0], B: [s, 0, 0], C: [s / 2, (s * s3) / 2, 0],
      O: [s / 2, (s * s3) / 6, 0],
      P: [s / 2, (s * s3) / 6, h],
      M: [s / 2, 0, 0],
    };
    return {
      points: P,
      faces: [
        ["bottom", ["A", "B", "C"]],
        ["front", ["A", "B", "P"]],
        ["right", ["B", "C", "P"]],
        ["left", ["C", "A", "P"]],
      ],
      center: [s / 2, (s * Math.sqrt(3)) / 6, h / 4],
      labelIds: ["A", "B", "C", "P", "O", "M"],
    };
  }

  function looseTetra(ab, cx, cy, hx, hy, h) {
    const P = {
      A: [0, 0, 0], B: [ab, 0, 0], C: [cx, cy, 0],
      D: [hx, hy, h], H: [hx, hy, 0], G: [(ab + cx) / 3, cy / 3, 0],
    };
    return {
      points: P,
      faces: [
        ["bottom", ["A", "B", "C"]],
        ["front", ["A", "B", "D"]],
        ["right", ["B", "C", "D"]],
        ["left", ["C", "A", "D"]],
      ],
      center: [(ab + cx + hx) / 4, (cy + hy) / 4, h / 4],
      labelIds: ["A", "B", "C", "D", "H"],
    };
  }

  function frustumModel(ba, ta, h) {
    const inset = (ba - ta) / 2;
    const P = {
      A: [0, 0, 0], B: [ba, 0, 0], C: [ba, ba, 0], D: [0, ba, 0],
      A1: [inset, inset, h], B1: [ba - inset, inset, h], C1: [ba - inset, ba - inset, h], D1: [inset, ba - inset, h],
      M: [ba / 2, 0, 0], N: [ba / 2, inset, h],
    };
    return {
      points: P,
      faces: [
        ["bottom", ["A", "B", "C", "D"]],
        ["top", ["A1", "B1", "C1", "D1"]],
        ["front", ["A", "B", "B1", "A1"]],
        ["right", ["B", "C", "C1", "B1"]],
        ["back", ["C", "D", "D1", "C1"]],
        ["left", ["D", "A", "A1", "D1"]],
      ],
      center: [ba / 2, ba / 2, h / 2],
      labelIds: ["A", "B", "C", "D", "A1", "B1", "C1", "D1"],
    };
  }

  function roundEnds(r, h, names) {
    const P = {};
    P[names.o] = [0, 0, 0];
    P[names.o1] = [0, 0, h];
    P[names.a] = [r, 0, 0];
    P[names.b] = [-r, 0, 0];
    if (names.a1) P[names.a1] = [r, 0, h];
    if (names.b1) P[names.b1] = [-r, 0, h];
    return P;
  }

  function buildBox(step, proof, dim) {
    const a = dim.a;
    const b = dim.b;
    const h = dim.h;
    const model = boxModel(a, b, h);
    const base = Math.hypot(a, b);
    const diag = Math.hypot(a, b, h);
    const extras = { aux: [], marks: [], arcs: [], extraLabels: [] };
    let note = "";
    if (proof.id === "outsphere") {
      note = "体对角线长 " + plain(diag) + "，外接球半径 R = " + plain(diag / 2) + "。";
      extras.aux = [["A", "C1"]];
      if (shows(step, "ball")) extras.sphere = { center: [a / 2, b / 2, h / 2], radius: diag / 2 };
    } else {
      const theta = Math.atan(h / base);
      note = "AC = " + plain(base) + "，tanθ = " + plain(h / base) + "，θ = " + degLabel(theta) + "。";
      if (shows(step, "tri")) extras.aux = [["A", "C"], ["A", "C1"], ["C", "C1"]];
      if (shows(step, "mark")) extras.marks.push({ at: model.points.C, u: [-a, -b, 0], v: [0, 0, 1], size: 0.42 });
      if (shows(step, "arc")) {
        extras.arcs.push({ at: model.points.A, u: [a, b, 0], v: [a, b, h], label: degLabel(theta), radius: 0.75 });
      }
    }
    return polyGraph(model, step, proof, note, extras);
  }

  function buildTriPrism(step, proof, dim) {
    const ab = dim.ab;
    const ac = dim.ac;
    const h = dim.h;
    const model = rightPrism(ab, ac, h);
    const bc = Math.hypot(ab, ac);
    const theta = Math.atan(h / bc);
    const extras = { aux: [["A", "A1"]], marks: [], arcs: [] };
    const note = "BC = " + plain(bc) + "，体积 = " + plain((ab * ac * h) / 2) + "，θ = " + degLabel(theta) + "。";
    if (shows(step, "right")) extras.marks.push({ at: model.points.A, u: [1, 0, 0], v: [0, 1, 0], size: 0.4 });
    if (shows(step, "tri")) extras.aux.push(["B", "C"], ["B", "C1"]);
    if (shows(step, "mark")) extras.marks.push({ at: model.points.C, u: [ab, -ac, 0], v: [0, 0, 1], size: 0.4 });
    if (shows(step, "arc")) {
      extras.arcs.push({ at: model.points.B, u: [-ab, ac, 0], v: [-ab, ac, h], label: degLabel(theta), radius: 0.7 });
    }
    return polyGraph(model, step, proof, note, extras);
  }

  function buildPrism3(step, proof, dim) {
    const s = dim.s;
    const h = dim.h;
    const model = regularPrism(s, h);
    const s3 = Math.sqrt(3);
    const theta = Math.atan(h / s);
    const area = (s3 / 4) * s * s;
    const extras = { aux: [["A", "A1"]], marks: [], arcs: [] };
    const note = "体积 = " + plain(area * h) + "，θ = " + degLabel(theta) + "。";
    if (shows(step, "tri")) extras.aux.push(["A", "C"], ["A", "C1"]);
    if (shows(step, "mark")) extras.marks.push({ at: model.points.C, u: [-s / 2, (-s * s3) / 2, 0], v: [0, 0, 1], size: 0.32 });
    if (shows(step, "arc")) {
      extras.arcs.push({ at: model.points.A, u: [s / 2, (s * s3) / 2, 0], v: [s / 2, (s * s3) / 2, h], label: degLabel(theta), radius: 0.55 });
    }
    return polyGraph(model, step, proof, note, extras);
  }

  function buildHex(step, proof, dim) {
    const s = dim.s;
    const h = dim.h;
    const model = hexModel(s, h);
    const span = 2 * s;
    const theta = Math.atan(h / span);
    const area = (3 * Math.sqrt(3) / 2) * s * s;
    const extras = { aux: [["O", "O1"]], marks: [], arcs: [] };
    const note = "体积 = " + plain(area * h) + "，对径 = " + plain(span) + "，θ = " + degLabel(theta) + "。";
    if (shows(step, "tri")) extras.aux.push(["A", "D"], ["A", "D1"]);
    if (shows(step, "mark")) extras.marks.push({ at: model.points.D, u: [span, 0, 0], v: [0, 0, 1], size: 0.35 });
    if (shows(step, "arc")) {
      extras.arcs.push({ at: model.points.A, u: [-span, 0, 0], v: [-span, 0, h], label: degLabel(theta), radius: 0.7 });
    }
    return polyGraph(model, step, proof, note, extras);
  }

  function buildTet(step, proof, dim) {
    const s = dim.s;
    const h = (s * Math.sqrt(6)) / 3;
    const model = triPyramid(s, h);
    const om = (s * Math.sqrt(3)) / 6;
    const extras = { aux: [["P", "O"]], marks: [], arcs: [] };
    const note = "高 = " + plain(h) + "，体积 = " + plain((s * s * s * Math.sqrt(2)) / 12) + "。二面角是 arccos(1/3)。";
    extras.marks.push({ at: model.points.O, u: [1, 0, 0], v: [0, 0, 1], size: 0.28 });
    if (shows(step, "arc")) {
      extras.arcs.push({
        at: model.points.M,
        u: [0, 1, 0],
        v: [0, om, h],
        label: "arccos(1/3)",
        radius: 0.42,
      });
      extras.extraLabels = ["M"];
    }
    return polyGraph(model, step, proof, note, extras);
  }

  function buildLoose(step, proof, dim) {
    const model = looseTetra(dim.ab, dim.cx, dim.cy, dim.hx, dim.hy, dim.h);
    const area = Math.abs(dim.ab * dim.cy) / 2;
    const extras = { aux: [["D", "H"]], marks: [], arcs: [], extraLabels: [] };
    const note = "底面积 = " + plain(area) + "，体积 = " + plain((area * dim.h) / 3)
      + "。H(" + plain(dim.hx) + ", " + plain(dim.hy) + ", 0)，重心 ("
      + plain((dim.ab + dim.cx) / 3) + ", " + plain(dim.cy / 3) + ", 0)。";
    if (shows(step, "mark")) extras.marks.push({ at: model.points.H, u: [1, 0, 0], v: [0, 0, 1], size: 0.35 });
    if (shows(step, "centroid")) extras.extraLabels.push("G");
    return polyGraph(model, step, proof, note, extras);
  }

  function buildCorner(step, proof, dim) {
    const pa = dim.pa;
    const pb = dim.pb;
    const h = dim.pc;
    const pts = {
      P: [0, 0, 0], A: [pa, 0, 0], B: [0, pb, 0], C: [0, 0, h],
    };
    const diag = Math.hypot(pa, pb, h);
    const model = {
      points: pts,
      faces: [
        ["bottom", ["P", "A", "B"]],
        ["front", ["P", "A", "C"]],
        ["side", ["P", "B", "C"]],
        ["back", ["A", "B", "C"]],
      ],
      center: [pa / 4, pb / 4, h / 4],
      labelIds: ["P", "A", "B", "C"],
    };
    const extras = { aux: [], marks: [], arcs: [], extraLabels: [] };
    const note = "AB = " + plain(Math.hypot(pa, pb)) + "，体积 = " + plain((pa * pb * h) / 6) + "，外接球半径 " + plain(diag / 2) + "。";
    if (shows(step, "right")) {
      extras.marks.push({ at: pts.P, u: [1, 0, 0], v: [0, 1, 0], size: 0.42 });
    }
    if (shows(step, "ball")) {
      pts.Q = [pa, pb, h];
      pts.O = [pa / 2, pb / 2, h / 2];
      extras.aux.push(["P", "Q"]);
      extras.extraLabels.push("O", "Q");
      extras.sphere = { center: [pa / 2, pb / 2, h / 2], radius: diag / 2 };
    }
    return polyGraph(model, step, proof, note, extras);
  }

  function buildPyr3(step, proof, dim) {
    const s = dim.s;
    const h = dim.h;
    const model = triPyramid(s, h);
    const om = (s * Math.sqrt(3)) / 6;
    const theta = Math.atan(h / om);
    const regularH = (s * Math.sqrt(6)) / 3;
    const regular = Math.abs(h - regularH) < 0.03 * Math.max(1, s);
    const extras = { aux: [["P", "O"], ["O", "M"], ["P", "M"]], marks: [], arcs: [] };
    const note = "OM = " + plain(om) + "，tanθ = " + plain(h / om) + "，θ = " + (regular ? "arccos(1/3)" : degLabel(theta)) + "。";
    if (shows(step, "mark")) extras.marks.push({ at: model.points.O, u: [1, 0, 0], v: [0, 0, 1], size: 0.28 });
    if (shows(step, "arc")) {
      extras.arcs.push({
        at: model.points.M,
        u: [0, 1, 0],
        v: [0, om, h],
        label: regular ? "arccos(1/3)" : degLabel(theta),
        radius: 0.42,
      });
    }
    return polyGraph(model, step, proof, note, extras);
  }

  function buildFrustum(step, proof, dim) {
    const ba = dim.ba;
    const ta = dim.ta;
    const h = dim.h;
    const model = frustumModel(ba, ta, h);
    const run = (ba - ta) / 2;
    const theta = Math.abs(run) < 1e-4 ? Math.PI / 2 : Math.atan(h / Math.abs(run));
    const s1 = ba * ba;
    const s2 = ta * ta;
    const vol = (h / 3) * (s1 + s2 + Math.sqrt(s1 * s2));
    const extras = { aux: [], marks: [], arcs: [], extraLabels: [], skipLabels: ["N"] };
    const note = "体积 = " + plain(vol) + "，θ = " + degLabel(theta) + "。";
    if (shows(step, "height")) extras.aux.push(["M", "N"]);
    if (shows(step, "arc")) {
      extras.extraLabels.push("M");
      extras.arcs.push({
        at: model.points.M,
        u: [0, run >= 0 ? 1 : -1, 0],
        v: [0, run, h],
        label: degLabel(theta),
        radius: 0.4,
      });
    }
    return polyGraph(model, step, proof, note, extras);
  }

  // 题目专用：圆柱容器里两个等半径铁球取最大半径时的错位放法（只在 params.offsetBalls 时画）。
  // 下球贴底面和一侧，上球贴顶面和另一侧，两球外切：(2r球−2ρ)² + (h−2ρ)² = (2ρ)²。
  function offsetBalls(r, h) {
    const qa = 4;
    const qb = -(8 * r + 4 * h);
    const qc = 4 * r * r + h * h;
    const disc = Math.max(0, qb * qb - 4 * qa * qc);
    const roots = [(-qb - Math.sqrt(disc)) / (2 * qa), (-qb + Math.sqrt(disc)) / (2 * qa)]
      .filter((v) => v > 0 && v <= r + 1e-9 && 2 * v <= h + 1e-9);
    const rho = roots.length ? Math.min(...roots) : Math.min(r, h / 4);
    const off = Math.max(0, r - rho);
    const lower = [-off, 0, rho];
    const upper = [off, 0, h - rho];
    const mid = mul(add(lower, upper), 0.5);
    return {
      rho,
      balls: [
        { center: lower, radius: rho, contacts: [[-off, 0, 0], [-r, 0, rho]], tone: "warm" },
        { center: upper, radius: rho, contacts: [[off, 0, h], [r, 0, h - rho], mid], tone: "cool" },
      ],
    };
  }

  function buildCylinder(step, proof, dim, params) {
    const r = dim.r;
    const h = dim.h;
    const P = roundEnds(r, h, { o: "O", o1: "O1", a: "A", b: "B", a1: "A1", b1: "B1" });
    const model = {
      points: P,
      faces: [],
      center: [0, 0, h / 2],
      labelIds: ["O", "O1", "A", "A1"],
    };
    const extras = {
      aux: [],
      marks: [],
      arcs: [],
      rings: [
        { center: [0, 0, 0], normal: [0, 0, 1], radius: r, shell: true },
        { center: [0, 0, h], normal: [0, 0, 1], radius: r, shell: true },
      ],
      silhouette: "cylinder",
    };
    const Rball = Math.sqrt(r * r + (h / 2) * (h / 2));
    const note = "体积 = " + plain(r * r * h) + "π，侧面积 = " + plain(2 * r * h) + "π，外接球半径 " + plain(Rball) + "。";
    if (shows(step, "axis")) extras.aux.push(["O", "O1"]);
    if (shows(step, "section")) {
      extras.aux.push(["A", "B"], ["B", "B1"], ["B1", "A1"], ["A1", "A"]);
      extras.extraLabels = ["B", "B1"];
    }
    if (shows(step, "ball")) extras.sphere = { center: [0, 0, h / 2], radius: Rball };
    let finalNote = note;
    if (params && params.offsetBalls) {
      const placed = offsetBalls(r, h);
      const rho = placed.rho;
      extras.balls = placed.balls;
      extras.ballLink = [placed.balls[0].center, placed.balls[1].center];
      finalNote = "两球错开放置，r = " + plain(rho) + "：球心高度差 " + plain(h - 2 * rho)
        + "，水平距离 " + plain(2 * (r - rho)) + "，球心距 " + plain(2 * rho) + "。";
    }
    return polyGraph(model, step, proof, finalNote, extras);
  }

  function buildCone(step, proof, dim) {
    const r = dim.r;
    const h = dim.h;
    const P = {
      O: [0, 0, 0], P: [0, 0, h], A: [r, 0, 0], B: [-r, 0, 0],
    };
    const model = {
      points: P,
      faces: [],
      center: [0, 0, h / 3],
      labelIds: ["O", "P", "A"],
    };
    const l = Math.sqrt(r * r + h * h);
    const alpha = Math.atan(h / r);
    const extras = {
      aux: [["P", "O"]],
      marks: [],
      arcs: [],
      rings: [{ center: [0, 0, 0], normal: [0, 0, 1], radius: r, shell: true }],
      silhouette: "cone",
      apex: P.P,
    };
    const note = "母线 l = " + plain(l) + "，体积 = " + plain((r * r * h) / 3) + "π，α = " + degLabel(alpha) + "。";
    if (shows(step, "tri")) extras.aux.push(["P", "A"], ["O", "A"]);
    if (shows(step, "mark")) extras.marks.push({ at: P.O, u: [1, 0, 0], v: [0, 0, 1], size: 0.32 });
    if (shows(step, "arc")) {
      extras.arcs.push({ at: P.A, u: [-1, 0, 0], v: [-r, 0, h], label: degLabel(alpha), radius: 0.45 });
    }
    return polyGraph(model, step, proof, note, extras);
  }

  function buildConeFrust(step, proof, dim) {
    const R0 = dim.R;
    const r = dim.r;
    const h = dim.h;
    const P = roundEnds(R0, h, { o: "O", o1: "O1", a: "A", b: "B", a1: "A1", b1: "B1" });
    P.A1 = [r, 0, h];
    P.B1 = [-r, 0, h];
    const model = {
      points: P,
      faces: [],
      center: [0, 0, h / 2],
      labelIds: ["O", "O1", "A", "A1"],
    };
    const l = Math.hypot(h, R0 - r);
    const extras = {
      aux: [],
      marks: [],
      arcs: [],
      rings: [
        { center: [0, 0, 0], normal: [0, 0, 1], radius: R0, shell: true },
        { center: [0, 0, h], normal: [0, 0, 1], radius: r, shell: true },
      ],
      silhouette: "cylinder",
    };
    const note = "母线 l = " + plain(l) + "，体积 = " + plain((h / 3) * (R0 * R0 + R0 * r + r * r)) + "π。";
    if (shows(step, "axis")) extras.aux.push(["O", "O1"]);
    if (shows(step, "slant")) extras.aux.push(["A", "A1"]);
    return polyGraph(model, step, proof, note, extras);
  }

  function buildSphere(step, proof, dim) {
    const R = dim.R;
    const dRaw = dim.d || 0;
    if (proof.id === "inscribed") {
      const s = R / Math.sqrt(3);
      const P = {
        O: [0, 0, 0],
        A: [-s, -s, -s], B: [s, -s, -s], C: [s, s, -s], D: [-s, s, -s],
        A1: [-s, -s, s], B1: [s, -s, s], C1: [s, s, s], D1: [-s, s, s],
      };
      const model = {
        points: P,
        faces: [
          ["bottom", ["A", "B", "C", "D"]],
          ["top", ["A1", "B1", "C1", "D1"]],
          ["front", ["A", "B", "B1", "A1"]],
          ["right", ["B", "C", "C1", "B1"]],
          ["back", ["D", "C", "C1", "D1"]],
          ["left", ["A", "D", "D1", "A1"]],
        ],
        center: [0, 0, 0],
        labelIds: ["O", "A", "C1"],
      };
      const extras = {
        aux: shows(step, "diag") ? [["A", "C1"]] : [],
        sphere: { center: [0, 0, 0], radius: R },
      };
      const note = "R = " + plain(R) + "，直径 = " + plain(2 * R) + "，棱长 a = " + plain((2 * R) / Math.sqrt(3)) + "。";
      return polyGraph(model, step, proof, note, extras);
    }
    const d = Math.abs(dRaw);
    const apart = d > R + 1e-6;
    const rho = apart ? 0 : Math.sqrt(Math.max(0, R * R - d * d));
    const model = {
      points: { O: [0, 0, 0], H: [0, 0, d], A: [rho, 0, d], N: [0, 0, R] },
      faces: [],
      center: [0, 0, 0],
      labelIds: rho > 1e-4 ? ["O", "H", "A"] : ["O", "H"],
    };
    const rings = [];
    if (rho > 1e-4) rings.push({ center: [0, 0, d], normal: [0, 0, 1], radius: rho, role: "hot" });
    if (d > 0.15) rings.unshift({ center: [0, 0, 0], normal: [0, 0, 1], radius: R });
    const extras = {
      aux: rho > 1e-4 ? [["O", "H"], ["H", "A"]] : [["O", "H"]],
      marks: d > 0.05 ? [{ at: [0, 0, d], u: [1, 0, 0], v: [0, 0, -1], size: 0.28 }] : [],
      rings,
      sphere: { center: [0, 0, 0], radius: R },
    };
    const note = apart
      ? "d = " + plain(dRaw) + " 大于 R = " + plain(R) + "，平面与球没有公共点。"
      : "R = " + plain(R) + "，d = " + plain(d) + "，截面半径 ρ = " + plain(rho) + "。";
    return polyGraph(model, step, proof, note, extras);
  }

  const sceneBuilders = {
    box: buildBox,
    triprism: buildTriPrism,
    prism3: buildPrism3,
    hex: buildHex,
    tet: buildTet,
    tetra: buildLoose,
    corner: buildCorner,
    pyr3: buildPyr3,
    frustum: buildFrustum,
    cylinder: buildCylinder,
    cone: buildCone,
    conefrust: buildConeFrust,
    sphere: buildSphere,
  };

  function pyramidModel(s, h) {
    const P = {
      A: [0, 0, 0], B: [s, 0, 0], C: [s, s, 0], D: [0, s, 0],
      O: [s / 2, s / 2, 0], P: [s / 2, s / 2, h], M: [s, s / 2, 0],
    };
    const faces = [
      ["bottom", ["A", "B", "C", "D"]],
      ["front", ["B", "C", "P"]],
      ["right", ["C", "D", "P"]],
      ["back", ["D", "A", "P"]],
      ["left", ["A", "B", "P"]],
    ];
    return { points: P, faces, style: "solid", center: [s / 2, s / 2, h / 3] };
  }

  function foldModel(len, wid, deg) {
    const rad = (deg * Math.PI) / 180;
    const A = [0, 0, 0];
    const B = [len, 0, 0];
    const C = [len, wid, 0];
    const D = [0, wid, 0];
    const E = [len / 2, 0, 0];
    const F = [len / 2, wid, 0];
    const Ap = rodrigues(A, E, [0, 1, 0], rad);
    const Dp = rodrigues(D, E, [0, 1, 0], rad);
    const points = { A, B, C, D, E, F, Ap, Dp };
    return {
      style: "sheet",
      points,
      faces: [
        { ids: ["E", "B", "C", "F"], role: "fixed" },
        { ids: ["E", "Ap", "Dp", "F"], role: "flap" },
      ],
      lines: [
        ["E", "B"], ["B", "C"], ["C", "F"], ["F", "E"],
        ["E", "Ap"], ["Ap", "Dp"], ["Dp", "F"],
        ["E", "A", "ghost"], ["A", "D", "ghost"], ["D", "F", "ghost"],
      ],
      height: (len / 2) * Math.sin(rad),
    };
  }

  function build(sceneId, proofId, stepIndex, params) {
    const scene = catalog.find((s) => s.id === sceneId) || catalog[0];
    const proof = scene.proofs.find((p) => p.id === proofId) || scene.proofs[0];
    const step = proof.steps[Math.max(0, Math.min(proof.steps.length - 1, stepIndex))];
    const dim = dimsOf(scene, params);

    if (sceneId === "pyramid") {
      const s = dim.s;
      const h = dim.h;
      const model = pyramidModel(s, h);
      const theta = Math.atan((2 * h) / s);
      const note = "tanθ = " + plain((2 * h) / s) + "，θ = " + degLabel(theta) + "。";
      const graph = decorateSolid(model, step, note, {
        arc: step.arc === "side" ? {
          at: model.points.M,
          u: [-1, 0, 0],
          v: [-s / 2, 0, h],
          label: degLabel(theta),
        } : null,
        marks: (step.marks || []).includes("height") ? [{
          at: model.points.O, u: [1, 0, 0], v: [0, 0, 1],
        }] : [],
        aux: [["P", "O"], ["O", "M"], ["P", "M"]],
      });
      graph.view = step.view || proof.view;
      return graph;
    }

    if (sceneId === "fold") {
      const angle = step.forceAngle != null ? step.forceAngle : dim.angle;
      const model = foldModel(dim.len, dim.wid, angle);
      const note = "θ = " + plain(angle) + "°，A′ 到固定平面的距离是 " + plain(model.height) + "。";
      const E = model.points.E;
      const dirFlap = sub(model.points.Ap, E);
      const graph = {
        style: "sheet",
        points: model.points,
        faces: model.faces,
        lines: model.lines.filter((ln) => ln[2] !== "ghost" || angle > 2).map((ln) => ({ a: ln[0], b: ln[1], role: ln[2] || (step.hotLines && step.hotLines.some((h) => sameEdge(h, [ln[0], ln[1]])) ? "hot" : "edge") })),
        labels: labelList(model.points, ["A", "B", "C", "D", "E", "F", "Ap", "Dp"]),
        arcs: [],
        marks: [],
        note,
        view: step.view || proof.view,
      };
      if (step.arc === "fold") {
        graph.arcs.push({
          at: E,
          u: [-1, 0, 0],
          v: [dirFlap[0], 0, dirFlap[2]],
          label: plain(angle) + "°",
        });
      }
      graph.stepTitle = step.title;
      graph.stepText = step.text + (step.forceAngle == null ? "" : " 这一步为了看清折痕，暂时把纸摊平。");
      return graph;
    }

    if (sceneBuilders[scene.id]) {
      return sceneBuilders[scene.id](step, proof, dim, params);
    }

    const edge = dim.a || 2;
    const model = cubeBase(edge);
    const extras = { aux: (step.aux || []).slice(), marks: [], arcs: [] };
    if (step.axes) extras.axes = true;
    if (step.section) extras.section = step.section;
    if (step.foot) {
      extras.foot = true;
      extras.footAt = [edge / 3, edge / 3, (2 * edge) / 3];
    }
    if (step.arc === "dihedral") {
      extras.arcs = [{
        at: model.points.M,
        u: [-1, 0, 0],
        v: [-1, 0, 1],
        label: "45°",
      }];
    }
    const graph = decorateSolid(model, step, "棱长 a = " + plain(edge) + "。", extras);
    const shown = new Set(["A", "B", "C", "D", "A1", "B1", "C1", "D1"]);
    (step.aux || []).forEach((pair) => pair.forEach((id) => shown.add(id)));
    (step.hotLines || []).forEach((pair) => pair.forEach((id) => shown.add(id)));
    (step.hotPoints || []).forEach((id) => shown.add(id));
    if (step.foot) shown.add("H");
    if (step.arc === "dihedral") shown.add("M");
    graph.labels = labelList(model.points, [...shown]);
    graph.view = step.view || proof.view;
    return graph;
  }

  function sameEdge(a, b) {
    return (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0]);
  }

  function labelList(points, ids) {
    const name = {
      A1: "A₁", B1: "B₁", C1: "C₁", D1: "D₁", E1: "E₁", F1: "F₁",
      Ap: "A′", Dp: "D′", O1: "O₁",
    };
    return ids.filter((id) => points[id]).map((id) => ({
      id,
      text: name[id] || id,
    }));
  }

  function decorateSolid(model, step, note, extras) {
    const ids = Object.keys(model.points);
    const solidCenter = model.center || ids.reduce((s, id) => add(s, model.points[id]), [0, 0, 0]).map((v) => v / ids.length);
    const faces = model.faces.map(([name, faceIds]) => ({
      name,
      ids: orient(faceIds, model.points, solidCenter),
      role: (step.hotFaces || []).includes(name) ? "hot" : "normal",
    }));
    if (extras.section) {
      faces.push({
        name: "section",
        ids: orient(extras.section, model.points, solidCenter),
        role: "section",
      });
    }
    const lines = [];
    (extras.aux || []).forEach((pair) => lines.push({ a: pair[0], b: pair[1], role: "aux" }));
    (step.hotLines || []).forEach((pair) => lines.push({ a: pair[0], b: pair[1], role: "hot" }));
    if (extras.foot) {
      const H = extras.footAt || [2 / 3, 2 / 3, 4 / 3];
      model.points.H = H;
      lines.push({ a: "A1", b: "C", role: "hot" });
      extras.marks = extras.marks || [];
      extras.marks.push({ at: H, u: norm([-1, -1, 1]), v: norm([2, 0, 2]) });
    }
    return {
      style: "solid",
      points: model.points,
      faces,
      lines,
      labels: labelList(model.points, Object.keys(model.points).filter((id) => id !== "H" || extras.foot)),
      arcs: extras.arcs || (extras.arc ? [extras.arc] : []),
      marks: extras.marks || [],
      axes: !!extras.axes,
      note,
      stepTitle: step.title,
      stepText: step.text,
      view: step.view,
      center: model.center || solidCenter,
      rings: extras.rings || [],
      sphere: extras.sphere || null,
      balls: extras.balls || null,
      ballLink: extras.ballLink || null,
      silhouette: extras.silhouette || null,
      apex: extras.apex || null,
    };
  }

  function resize(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(10, rect.width);
    const h = Math.max(10, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function mount(canvas) {
    const cam = { yaw: -0.8, pitch: 0.48, zoom: 1, mode: "orbit", userMoved: false };
    let graph = null;
    let dragging = false;
    let last = null;
    let reveal = 1;
    let revealKeys = null;
    let fadeLines = [];
    let transitionRaf = 0;
    const motionQuery = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = !!(motionQuery && motionQuery.matches);
    if (motionQuery && motionQuery.addEventListener) {
      motionQuery.addEventListener("change", (event) => { reduceMotion = event.matches; });
    }
    function lineKey(a, b) {
      return a < b ? a + "|" + b : b + "|" + a;
    }

    function projectRaw(p) {
      if (cam.mode === "oblique") {
        const x = p[0] - p[1] * 0.5 * Math.cos(Math.PI / 4);
        const y = p[2] + p[1] * 0.5 * Math.sin(Math.PI / 4);
        return { x, y, depth: p[1] };
      }
      const cy = Math.cos(cam.yaw);
      const sy = Math.sin(cam.yaw);
      const cp = Math.cos(cam.pitch);
      const sp = Math.sin(cam.pitch);
      const x1 = p[0] * cy - p[1] * sy;
      const y1 = p[0] * sy + p[1] * cy;
      const z1 = p[2];
      const y2 = y1 * cp - z1 * sp;
      const z2 = y1 * sp + z1 * cp;
      const dist = 9;
      const f = dist / (dist + y2);
      return { x: x1 * f, y: z2 * f, depth: y2 };
    }

    function draw() {
      const { ctx, w, h } = resize(canvas);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#fbf7f0";
      ctx.fillRect(0, 0, w, h);
      if (!graph) return;
      const pts = graph.points;
      const ids = Object.keys(pts);
      const fallback = ids.reduce((s, id) => add(s, pts[id]), [0, 0, 0]).map((v) => v / Math.max(1, ids.length));
      const center = graph.center || fallback;
      const raw = {};
      ids.forEach((id) => { raw[id] = projectRaw(sub(pts[id], center)); });
      const extraRaw = (p) => projectRaw(sub(p, center));
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      function grow(q) {
        if (!q) return;
        minX = Math.min(minX, q.x); maxX = Math.max(maxX, q.x);
        minY = Math.min(minY, q.y); maxY = Math.max(maxY, q.y);
      }
      Object.values(raw).forEach(grow);
      (graph.rings || []).forEach((ring) => {
        sampleRing(ring, 24).forEach((p) => grow(extraRaw(p)));
      });
      if (graph.sphere) {
        const dir = viewDir(graph.sphere.center);
        const basis = ringBasis(dir);
        for (let i = 0; i < 24; i += 1) {
          const t = (i / 24) * Math.PI * 2;
          const p = add(graph.sphere.center, add(mul(basis.u, Math.cos(t) * graph.sphere.radius), mul(basis.v, Math.sin(t) * graph.sphere.radius)));
          grow(extraRaw(p));
        }
      }
      (graph.balls || []).forEach((ball) => {
        const basis = ringBasis(viewDir(ball.center));
        for (let i = 0; i < 24; i += 1) {
          const t = (i / 24) * Math.PI * 2;
          grow(extraRaw(add(ball.center, add(mul(basis.u, Math.cos(t) * ball.radius), mul(basis.v, Math.sin(t) * ball.radius)))));
        }
      });
      if (graph.apex) grow(extraRaw(graph.apex));
      const pad = 58;
      const bw = Math.max(0.4, maxX - minX);
      const bh = Math.max(0.4, maxY - minY);
      const scale = cam.zoom * Math.min((w - pad * 2) / bw, (h - pad * 2) / bh);
      const ox = w / 2 - ((minX + maxX) / 2) * scale;
      const oy = h / 2 + ((minY + maxY) / 2) * scale;
      const S = (q) => ({ x: ox + q.x * scale, y: oy - q.y * scale, depth: q.depth });
      const screen = {};
      ids.forEach((id) => { screen[id] = S(raw[id]); });

      function shoelace(faceIds) {
        let s = 0;
        for (let i = 0; i < faceIds.length; i += 1) {
          const a = screen[faceIds[i]];
          const b = screen[faceIds[(i + 1) % faceIds.length]];
          s += a.x * b.y - b.x * a.y;
        }
        return s;
      }

      const faces = (graph.faces || []).map((face) => ({
        ...face,
        front: shoelace(face.ids) > 0,
        depth: face.ids.reduce((sum, id) => sum + screen[id].depth, 0) / face.ids.length,
      }));

      const edgeMap = new Map();
      function addEdge(a, b, role) {
        const key = [a, b].sort().join("|");
        const prev = edgeMap.get(key);
        if (!prev) edgeMap.set(key, { a, b, role, fronts: 0 });
        else if (role === "hot" || role === "aux") prev.role = role;
      }
      if (graph.style === "solid") {
        faces.forEach((face) => {
          if (face.name === "section") return;
          for (let i = 0; i < face.ids.length; i += 1) {
            const a = face.ids[i];
            const b = face.ids[(i + 1) % face.ids.length];
            addEdge(a, b, "edge");
            if (face.front) edgeMap.get([a, b].sort().join("|")).fronts += 1;
          }
        });
      }

      faces.filter((f) => graph.style === "sheet" || f.front).sort((a, b) => b.depth - a.depth).forEach((face) => {
        ctx.beginPath();
        face.ids.forEach((id, i) => {
          const p = screen[id];
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        if (face.role === "hot") ctx.fillStyle = "rgba(156,43,43,0.28)";
        else if (face.role === "section") ctx.fillStyle = "rgba(31,107,74,0.28)";
        else if (face.role === "flap") ctx.fillStyle = "rgba(30,58,95,0.22)";
        else ctx.fillStyle = "rgba(30,58,95,0.13)";
        ctx.fill();
      });

      function drawSeg(a, b, role) {
        const p = screen[a];
        const q = screen[b];
        if (!p || !q) return;
        let x2 = q.x;
        let y2 = q.y;
        if (revealKeys && revealKeys.has(lineKey(a, b) + ":" + role) && reveal < 1) {
          x2 = p.x + (q.x - p.x) * reveal;
          y2 = p.y + (q.y - p.y) * reveal;
        }
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(x2, y2);
        if (role === "ghost") {
          ctx.strokeStyle = "#a39888";
          ctx.lineWidth = 1.2;
          ctx.setLineDash([5, 5]);
        } else if (role === "hot") {
          ctx.strokeStyle = "#9c2b2b";
          ctx.lineWidth = 3;
          ctx.setLineDash([]);
        } else if (role === "aux") {
          ctx.strokeStyle = "#1f6b4a";
          ctx.lineWidth = 1.8;
          ctx.setLineDash([6, 4]);
        } else if (role === "hidden") {
          ctx.strokeStyle = "rgba(36,48,68,0.55)";
          ctx.lineWidth = 1.25;
          ctx.setLineDash([4, 4]);
        } else {
          ctx.strokeStyle = "#243044";
          ctx.lineWidth = 1.7;
          ctx.setLineDash([]);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (graph.style === "solid") {
        edgeMap.forEach((edge) => {
          const role = edge.role === "hot" || edge.role === "aux" ? edge.role : (edge.fronts === 0 ? "hidden" : "edge");
          drawSeg(edge.a, edge.b, role);
        });
        (graph.lines || []).forEach((ln) => drawSeg(ln.a, ln.b, ln.role));
      } else {
        (graph.lines || []).forEach((ln) => drawSeg(ln.a, ln.b, ln.role));
      }
      if (fadeLines.length && reveal < 1) {
        ctx.save();
        ctx.globalAlpha = 1 - reveal;
        fadeLines.forEach((ln) => drawSeg(ln.a, ln.b, ln.role));
        ctx.restore();
      }

      function viewDir(worldPoint) {
        const e = 0.05;
        const base = projectRaw(sub(worldPoint, center)).depth;
        const g = [0, 1, 2].map((axis) => {
          const o = [0, 0, 0];
          o[axis] = e;
          return (projectRaw(sub(add(worldPoint, o), center)).depth - base) / e;
        });
        if (Math.hypot(g[0], g[1], g[2]) < 1e-8) return [0, 1, 0];
        return norm(g);
      }

      function sphereLoop() {
        const dir = viewDir(graph.sphere.center);
        const basis = ringBasis(dir);
        const radius = graph.sphere.radius;
        const pts = [];
        for (let i = 0; i < 72; i += 1) {
          const t = (i / 72) * Math.PI * 2;
          const p = add(graph.sphere.center, add(mul(basis.u, Math.cos(t) * radius), mul(basis.v, Math.sin(t) * radius)));
          pts.push(S(extraRaw(p)));
        }
        return pts;
      }

      function fillSphere() {
        const loop = sphereLoop();
        ctx.beginPath();
        loop.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
        ctx.closePath();
        ctx.fillStyle = "rgba(30,58,95,0.10)";
        ctx.fill();
      }

      function strokeSphere() {
        const loop = sphereLoop();
        ctx.beginPath();
        loop.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
        ctx.closePath();
        ctx.setLineDash([]);
        ctx.strokeStyle = "#243044";
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }

      // 容器里的铁球：轮廓圆算法与已有的球一致；被圆柱侧壁或另一个球挡住的轮廓段画成虚线。
      const BALL_TONES = {
        warm: { fill: "rgba(156,43,43,0.16)", stroke: "#9c2b2b" },
        cool: { fill: "rgba(138,106,50,0.18)", stroke: "#8a6a32" },
      };

      function ballLoop(ball) {
        const basis = ringBasis(viewDir(ball.center));
        const loop = [];
        for (let i = 0; i < 96; i += 1) {
          const t = (i / 96) * Math.PI * 2;
          loop.push(add(ball.center, add(mul(basis.u, Math.cos(t) * ball.radius), mul(basis.v, Math.sin(t) * ball.radius))));
        }
        return loop;
      }

      // 从 p 朝观察者（深度减小的方向）看，是否先碰到这个球。
      function ballInFront(ball, p, dir) {
        const oc = sub(ball.center, p);
        const tc = -dot(oc, dir);
        if (tc <= 1e-6) return false;
        const perp = add(oc, mul(dir, tc));
        return dot(perp, perp) < ball.radius * ball.radius - 1e-6;
      }

      // 圆柱侧壁挡住：沿视线往观察者方向走，在到达圆柱轴线所在深度之前穿出侧面。
      function wallInFront(p) {
        const shells = (graph.rings || []).filter((ring) => ring.shell);
        if (graph.silhouette !== "cylinder" || shells.length < 2 || graph.apex) return false;
        const r = shells[0].radius;
        const dir = viewDir(p);
        const horiz = Math.hypot(dir[0], dir[1]);
        if (horiz < 1e-6) return false;
        const a = dir[0] * dir[0] + dir[1] * dir[1];
        const b = 2 * (p[0] * dir[0] + p[1] * dir[1]);
        const c = p[0] * p[0] + p[1] * p[1] - r * r;
        const disc = b * b - 4 * a * c;
        if (disc < 0) return false;
        const tExit = (-b - Math.sqrt(disc)) / (2 * a);
        if (tExit >= -1e-6) return false;
        const exit = add(p, mul(dir, tExit));
        const zLo = Math.min(shells[0].center[2], shells[1].center[2]);
        const zHi = Math.max(shells[0].center[2], shells[1].center[2]);
        if (exit[2] < zLo - 1e-6 || exit[2] > zHi + 1e-6) return false;
        return exit[0] * dir[0] + exit[1] * dir[1] < -1e-6;
      }

      function ballPointHidden(ball, p) {
        if (wallInFront(p)) return true;
        const dir = viewDir(p);
        return (graph.balls || []).some((other) => other !== ball && ballInFront(other, p, dir));
      }

      function drawBalls(pass) {
        const balls = (graph.balls || []).slice().sort((x, y) => extraRaw(y.center).depth - extraRaw(x.center).depth);
        balls.forEach((ball) => {
          const tone = BALL_TONES[ball.tone] || BALL_TONES.cool;
          const world = ballLoop(ball);
          const scr = world.map((p) => S(extraRaw(p)));
          if (pass === "fill") {
            ctx.beginPath();
            scr.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
            ctx.closePath();
            ctx.fillStyle = tone.fill;
            ctx.fill();
            return;
          }
          for (let i = 0; i < scr.length; i += 1) {
            const j = (i + 1) % scr.length;
            const mid = mul(add(world[i], world[j]), 0.5);
            const hidden = ballPointHidden(ball, mid);
            ctx.beginPath();
            ctx.moveTo(scr[i].x, scr[i].y);
            ctx.lineTo(scr[j].x, scr[j].y);
            ctx.setLineDash(hidden ? [4, 4] : []);
            ctx.strokeStyle = hidden ? "rgba(36,48,68,0.55)" : tone.stroke;
            ctx.lineWidth = hidden ? 1.25 : 1.8;
            ctx.stroke();
          }
          ctx.setLineDash([]);
          (ball.contacts || []).forEach((contact) => {
            const q = S(extraRaw(contact));
            ctx.beginPath();
            ctx.arc(q.x, q.y, 3, 0, Math.PI * 2);
            ctx.fillStyle = tone.stroke;
            ctx.fill();
          });
        });
        if (pass !== "fill" && balls.length && graph.ballLink) {
          const a = S(extraRaw(graph.ballLink[0]));
          const b = S(extraRaw(graph.ballLink[1]));
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = "#1f6b4a";
          ctx.lineWidth = 1.6;
          ctx.setLineDash([6, 4]);
          ctx.stroke();
          ctx.restore();
          ctx.setLineDash([]);
          [a, b].forEach((q) => {
            ctx.beginPath();
            ctx.arc(q.x, q.y, 3, 0, Math.PI * 2);
            ctx.fillStyle = "#1f6b4a";
            ctx.fill();
          });
        }
        if (pass !== "fill" && balls.length) {
          // 半径标在下球的一条水平半径上
          const ball = graph.balls[0];
          const side = [-viewDir(ball.center)[1], viewDir(ball.center)[0], 0];
          const len = Math.hypot(side[0], side[1]) || 1;
          const end = add(ball.center, [side[0] / len * ball.radius, side[1] / len * ball.radius, 0]);
          const p = S(extraRaw(ball.center));
          const q = S(extraRaw(end));
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = "#1f6b4a";
          ctx.lineWidth = 1.6;
          ctx.setLineDash([]);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
          ctx.fillStyle = "#1f6b4a";
          ctx.fill();
          ctx.font = "15px Palatino Linotype, Songti SC, SimSun, serif";
          ctx.lineWidth = 3;
          ctx.strokeStyle = "rgba(251,247,240,0.92)";
          const lx = (p.x + q.x) / 2;
          const ly = (p.y + q.y) / 2 - 8;
          ctx.strokeText("r", lx - 4, ly);
          ctx.fillStyle = "#1f6b4a";
          ctx.fillText("r", lx - 4, ly);
        }
      }

      function capFacesCamera(ring) {
        if (!ring.shell) return false;
        const n = norm(ring.normal || [0, 0, 1]);
        const shells = (graph.rings || []).filter((item) => item.shell);
        let outward = n;
        if (graph.apex && shells.length < 2) {
          if (dot(n, sub(graph.apex, ring.center)) > 0) outward = mul(n, -1);
        } else if (shells.length >= 2) {
          let maxD = -Infinity;
          let minD = Infinity;
          shells.forEach((item) => {
            const d = dot(item.center, n);
            maxD = Math.max(maxD, d);
            minD = Math.min(minD, d);
          });
          if (dot(ring.center, n) <= minD + 1e-6) outward = mul(n, -1);
        }
        return dot(outward, viewDir(ring.center)) < -0.12;
      }

      function drawRing(ring) {
        const worlds = sampleRing(ring, 72);
        if (worlds.length < 8) return;
        const scr = worlds.map((p) => S(extraRaw(p)));
        const cd = extraRaw(ring.center).depth;
        const facing = capFacesCamera(ring);
        ctx.beginPath();
        scr.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
        ctx.closePath();
        ctx.fillStyle = ring.role === "hot" ? "rgba(156,43,43,0.14)" : "rgba(30,58,95,0.06)";
        ctx.fill();
        for (let i = 0; i < scr.length; i += 1) {
          const j = (i + 1) % scr.length;
          const hidden = !facing && (scr[i].depth + scr[j].depth) / 2 > cd + 0.02;
          ctx.beginPath();
          ctx.moveTo(scr[i].x, scr[i].y);
          ctx.lineTo(scr[j].x, scr[j].y);
          ctx.setLineDash(hidden ? [4, 4] : []);
          if (ring.role === "hot") {
            ctx.strokeStyle = hidden ? "rgba(156,43,43,0.45)" : "#9c2b2b";
            ctx.lineWidth = 2.2;
          } else if (hidden) {
            ctx.strokeStyle = "rgba(36,48,68,0.55)";
            ctx.lineWidth = 1.25;
          } else {
            ctx.strokeStyle = "#243044";
            ctx.lineWidth = 1.7;
          }
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }

      function ringItems(ring, ri) {
        return sampleRing(ring, 48).map((world) => {
          const q = S(extraRaw(world));
          return { x: q.x, y: q.y, world, ri };
        });
      }

      function fillHull(items) {
        const hull = convexHull(items);
        if (hull.length < 3) return hull;
        ctx.beginPath();
        hull.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.closePath();
        ctx.fillStyle = "rgba(30,58,95,0.10)";
        ctx.fill();
        return hull;
      }

      function strokeGenerators(hull) {
        ctx.setLineDash([]);
        ctx.strokeStyle = "#243044";
        ctx.lineWidth = 1.8;
        for (let i = 0; i < hull.length; i += 1) {
          const a = hull[i];
          const b = hull[(i + 1) % hull.length];
          if (a.ri === b.ri) continue;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      function drawRounds() {
        const rings = graph.rings || [];
        const hasFaces = graph.faces && graph.faces.length;
        if (graph.sphere && !hasFaces) fillSphere();
        const shells = rings.filter((ring) => ring.shell);
        let hullItems = null;
        if (graph.silhouette === "cylinder" && shells.length >= 2) {
          hullItems = [];
          shells.forEach((ring, ri) => ringItems(ring, ri).forEach((item) => hullItems.push(item)));
        } else if (graph.silhouette === "cone" && graph.apex) {
          const shell = shells[0];
          if (shell) {
            hullItems = ringItems(shell, 0);
            const q = S(extraRaw(graph.apex));
            hullItems.push({ x: q.x, y: q.y, world: graph.apex, ri: 1 });
          }
        }
        const hull = hullItems ? fillHull(hullItems) : null;
        rings.slice().sort((a, b) => extraRaw(b.center).depth - extraRaw(a.center).depth).forEach(drawRing);
        if (hull) strokeGenerators(hull);
        if (graph.balls) drawBalls("fill");
        if (graph.sphere) strokeSphere();
        if (graph.balls) drawBalls("stroke");
        if ((rings.length || graph.sphere || graph.balls) && graph.lines) {
          graph.lines.forEach((ln) => {
            if (ln.role === "hot" || ln.role === "aux") drawSeg(ln.a, ln.b, ln.role);
          });
        }
      }

      drawRounds();

      if (graph.axes && pts.A && pts.B && pts.D && pts.A1) {
        drawArrow(ctx, screen.A, screen.B, "x");
        drawArrow(ctx, screen.A, screen.D, "y");
        drawArrow(ctx, screen.A, screen.A1, "z");
      }

      (graph.marks || []).forEach((mark) => drawRightAngle(ctx, extraRaw, S, mark));
      (graph.arcs || []).forEach((arc) => drawArc(ctx, extraRaw, S, center, arc));

      const hub = ids.reduce((s, id) => ({ x: s.x + screen[id].x, y: s.y + screen[id].y }), { x: 0, y: 0 });
      hub.x /= ids.length;
      hub.y /= ids.length;
      ctx.font = "15px Palatino Linotype, Songti SC, SimSun, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      (graph.labels || []).forEach((label) => {
        const p = screen[label.id];
        if (!p) return;
        let dx = p.x - hub.x;
        let dy = p.y - hub.y;
        const L = Math.hypot(dx, dy) || 1;
        dx = (dx / L) * 16;
        dy = (dy / L) * 16;
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(251,247,240,0.92)";
        ctx.strokeText(label.text, p.x + dx, p.y + dy);
        ctx.fillStyle = "#1c1915";
        ctx.fillText(label.text, p.x + dx, p.y + dy);
      });
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";

      ctx.font = "13px Microsoft YaHei, PingFang SC, sans-serif";
      ctx.fillStyle = "#6d645b";
      const modeText = cam.mode === "oblique" ? "斜二测直观图" : "拖动旋转，滚轮缩放";
      ctx.fillText(modeText, 16, h - 16);
      if (graph.note) {
        ctx.fillStyle = "#1c1915";
        ctx.fillText(graph.note, 16, 24);
      }
    }

    function drawArrow(ctx, a, b, text) {
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = "#8a6a32";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([]);
      ctx.stroke();
      ctx.fillStyle = "#8a6a32";
      ctx.font = "14px Palatino Linotype, SimSun, serif";
      ctx.fillText(text, b.x + 6, b.y - 6);
    }

    function drawRightAngle(ctx, extraRaw, S, mark) {
      const s = mark.size || 0.28;
      const u = mul(norm(mark.u), s);
      const v = mul(norm(mark.v), s);
      const p0 = mark.at;
      const p1 = add(p0, u);
      const p2 = add(p1, v);
      const p3 = add(p0, v);
      const q = [p0, p1, p2, p3].map((p) => S(extraRaw(p)));
      ctx.beginPath();
      ctx.moveTo(q[1].x, q[1].y);
      ctx.lineTo(q[2].x, q[2].y);
      ctx.lineTo(q[3].x, q[3].y);
      ctx.strokeStyle = "#1f6b4a";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    function drawArc(ctx, extraRaw, S, center, arc) {
      const r = arc.radius || 0.48;
      ctx.beginPath();
      for (let i = 0; i <= 24; i += 1) {
        const dir = slerp(arc.u, arc.v, i / 24);
        const p = add(arc.at, mul(dir, r));
        const q = S(extraRaw(p));
        if (i === 0) ctx.moveTo(q.x, q.y);
        else ctx.lineTo(q.x, q.y);
      }
      ctx.strokeStyle = "#9c2b2b";
      ctx.lineWidth = 2;
      ctx.stroke();
      const midDir = slerp(arc.u, arc.v, 0.5);
      const lp = S(extraRaw(add(arc.at, mul(midDir, r + 0.22))));
      ctx.font = "14px Palatino Linotype, SimSun, serif";
      ctx.fillStyle = "#9c2b2b";
      ctx.fillText(arc.label, lp.x, lp.y);
    }

    function pointer(e) {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
    canvas.addEventListener("pointerdown", (e) => {
      if (cam.mode !== "orbit") return;
      dragging = true;
      last = pointer(e);
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const p = pointer(e);
      cam.yaw += (p.x - last.x) * 0.01;
      cam.pitch += (p.y - last.y) * 0.008;
      cam.pitch = Math.max(-0.2, Math.min(1.35, cam.pitch));
      cam.userMoved = true;
      last = p;
      draw();
    });
    canvas.addEventListener("pointerup", () => { dragging = false; });
    canvas.addEventListener("pointerleave", () => { dragging = false; });
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      cam.zoom *= e.deltaY > 0 ? 0.92 : 1.08;
      cam.zoom = Math.max(0.6, Math.min(2.4, cam.zoom));
      draw();
    }, { passive: false });

    const observer = new ResizeObserver(() => draw());
    observer.observe(canvas);

    return {
      setGraph(next, refocus) {
        if (transitionRaf) cancelAnimationFrame(transitionRaf);
        transitionRaf = 0;
        const sameStep = graph && next && graph.stepTitle === next.stepTitle && graph.stepText === next.stepText && reveal === 1;
        if (refocus) cam.userMoved = false;
        if (!graph || !next || reduceMotion || sameStep) {
          graph = next;
          reveal = 1;
          revealKeys = null;
          fadeLines = [];
          if (next && next.view && !cam.userMoved && cam.mode === "orbit") {
            cam.yaw = next.view.yaw;
            cam.pitch = next.view.pitch;
          }
          draw();
          return;
        }
        const prev = graph;
        const prevKeys = new Set((prev.lines || []).map((ln) => lineKey(ln.a, ln.b)));
        revealKeys = new Set();
        (next.lines || []).forEach((ln) => {
          if ((ln.role === "aux" || ln.role === "hot") && !prevKeys.has(lineKey(ln.a, ln.b))) {
            revealKeys.add(lineKey(ln.a, ln.b) + ":" + ln.role);
          }
        });
        fadeLines = (prev.lines || []).filter((ln) => {
          if (ln.role !== "aux" && ln.role !== "hot") return false;
          return !(next.lines || []).some((item) => lineKey(item.a, item.b) === lineKey(ln.a, ln.b));
        });
        const startYaw = cam.yaw;
        const startPitch = cam.pitch;
        const endYaw = next.view && !cam.userMoved && cam.mode === "orbit" ? next.view.yaw : cam.yaw;
        const endPitch = next.view && !cam.userMoved && cam.mode === "orbit" ? next.view.pitch : cam.pitch;
        graph = next;
        const started = performance.now();
        const duration = 640;
        function frame(now) {
          const u = Math.min(1, (now - started) / duration);
          const eased = u * u * (3 - 2 * u);
          reveal = eased;
          if (!cam.userMoved && cam.mode === "orbit") {
            const turn = Math.atan2(Math.sin(endYaw - startYaw), Math.cos(endYaw - startYaw));
            cam.yaw = startYaw + turn * eased;
            cam.pitch = startPitch + (endPitch - startPitch) * eased;
          }
          draw();
          if (u < 1) transitionRaf = requestAnimationFrame(frame);
          else {
            transitionRaf = 0;
            reveal = 1;
            revealKeys = null;
            fadeLines = [];
            draw();
          }
        }
        transitionRaf = requestAnimationFrame(frame);
      },
      setMode(mode) {
        cam.mode = mode;
        draw();
      },
      look() {
        cam.userMoved = false;
        if (graph && graph.view) {
          cam.yaw = graph.view.yaw;
          cam.pitch = graph.view.pitch;
        }
        cam.zoom = 1;
        draw();
      },
      snapshot() {
        draw();
        return canvas.toDataURL("image/png");
      },
      draw,
      destroy() {
        if (transitionRaf) cancelAnimationFrame(transitionRaf);
        observer.disconnect();
      },
    };
  }

  root.ChuanSolid = { catalog, build, mount, degLabel };
})(typeof globalThis !== "undefined" ? globalThis : this);
