/* 川考数学工坊：圆锥曲线、圆的计算。公式按人教 A 版选择性必修第一册。 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.ChuanMath = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const EPS = 1e-9;

  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) {
      const t = a % b;
      a = b;
      b = t;
    }
    return a || 1;
  }

  function parseExpr(input) {
    if (input == null) return null;
    let s = String(input).trim();
    if (!s) return null;
    s = s.replace(/\s+/g, "");
    s = s.replace(/\\dfrac|\\tfrac|\\frac/g, "FRAC");
    s = s.replace(/FRAC\{([^{}]+)\}\{([^{}]+)\}/g, "($1)/($2)");
    s = s.replace(/\\sqrt\{([^{}]+)\}/g, "sqrt($1)");
    s = s.replace(/√\(([^)]+)\)/g, "sqrt($1)");
    s = s.replace(/√([0-9]+(?:\.[0-9]+)?)/g, "sqrt($1)");
    s = s.replace(/π/g, "pi");
    if (!/^[0-9+\-*/().,a-z]+$/i.test(s)) {
      throw new Error("算式里有读不懂的符号");
    }
    let i = 0;
    function peek() { return s[i]; }
    function eat(ch) {
      if (s[i] !== ch) throw new Error("算式不完整");
      i += 1;
    }
    function number() {
      const start = i;
      if (s[i] === ".") i += 1;
      while (i < s.length && /[0-9.]/.test(s[i])) i += 1;
      if (start === i) return null;
      const raw = s.slice(start, i);
      if ((raw.match(/\./g) || []).length > 1) throw new Error("小数点写重了");
      return Number(raw);
    }
    function factor() {
      if (peek() === "+") { i += 1; return factor(); }
      if (peek() === "-") { i += 1; return -factor(); }
      if (s.startsWith("sqrt", i)) {
        i += 4;
        eat("(");
        const v = expr();
        eat(")");
        if (v < 0) throw new Error("根号里不能是负数");
        return Math.sqrt(v);
      }
      if (s.startsWith("pi", i)) { i += 2; return Math.PI; }
      if (peek() === "(") {
        i += 1;
        const v = expr();
        eat(")");
        return v;
      }
      const n = number();
      if (n == null) throw new Error("算式不完整");
      return n;
    }
    function power() {
      let v = factor();
      if (peek() === "^") {
        i += 1;
        const e = factor();
        v = Math.pow(v, e);
      }
      return v;
    }
    function term() {
      let v = power();
      while (peek() === "*" || peek() === "/") {
        const op = peek();
        i += 1;
        const r = power();
        v = op === "*" ? v * r : v / r;
      }
      return v;
    }
    function expr() {
      let v = term();
      while (peek() === "+" || peek() === "-") {
        const op = peek();
        i += 1;
        const r = term();
        v = op === "+" ? v + r : v - r;
      }
      return v;
    }
    const value = expr();
    if (i !== s.length) throw new Error("算式没有写完");
    if (!Number.isFinite(value)) throw new Error("这个数没法算");
    return value;
  }

  function prettyParts(n) {
    if (!Number.isFinite(n)) return { kind: "dec", sign: 1, s: "?" };
    const sign = n < 0 ? -1 : 1;
    const x = Math.abs(n);
    if (x < 1e-10) return { kind: "int", sign: 1, v: 0 };
    if (Math.abs(x - Math.round(x)) < 1e-8) return { kind: "int", sign, v: Math.round(x) };
    for (let q = 2; q <= 16; q += 1) {
      const p = Math.round(x * q);
      if (Math.abs(p / q - x) < 1e-8) {
        const g = gcd(p, q);
        return { kind: "frac", sign, p: p / g, q: q / g };
      }
    }
    for (let den = 1; den <= 12; den += 1) {
      for (let rad = 1; rad <= 120; rad += 1) {
        const v = Math.sqrt(rad) / den;
        if (Math.abs(v - x) < 5e-8) {
          let r = rad;
          let c = 1;
          for (let f = 2; f * f <= r; f += 1) {
            while (r % (f * f) === 0) {
              r /= f * f;
              c *= f;
            }
          }
          const g = gcd(c, den);
          return { kind: "sqrt", sign, coef: c / g, rad: r, den: den / g };
        }
      }
    }
const square = x * x;
  for (let q = 1; q <= 16; q += 1) {
    const p = Math.round(square * q);
    if (p <= 0) continue;
    if (Math.abs(p / q - square) > 5e-5) continue;
    let radicand = p * q;
    let denom = q;
    let coef = 1;
    for (let f = 2; f * f <= radicand; f += 1) {
      while (radicand % (f * f) === 0) {
        radicand /= f * f;
        coef *= f;
      }
    }
    const g = gcd(coef, denom);
    return { kind: "sqrt", sign, coef: coef / g, rad: radicand, den: denom / g };
  }
  let s = x.toFixed(4).replace(/0+$/, "").replace(/\.$/, "");
  return { kind: "dec", sign, s };
}

  function latexOfParts(parts, opts) {
    const coefMode = opts && opts.coef;
    const sign = parts.sign < 0 ? "-" : "";
    if (parts.kind === "int") {
      if (coefMode && parts.v === 1 && sign === "") return coefMode === "var" ? "" : "1";
      if (coefMode && parts.v === 1 && sign === "-") return "-";
      if (coefMode && parts.v === 0) return "0";
      return sign + String(parts.v);
    }
    if (parts.kind === "frac") {
      return sign + "\\dfrac{" + parts.p + "}{" + parts.q + "}";
    }
    if (parts.kind === "sqrt") {
      const rad = parts.rad === 1 ? "" : "\\sqrt{" + parts.rad + "}";
      let body;
      if (parts.coef === 1) body = rad || "1";
      else body = parts.coef + (rad || "");
      if (parts.den === 1) return sign + body;
      return sign + "\\dfrac{" + body + "}{" + parts.den + "}";
    }
    return sign + parts.s;
  }

  function latexNum(n) {
    return latexOfParts(prettyParts(n));
  }

  function plainNum(n) {
    const p = prettyParts(n);
    const sign = p.sign < 0 ? "-" : "";
    if (p.kind === "int") return sign + p.v;
    if (p.kind === "frac") return sign + p.p + "/" + p.q;
    if (p.kind === "sqrt") {
      const rad = p.rad === 1 ? "" : "√" + p.rad;
      const body = (p.coef === 1 ? "" : String(p.coef)) + (rad || "1");
      return sign + (p.den === 1 ? body : body + "/" + p.den);
    }
    return sign + p.s;
  }

  function polyLatex(A, B, C) {
    function piece(coef, body, first) {
      if (Math.abs(coef) < 1e-10) return "";
      const parts = prettyParts(coef);
      const abs = Object.assign({}, parts, { sign: 1 });
      const mag = latexOfParts(abs, { coef: body ? "var" : "" });
      let shown = mag;
      if (body) {
        if (mag === "") shown = body;
        else if (mag === "-") shown = "-" + body;
        else shown = mag + body;
      }
      if (first) return (parts.sign < 0 ? "-" : "") + shown.replace(/^-/, "");
      return (parts.sign < 0 ? "-" : "+") + shown;
    }
    let s = piece(A, "x^{2}", true) + piece(B, "x", Math.abs(A) < 1e-10) + piece(C, "", Math.abs(A) < 1e-10 && Math.abs(B) < 1e-10);
    s = s.replace(/\+\-/g, "-").replace(/\-\-/g, "+");
    if (!s) s = "0";
    return s + "=0";
  }

  function curveSpec(input) {
    const type = input.type;
    if (type === "circle") {
      const r = Number(input.r);
      if (!(r > 0)) throw new Error("半径要大于 0");
      return {
        type: "circle",
        cx: Number(input.cx) || 0,
        cy: Number(input.cy) || 0,
        r,
        r2: r * r,
      };
    }
    if (type === "parabola") {
      const p = Number(input.p);
      if (!(p > 0)) throw new Error("抛物线的 p 要大于 0");
      const opening = input.opening || "right";
      const signed = (opening === "left" || opening === "down") ? -p : p;
      const axis = opening === "up" || opening === "down" ? "y" : "x";
      return { type: "parabola", opening, p, signed, axis };
    }
    const a2 = Number(input.a2);
    const b2 = Number(input.b2);
    if (!(a2 > 0) || !(b2 > 0)) throw new Error("a² 和 b² 都要大于 0");
    const axis = input.axis === "y" ? "y" : "x";
    if (type === "ellipse" && a2 <= b2 + 1e-12) {
      throw new Error(axis === "x"
        ? "焦点在 x 轴时，要满足 a² > b²。焦点若在 y 轴，把「焦点所在轴」改成 y 轴。"
        : "焦点在 y 轴时，长半轴仍记作 a，要满足 a² > b²。这里的 a² 是长半轴的平方，不是写在 x² 下面的那个数。");
    }
    const c2 = type === "ellipse" ? a2 - b2 : a2 + b2;
    if (c2 <= 0) throw new Error("c² 算出来不是正数，请检查 a²、b²。");
    return {
      type,
      axis,
      a2,
      b2,
      a: Math.sqrt(a2),
      b: Math.sqrt(b2),
      c2,
      c: Math.sqrt(c2),
      e: Math.sqrt(c2) / Math.sqrt(a2),
    };
  }

  function equationLatex(curve) {
    if (curve.type === "circle") {
      const cx = curve.cx;
      const cy = curve.cy;
      const left = (cx === 0 ? "x^{2}" : "(x" + (cx > 0 ? "-" + latexNum(cx) : "+" + latexNum(-cx)) + ")^{2}")
        + "+"
        + (cy === 0 ? "y^{2}" : "(y" + (cy > 0 ? "-" + latexNum(cy) : "+" + latexNum(-cy)) + ")^{2}");
      return left + "=" + latexNum(curve.r2);
    }
    if (curve.type === "parabola") {
      const coef = latexNum(2 * curve.p);
      if (curve.opening === "right") return "y^{2}=" + coef + "x";
      if (curve.opening === "left") return "y^{2}=-" + coef + "x";
      if (curve.opening === "up") return "x^{2}=" + coef + "y";
      return "x^{2}=-" + coef + "y";
    }
    const aDen = latexNum(curve.a2);
    const bDen = latexNum(curve.b2);
    if (curve.type === "ellipse") {
      return curve.axis === "x"
        ? "\\dfrac{x^{2}}{" + aDen + "}+\\dfrac{y^{2}}{" + bDen + "}=1"
        : "\\dfrac{y^{2}}{" + aDen + "}+\\dfrac{x^{2}}{" + bDen + "}=1";
    }
    return curve.axis === "x"
      ? "\\dfrac{x^{2}}{" + aDen + "}-\\dfrac{y^{2}}{" + bDen + "}=1"
      : "\\dfrac{y^{2}}{" + aDen + "}-\\dfrac{x^{2}}{" + bDen + "}=1";
  }

  function properties(curve) {
    if (curve.type === "circle") {
      return {
        chapter: "选择性必修第一册 2.4–2.5",
        definition: "圆是平面内到定点的距离等于定长的点的集合。定点是圆心，定长是半径。",
        items: [
          ["圆心", "(" + plainNum(curve.cx) + "," + plainNum(curve.cy) + ")"],
          ["半径", plainNum(curve.r)],
        ],
      };
    }
    if (curve.type === "parabola") {
      const p = curve.p;
      const focus = curve.opening === "right" ? [p / 2, 0]
        : curve.opening === "left" ? [-p / 2, 0]
          : curve.opening === "up" ? [0, p / 2]
            : [0, -p / 2];
      const directrix = curve.axis === "x"
        ? "x=" + plainNum(curve.opening === "right" ? -p / 2 : p / 2)
        : "y=" + plainNum(curve.opening === "up" ? -p / 2 : p / 2);
      return {
        chapter: "选择性必修第一册 3.3",
        definition: "平面内到定点 F 与到定直线 l（F 不在 l 上）的距离相等的点的轨迹是抛物线。定点是焦点，定直线是准线。离心率 e=1。",
        items: [
          ["p", plainNum(p)],
          ["焦点 F", "(" + plainNum(focus[0]) + "," + plainNum(focus[1]) + ")"],
          ["准线", directrix],
          ["焦半径", curve.axis === "x" ? "|PF|=|x₀|+p/2" : "|PF|=|y₀|+p/2"],
        ],
        focus,
        directrixValue: curve.opening === "right" ? -p / 2 : curve.opening === "left" ? p / 2 : curve.opening === "up" ? -p / 2 : p / 2,
      };
    }
    const horiz = curve.axis === "x";
    const foci = horiz ? [[curve.c, 0], [-curve.c, 0]] : [[0, curve.c], [0, -curve.c]];
    const vertices = horiz
      ? [[curve.a, 0], [-curve.a, 0]]
      : [[0, curve.a], [0, -curve.a]];
    const covertices = curve.type === "ellipse"
      ? (horiz ? [[0, curve.b], [0, -curve.b]] : [[curve.b, 0], [-curve.b, 0]])
      : [];
    const dir = curve.a2 / curve.c;
    const directrices = horiz
      ? ["x=" + plainNum(dir), "x=" + plainNum(-dir)]
      : ["y=" + plainNum(dir), "y=" + plainNum(-dir)];
    const asym = curve.type === "hyperbola"
      ? (horiz
        ? ["y=" + plainNum(curve.b / curve.a) + "x", "y=" + plainNum(-curve.b / curve.a) + "x"]
        : ["y=" + plainNum(curve.a / curve.b) + "x", "y=" + plainNum(-curve.a / curve.b) + "x"])
      : [];
    const items = [
      ["a", plainNum(curve.a)],
      ["b", plainNum(curve.b)],
      ["c", plainNum(curve.c)],
      ["离心率 e", plainNum(curve.e)],
      ["焦点", foci.map((p) => "(" + plainNum(p[0]) + "," + plainNum(p[1]) + ")").join("，")],
      ["准线", directrices.join("，")],
    ];
    if (asym.length) items.push(["渐近线", asym.join("，")]);
    if (curve.type === "ellipse") items.push(["通径", plainNum(2 * curve.b2 / curve.a)]);
    return {
      chapter: curve.type === "ellipse" ? "选择性必修第一册 3.1" : "选择性必修第一册 3.2",
      definition: curve.type === "ellipse"
        ? "平面内到两个定点 F₁、F₂ 的距离之和等于常数 2a（2a > |F₁F₂|）的点的轨迹是椭圆。"
        : "平面内到两个定点 F₁、F₂ 的距离之差的绝对值等于常数 2a（2a < |F₁F₂|）的点的轨迹是双曲线。",
      items,
      foci,
      vertices,
      covertices,
      directrices,
      directrixAbs: dir,
      asymptoteSlope: curve.type === "hyperbola"
        ? (horiz ? curve.b / curve.a : curve.a / curve.b)
        : 0,
    };
  }

  function quadraticCoeffs(curve, x0, y0, dx, dy) {
    const x2 = dx * dx;
    const y2 = dy * dy;
    const xy = 2 * dx * x0;
    const yy = 2 * dy * y0;
    if (curve.type === "circle") {
      return {
        A: x2 + y2,
        B: 2 * (x0 - curve.cx) * dx + 2 * (y0 - curve.cy) * dy,
        C: (x0 - curve.cx) ** 2 + (y0 - curve.cy) ** 2 - curve.r2,
      };
    }
    if (curve.type === "parabola") {
      if (curve.axis === "x") {
        return {
          A: y2,
          B: yy - 2 * curve.signed * dx,
          C: y0 * y0 - 2 * curve.signed * x0,
        };
      }
      return {
        A: x2,
        B: xy - 2 * curve.signed * dy,
        C: x0 * x0 - 2 * curve.signed * y0,
      };
    }
    const a2 = curve.a2;
    const b2 = curve.b2;
    if (curve.type === "ellipse" && curve.axis === "x") {
      return {
        A: x2 / a2 + y2 / b2,
        B: xy / a2 + yy / b2,
        C: x0 * x0 / a2 + y0 * y0 / b2 - 1,
      };
    }
    if (curve.type === "ellipse" && curve.axis === "y") {
      return {
        A: x2 / b2 + y2 / a2,
        B: xy / b2 + yy / a2,
        C: x0 * x0 / b2 + y0 * y0 / a2 - 1,
      };
    }
    if (curve.type === "hyperbola" && curve.axis === "x") {
      return {
        A: x2 / a2 - y2 / b2,
        B: xy / a2 - yy / b2,
        C: x0 * x0 / a2 - y0 * y0 / b2 - 1,
      };
    }
    return {
      A: y2 / a2 - x2 / b2,
      B: yy / a2 - xy / b2,
      C: y0 * y0 / a2 - x0 * x0 / b2 - 1,
    };
  }

  function lineFrame(line) {
    if (!line || line.mode === "none") return null;
    if (line.mode === "vertical") {
      return { x0: Number(line.x) || 0, y0: 0, dx: 0, dy: 1, mode: "vertical", k: null, m: null, x: Number(line.x) || 0 };
    }
    const k = Number(line.k) || 0;
    const m = Number(line.m) || 0;
    return { x0: 0, y0: m, dx: 1, dy: k, mode: "slope", k, m, x: null };
  }

  function intersect(curve, line) {
    const frame = lineFrame(line);
    if (!frame) return null;
    const { A, B, C } = quadraticCoeffs(curve, frame.x0, frame.y0, frame.dx, frame.dy);
    const speed = Math.hypot(frame.dx, frame.dy);
    const disc = B * B - 4 * A * C;
    const result = {
      A, B, C, disc, frame, speed,
      kind: "none",
      points: [],
      chord: null,
      midpoint: null,
      area: null,
    };
    if (Math.abs(A) < 1e-10) {
      if (Math.abs(B) < 1e-10) {
        result.kind = Math.abs(C) < 1e-8 ? "coincide" : "none";
        return result;
      }
      const t = -C / B;
      result.kind = "one";
      result.points = [{ x: frame.x0 + frame.dx * t, y: frame.y0 + frame.dy * t, t }];
      return result;
    }
    if (disc < -1e-8) {
      result.kind = "none";
      return result;
    }
    const root = disc <= 1e-8 ? 0 : Math.sqrt(Math.max(0, disc));
    const t1 = (-B - root) / (2 * A);
    const t2 = (-B + root) / (2 * A);
    const p1 = { x: frame.x0 + frame.dx * t1, y: frame.y0 + frame.dy * t1, t: t1 };
    const p2 = { x: frame.x0 + frame.dx * t2, y: frame.y0 + frame.dy * t2, t: t2 };
    if (root < 1e-8) {
      result.kind = "tangent";
      result.points = [p1];
      return result;
    }
    result.kind = "secant";
    const points = [p1, p2].sort((u, v) => (u.x === v.x ? u.y - v.y : u.x - v.x));
    points[0].name = "A";
    points[1].name = "B";
    result.points = points;
    result.chord = Math.abs(t1 - t2) * speed;
    result.midpoint = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
    result.area = 0.5 * Math.abs(p1.x * p2.y - p2.x * p1.y);
    result.sumX = p1.x + p2.x;
    result.prodX = frame.mode === "slope" ? p1.x * p2.x : null;
    return result;
  }

  function lineLatex(line) {
    if (!line || line.mode === "none") return "";
    if (line.mode === "vertical") return "x=" + latexNum(Number(line.x) || 0);
    const k = Number(line.k) || 0;
    const m = Number(line.m) || 0;
    if (Math.abs(k) < 1e-12) return "y=" + latexNum(m);
    const kPart = Math.abs(Math.abs(k) - 1) < 1e-10 ? (k > 0 ? "x" : "-x") : latexNum(k) + "x";
    if (Math.abs(m) < 1e-12) return "y=" + kPart;
    return "y=" + kPart + (m > 0 ? "+" + latexNum(m) : latexNum(m));
  }

  function relationWord(kind) {
    if (kind === "secant") return "相交于两点";
    if (kind === "tangent") return "相切";
    if (kind === "one") return "只有一个公共点";
    if (kind === "coincide") return "直线落在曲线上，这种情况高考题里不会出现";
    return "没有公共点";
  }

  function explain(input) {
    const curve = curveSpec(input);
    const prop = properties(curve);
    const line = input.line || { mode: "none" };
    const hit = intersect(curve, line);
    const steps = [];
    const eq = equationLatex(curve);
    steps.push({
      title: "写出标准方程，并回到定义",
      paras: [
        { t: "text", v: prop.definition + " 这一问对应 " + prop.chapter + "。" },
        { t: "math", v: eq },
      ],
    });
    if (curve.type === "ellipse" || curve.type === "hyperbola") {
      const rel = curve.type === "ellipse" ? "c^{2}=a^{2}-b^{2}" : "c^{2}=a^{2}+b^{2}";
      steps.push({
        title: "先算 a、b、c、e，再标焦点和准线",
        paras: [
          { t: "text", v: "人教 A 版先由方程读出 a²、b²，再用 " + (curve.type === "ellipse" ? "c²=a²−b²" : "c²=a²+b²") + " 求半焦距，离心率 e=c/a。" },
          { t: "math", v: rel + ",\\quad c=" + latexNum(curve.c) + ",\\quad e=" + latexNum(curve.e) },
          { t: "text", v: "焦点 " + prop.items.find((it) => it[0] === "焦点")[1] + "。准线 " + prop.items.find((it) => it[0] === "准线")[1] + "。" },
        ],
      });
    } else if (curve.type === "parabola") {
      steps.push({
        title: "标出焦点和准线",
        paras: [
          { t: "text", v: "由方程读出 p=" + plainNum(curve.p) + "。焦点到顶点的距离是 p/2，准线在顶点另一侧，到顶点的距离也是 p/2。" },
          { t: "text", v: "焦点 " + prop.items[1][1] + "，准线 " + prop.items[2][1] + "。图上拖动的点若满足到焦点的距离等于到准线的距离，定义就用对了。" },
        ],
      });
    } else {
      steps.push({
        title: "读出圆心和半径",
        paras: [
          { t: "text", v: "圆心 (" + plainNum(curve.cx) + ", " + plainNum(curve.cy) + ")，半径 " + plainNum(curve.r) + "。后面判断直线与圆的位置，教材用的是圆心到直线的距离，不必一上来就联立。" },
        ],
      });
    }

    if (hit && curve.type === "circle" && hit.frame) {
      const f = hit.frame;
      let dist;
      let distLatex;
      if (f.mode === "vertical") {
        dist = Math.abs(curve.cx - f.x);
        distLatex = "d=|" + latexNum(curve.cx) + "-" + latexNum(f.x) + "|=" + latexNum(dist);
      } else {
        dist = Math.abs(f.k * curve.cx - curve.cy + f.m) / Math.hypot(f.k, 1);
        distLatex = "d=\\dfrac{|" + latexNum(f.k) + "\\times" + latexNum(curve.cx) + "-" + latexNum(curve.cy) + "+" + latexNum(f.m) + "|}{\\sqrt{" + latexNum(f.k) + "^{2}+1}}=" + latexNum(dist);
      }
      let judge = "d > r，相离";
      if (Math.abs(dist - curve.r) <= 1e-7) judge = "d = r，相切";
      else if (dist < curve.r) judge = "d < r，相交";
      const paras = [
        { t: "text", v: "直线 " + lineLatex(line).replace(/\\/g, "") + "。先算圆心到直线的距离。" },
        { t: "math", v: distLatex },
        { t: "text", v: "r=" + plainNum(curve.r) + "，" + judge + "。" },
      ];
      if (dist < curve.r - 1e-8) {
        const half = Math.sqrt(curve.r2 - dist * dist);
        paras.push({ t: "math", v: "|AB|=2\\sqrt{r^{2}-d^{2}}=" + latexNum(2 * half) });
      }
      steps.push({ title: "用点到直线的距离判断位置", paras });
    }

    if (hit && curve.type !== "circle") {
      const f = hit.frame;
      const paras = [
        { t: "text", v: "设直线 " + (f.mode === "vertical" ? "x=" + plainNum(f.x) : "y=" + plainNum(f.k) + "x+" + plainNum(f.m)) + "。把它代入曲线方程，整理成关于一个未知数的二次方程。斜率不存在时要单独设成 x=常数，这一步高考经常漏。" },
        { t: "math", v: polyLatex(hit.A, hit.B, hit.C) },
        { t: "math", v: "\\Delta=" + latexNum(hit.disc) },
        { t: "text", v: "所以直线与曲线" + relationWord(hit.kind) + "。" },
      ];
      if (hit.kind === "secant") {
        if (f.mode === "slope") {
          paras.push({
            t: "math",
            v: "x_{1}+x_{2}=" + latexNum(-hit.B / hit.A) + ",\\quad x_{1}x_{2}=" + latexNum(hit.C / hit.A),
          });
        }
        paras.push({
          t: "text",
          v: "交点 A(" + plainNum(hit.points[0].x) + ", " + plainNum(hit.points[0].y) + ")，B(" + plainNum(hit.points[1].x) + ", " + plainNum(hit.points[1].y) + ")。",
        });
        const chordLatex = f.mode === "slope"
          ? "|AB|=\\sqrt{1+k^{2}}\\,\\dfrac{\\sqrt{\\Delta}}{|A|}=" + latexNum(hit.chord)
          : "|AB|=" + latexNum(hit.chord);
        paras.push({ t: "math", v: chordLatex });
        paras.push({
          t: "text",
          v: "中点 M(" + plainNum(hit.midpoint.x) + ", " + plainNum(hit.midpoint.y) + ")。原点与 A、B 构成的三角形面积是 " + plainNum(hit.area) + "。面积公式来自 S=½|x₁y₂−x₂y₁|，O 是坐标原点。",
        });
      } else if (hit.kind === "tangent" || hit.kind === "one") {
        const p = hit.points[0];
        paras.push({ t: "text", v: "公共点是 (" + plainNum(p.x) + ", " + plainNum(p.y) + ")。" });
      }
      steps.push({ title: "联立，用判别式和韦达定理", paras });
    }

    steps.push({
      title: "对照图形检查",
      paras: [
        { t: "text", v: curve.type === "ellipse"
          ? "看图时核对三件事：焦点在长轴上，|PF₁|+|PF₂| 应恒为 2a；直线和曲线的公共点个数与 Δ 一致；弦 AB 的中点落在曲线内部。"
          : curve.type === "hyperbola"
            ? "看图时核对：两支开口方向、渐近线夹着曲线、|PF₁|−|PF₂| 的绝对值恒为 2a。直线若和渐近线平行，联立后二次项系数为 0，只有一个交点或没有交点。"
            : curve.type === "parabola"
              ? "看图时核对：焦点在开口内侧，准线在外侧。曲线上任意一点到焦点、到准线的两条线段应当一样长。"
              : "看图时核对：圆心、半径和弦心距。弦的中垂线应当经过圆心。" },
      ],
    });

    let answer = "标准方程是上面的式子。";
    if (hit && hit.kind === "secant") {
      answer = "交于 A、B 两点，|AB|=" + plainNum(hit.chord) + "，△OAB 的面积为 " + plainNum(hit.area) + "。";
    } else if (hit && (hit.kind === "tangent" || hit.kind === "one")) {
      answer = "直线与曲线" + relationWord(hit.kind) + "。";
    } else if (hit && hit.kind === "none") {
      answer = "直线与曲线没有公共点。";
    }

    return { curve, prop, hit, steps, answer, equation: eq };
  }

  function metricAt(curve, x0, y0, k, metric) {
    const m = y0 - k * x0;
    const hit = intersect(curve, { mode: "slope", k, m });
    if (!hit || hit.kind !== "secant") return null;
    return metric === "chord" ? hit.chord : hit.area;
  }

function solveK(curveInput, x0, y0, target, metric) {
  const curve = curveSpec(curveInput);
  const goal = Number(target);
  if (!(goal > 0)) throw new Error("条件和弦长、面积都要是正数");
  const measure = (k) => metricAt(curve, x0, y0, k, metric);
  const roots = [];
  const samples = [];
  for (let i = -2000; i <= 2000; i += 1) samples.push({ k: i * 0.025, v: measure(i * 0.025) });

  function refineCross(k0, k1) {
    let lo = k0;
    let hi = k1;
    let dlo = measure(lo) - goal;
    for (let step = 0; step < 50; step += 1) {
      const mid = (lo + hi) / 2;
      const mv = measure(mid);
      if (mv == null) return;
      const dm = mv - goal;
      if (dlo * dm <= 0) hi = mid;
      else { lo = mid; dlo = dm; }
    }
    roots.push((lo + hi) / 2);
  }

  function refineExtremum(k0, k1, mode) {
    const phi = (Math.sqrt(5) - 1) / 2;
    let a = k0;
    let b = k1;
    let c = b - phi * (b - a);
    let d = a + phi * (b - a);
    let fc = measure(c);
    let fd = measure(d);
    for (let step = 0; step < 56; step += 1) {
      if (fc == null || fd == null) return null;
      const cBetter = mode === "max" ? fc > fd : fc < fd;
      if (cBetter) {
        b = d; d = c; fd = fc;
        c = b - phi * (b - a);
        fc = measure(c);
      } else {
        a = c; c = d; fc = fd;
        d = a + phi * (b - a);
        fd = measure(d);
      }
    }
    const k = (a + b) / 2;
    return { k, v: measure(k) };
  }

  let run = [];
  function flush() {
    if (run.length < 2) { run = []; return; }
    for (let i = 1; i < run.length; i += 1) {
      const d0 = run[i - 1].v - goal;
      const d1 = run[i].v - goal;
      if (Math.abs(d1) < 1e-6) roots.push(run[i].k);
      else if (d0 * d1 < 0) refineCross(run[i - 1].k, run[i].k);
    }
    for (let i = 1; i < run.length - 1; i += 1) {
      const left = run[i].v - run[i - 1].v;
      const right = run[i + 1].v - run[i].v;
      if (left === 0 || right === 0 || left * right > 0) continue;
      const mode = left > 0 ? "max" : "min";
      const ext = refineExtremum(run[i - 1].k, run[i + 1].k, mode);
      if (ext && ext.v != null && Math.abs(ext.v - goal) < 2e-4) roots.push(ext.k);
    }
    run = [];
  }
  samples.forEach((sample) => {
    if (sample.v == null) flush();
    else run.push(sample);
  });
  flush();

  function polish(seed) {
    let center = seed;
    let span = 0.08;
    for (let iter = 0; iter < 10; iter += 1) {
      let bestK = center;
      let best = Infinity;
      for (let j = -50; j <= 50; j += 1) {
        const k = center + (j / 50) * span;
        const v = measure(k);
        if (v == null) continue;
        const err = Math.abs(v - goal);
        if (err < best) { best = err; bestK = k; }
      }
      center = bestK;
      span *= 0.25;
      if (best < 1e-10) break;
    }
    return center;
  }
  const unique = [];
  roots.map(polish).sort((a, b) => a - b).forEach((k) => {
    if (!unique.some((u) => Math.abs(u - k) < 8e-4)) unique.push(k);
  });
  const vertical = intersect(curve, { mode: "vertical", x: x0 });
  let verticalOk = false;
  if (vertical && vertical.kind === "secant") {
    const value = metric === "chord" ? vertical.chord : vertical.area;
    verticalOk = Math.abs(value - goal) < 1e-4;
  }
  return { curve, roots: unique, verticalOk };
}

  function samplePoint(curve, t) {
    if (curve.type === "ellipse") {
      const ang = t * Math.PI * 2;
      return curve.axis === "x"
        ? { x: curve.a * Math.cos(ang), y: curve.b * Math.sin(ang) }
        : { x: curve.b * Math.cos(ang), y: curve.a * Math.sin(ang) };
    }
    if (curve.type === "hyperbola") {
      const u = -1.15 + (t % 1) * 2.3;
      const branch = t % 2 >= 1 ? -1 : 1;
      if (curve.axis === "x") return { x: branch * curve.a / Math.cos(u), y: curve.b * Math.tan(u) };
      return { x: curve.b * Math.tan(u), y: branch * curve.a / Math.cos(u) };
    }
    if (curve.type === "parabola") {
      const s = (t - 0.5) * 8 * Math.max(1, curve.p);
      if (curve.axis === "x") {
        const y = s;
        const x = (y * y) / (2 * curve.signed);
        return { x, y };
      }
      const x = s;
      const y = (x * x) / (2 * curve.signed);
      return { x, y };
    }
    const ang = t * Math.PI * 2;
    return { x: curve.cx + curve.r * Math.cos(ang), y: curve.cy + curve.r * Math.sin(ang) };
  }

  function definitionCheck(curve, point) {
    if (curve.type === "ellipse" || curve.type === "hyperbola") {
      const prop = properties(curve);
      const d1 = Math.hypot(point.x - prop.foci[0][0], point.y - prop.foci[0][1]);
      const d2 = Math.hypot(point.x - prop.foci[1][0], point.y - prop.foci[1][1]);
      return {
        d1, d2,
        shown: curve.type === "ellipse" ? d1 + d2 : Math.abs(d1 - d2),
        expect: 2 * curve.a,
        label: curve.type === "ellipse" ? "|PF₁|+|PF₂|" : "||PF₁|−|PF₂||",
      };
    }
    if (curve.type === "parabola") {
      const prop = properties(curve);
      const dFocus = Math.hypot(point.x - prop.focus[0], point.y - prop.focus[1]);
      const dLine = curve.axis === "x"
        ? Math.abs(point.x - prop.directrixValue)
        : Math.abs(point.y - prop.directrixValue);
      return { d1: dFocus, d2: dLine, shown: dFocus, expect: dLine, label: "|PF| 与到准线的距离" };
    }
    const d = Math.hypot(point.x - curve.cx, point.y - curve.cy);
    return { d1: d, d2: curve.r, shown: d, expect: curve.r, label: "到圆心的距离" };
  }

  function parseProblemText(text) {
    const raw = String(text || "");
    const compact = raw.replace(/\s+/g, "").replace(/／/g, "/");
    let type = null;
    if (/抛物线/.test(compact)) type = "parabola";
    else if (/双曲线/.test(compact)) type = "hyperbola";
    else if (/椭圆/.test(compact)) type = "ellipse";
    else if (/圆/.test(compact)) type = "circle";
    const frac = (name) => {
      const re = new RegExp(name + "(?:\\^2|²)\\s*/\\s*\\(?([0-9.]+)\\)?");
      const m = compact.match(re);
      return m ? Number(m[1]) : null;
    };
    const result = { type, line: { mode: "none" } };
    if (type === "parabola") {
      const m = compact.match(/y(?:\^2|²)\s*=\s*(-?\d+(?:\.\d+)?)x/) || compact.match(/x(?:\^2|²)\s*=\s*(-?\d+(?:\.\d+)?)y/);
      if (m) {
        const coef = Number(m[1]);
        const onX = /y(?:\^2|²)/.test(m[0]);
        result.opening = onX ? (coef >= 0 ? "right" : "left") : (coef >= 0 ? "up" : "down");
        result.p = Math.abs(coef) / 2;
      }
    } else if (type === "ellipse" || type === "hyperbola") {
      const x2 = frac("x");
      const y2 = frac("y");
      if (x2 && y2) {
        if (type === "ellipse") {
          if (x2 === y2) throw new Error("x²、y² 下面的数相同，这是圆，不是椭圆。");
          result.axis = x2 > y2 ? "x" : "y";
          result.a2 = Math.max(x2, y2);
          result.b2 = Math.min(x2, y2);
        } else {
          result.axis = "x";
          result.a2 = x2;
          result.b2 = y2;
          if (/y(?:\^2|²)\/.+?-.*?x(?:\^2|²)/.test(compact)) result.axis = "y";
        }
      }
    }
    const slope = compact.match(/y=([+\-]?)(\d+(?:\.\d+)?)?x([+\-]\d+(?:\.\d+)?)?/);
    if (slope) {
      const mag = slope[2] ? Number(slope[2]) : 1;
      const k = slope[1] === "-" ? -mag : mag;
      result.line = { mode: "slope", k, m: slope[3] ? Number(slope[3]) : 0 };
    }
    return result;
  }

  return {
    parseExpr,
    latexNum,
    plainNum,
    curveSpec,
    equationLatex,
    properties,
    intersect,
    explain,
    solveK,
    lineLatex,
    samplePoint,
    definitionCheck,
    parseProblemText,
    polyLatex,
  };
});
