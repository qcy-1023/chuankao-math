/* 平面直角坐标系：函数图象、导数、零点、极值和切线。圆锥曲线不走这里。 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.ChuanAlgebra = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const FUNCS = { sin: 1, cos: 1, tan: 1, ln: 1, log: 1, exp: 1, sqrt: 1, abs: 1 };

  function num(v) { return { op: "num", v: v }; }
  function isZero(n) { return n && n.op === "num" && Math.abs(n.v) < 1e-12; }
  function isOne(n) { return n && n.op === "num" && Math.abs(n.v - 1) < 1e-12; }

  function simp(n) {
    if (!n || n.op === "num" || n.op === "x") return n;
    if (n.op === "call") return { op: "call", name: n.name, a: simp(n.a) };
    if (n.op === "pow") {
      const a = simp(n.a);
      const b = simp(n.b);
      if (b.op === "num" && Math.abs(b.v - 1) < 1e-12) return a;
      if (b.op === "num" && Math.abs(b.v) < 1e-12) return num(1);
      if (a.op === "num" && b.op === "num" && a.v >= 0) return num(Math.pow(a.v, b.v));
      return { op: "pow", a: a, b: b };
    }
    const a = simp(n.a);
    const b = simp(n.b);
    if (n.op === "add") {
      if (isZero(a)) return b;
      if (isZero(b)) return a;
      if (a.op === "num" && b.op === "num") return num(a.v + b.v);
      return { op: "add", a: a, b: b };
    }
    if (n.op === "sub") {
      if (isZero(b)) return a;
      if (isZero(a) && b.op === "num") return num(-b.v);
      if (a.op === "num" && b.op === "num") return num(a.v - b.v);
      return { op: "sub", a: a, b: b };
    }
    if (n.op === "mul") {
      if (isZero(a) || isZero(b)) return num(0);
      if (isOne(a)) return b;
      if (isOne(b)) return a;
      if (a.op === "num" && Math.abs(a.v + 1) < 1e-12) return simp({ op: "sub", a: num(0), b: b });
      if (b.op === "num" && Math.abs(b.v + 1) < 1e-12) return simp({ op: "sub", a: num(0), b: a });
      if (a.op === "num" && b.op === "num") return num(a.v * b.v);
      return { op: "mul", a: a, b: b };
    }
    if (n.op === "div") {
      if (isZero(a)) return num(0);
      if (isOne(b)) return a;
      if (a.op === "num" && b.op === "num" && Math.abs(b.v) > 1e-12 && Number.isInteger(a.v) && Number.isInteger(b.v)) {
        const g = gcd(a.v, b.v);
        let na = a.v / g;
        let nb = b.v / g;
        if (nb < 0) { na = -na; nb = -nb; }
        if (nb === 1) return num(na);
        return { op: "div", a: num(na), b: num(nb) };
      }
      if (a.op === "num" && b.op === "num" && Math.abs(b.v) > 1e-12) return num(a.v / b.v);
      return { op: "div", a: a, b: b };
    }
    return n;
  }

  function add(a, b) { return simp({ op: "add", a: a, b: b }); }
  function sub(a, b) { return simp({ op: "sub", a: a, b: b }); }
  function mul(a, b) { return simp({ op: "mul", a: a, b: b }); }
  function div(a, b) { return simp({ op: "div", a: a, b: b }); }
  function pow(a, b) { return simp({ op: "pow", a: a, b: b }); }
  function call(name, a) { return simp({ op: "call", name: name, a: a }); }

  function deriv(n) {
    if (n.op === "num") return num(0);
    if (n.op === "x") return num(1);
    if (n.op === "add") return add(deriv(n.a), deriv(n.b));
    if (n.op === "sub") return sub(deriv(n.a), deriv(n.b));
    if (n.op === "mul") return add(mul(deriv(n.a), n.b), mul(n.a, deriv(n.b)));
    if (n.op === "div") {
      return div(sub(mul(deriv(n.a), n.b), mul(n.a, deriv(n.b))), pow(n.b, num(2)));
    }
    if (n.op === "pow") {
      if (n.b.op === "num") {
        if (Math.abs(n.b.v) < 1e-12) return num(0);
        if (Math.abs(n.b.v - 1) < 1e-12) return deriv(n.a);
        return mul(mul(num(n.b.v), pow(n.a, num(n.b.v - 1))), deriv(n.a));
      }
      if (n.a.op === "num") {
        if (n.a.v <= 0) throw new Error("指数底数要是正数");
        if (Math.abs(n.a.v - Math.E) < 1e-9) return mul(n, deriv(n.b));
        return mul(mul(n, call("ln", n.a)), deriv(n.b));
      }
      return deriv(call("exp", mul(n.b, call("ln", n.a))));
    }
    if (n.op === "call") {
      const du = deriv(n.a);
      if (n.name === "sin") return mul(call("cos", n.a), du);
      if (n.name === "cos") return mul(sub(num(0), call("sin", n.a)), du);
      if (n.name === "tan") return mul(div(num(1), pow(call("cos", n.a), num(2))), du);
      if (n.name === "ln" || n.name === "log") return div(du, n.a);
      if (n.name === "exp") return mul(n, du);
      if (n.name === "sqrt") return mul(div(num(1), mul(num(2), call("sqrt", n.a))), du);
      if (n.name === "abs") return mul(div(n.a, call("abs", n.a)), du);
    }
    throw new Error("这个式子还不能求导");
  }

  function parse(input) {
    let s = String(input == null ? "" : input).trim();
    if (!s) throw new Error("先写函数");
    if (s.length > 240) throw new Error("式子太长了");
    s = s.replace(/\s+/g, "");
    s = s.replace(/[−–—]/g, "-").replace(/（/g, "(").replace(/）/g, ")");
    s = s.replace(/\\dfrac|\\tfrac|\\frac/g, "FRAC");
    s = s.replace(/FRAC\{([^{}]+)\}\{([^{}]+)\}/g, "($1)/($2)");
    s = s.replace(/\\sqrt\{([^{}]+)\}/g, "sqrt($1)");
    s = s.replace(/√\(([^)]+)\)/g, "sqrt($1)");
    s = s.replace(/√([0-9]+(?:\.[0-9]+)?)/g, "sqrt($1)");
    s = s.replace(/²/g, "^2").replace(/³/g, "^3");
    s = s.replace(/π/g, "pi");
    if (!/^[0-9+\-*/^().,a-z]+$/i.test(s)) throw new Error("式子里有读不懂的符号");
    let i = 0;
    function peek() { return s[i]; }
    function eat(ch) {
      if (s[i] !== ch) throw new Error("括号或运算没有写全");
      i += 1;
    }
    function ident() {
      const start = i;
      while (i < s.length && /[a-z]/i.test(s[i])) i += 1;
      if (start === i) return "";
      return s.slice(start, i).toLowerCase();
    }
    function number() {
      const start = i;
      if (s[i] === ".") i += 1;
      while (i < s.length && /[0-9.]/.test(s[i])) i += 1;
      if (start === i) return null;
      const raw = s.slice(start, i);
      if ((raw.match(/\./g) || []).length > 1) throw new Error("小数点写重了");
      return num(Number(raw));
    }
    function startsFactor() {
      const c = peek();
      if (!c || "+-*/^, )".includes(c)) return false;
      return true;
    }
    function factor() {
      const name = ident();
      if (name) {
        if (name === "x") return { op: "x" };
        if (name === "pi") return num(Math.PI);
        if (name === "e") return num(Math.E);
        if (FUNCS[name]) {
          eat("(");
          const arg = expr();
          eat(")");
          return { op: "call", name: name, a: arg };
        }
        throw new Error("不认识 " + name + "，可以用 x、e、pi、sin、cos、tan、ln、exp、sqrt、abs");
      }
      if (peek() === "(") {
        i += 1;
        const v = expr();
        eat(")");
        return v;
      }
      const n = number();
      if (!n) throw new Error("式子不完整");
      return n;
    }
    function power() {
      if (peek() === "+") { i += 1; return power(); }
      if (peek() === "-") { i += 1; return sub(num(0), power()); }
      const base = factor();
      if (peek() === "^") {
        i += 1;
        return { op: "pow", a: base, b: power() };
      }
      return base;
    }
    function term() {
      let v = power();
      while (true) {
        if (peek() === "*" || peek() === "/") {
          const op = peek();
          i += 1;
          const r = power();
          v = { op: op === "*" ? "mul" : "div", a: v, b: r };
        } else if (startsFactor()) {
          v = { op: "mul", a: v, b: power() };
        } else break;
      }
      return v;
    }
    function expr() {
      let v = term();
      while (peek() === "+" || peek() === "-") {
        const op = peek();
        i += 1;
        const r = term();
        v = { op: op === "+" ? "add" : "sub", a: v, b: r };
      }
      return v;
    }
    const tree = simp(expr());
    if (i !== s.length) throw new Error("式子末尾还有没读完的符号");
    return tree;
  }

  function compile(n) {
    function ev(node) {
      if (node.op === "num") return function () { return node.v; };
      if (node.op === "x") return function (x) { return x; };
      const a = node.a ? ev(node.a) : null;
      const b = node.b ? ev(node.b) : null;
      if (node.op === "add") return function (x) { return a(x) + b(x); };
      if (node.op === "sub") return function (x) { return a(x) - b(x); };
      if (node.op === "mul") return function (x) { return a(x) * b(x); };
      if (node.op === "div") return function (x) {
        const d = b(x);
        if (!Number.isFinite(d) || Math.abs(d) < 1e-12) return NaN;
        return a(x) / d;
      };
      if (node.op === "pow") return function (x) {
        const u = a(x);
        const v = b(x);
        if (!Number.isFinite(u) || !Number.isFinite(v)) return NaN;
        if (u < 0 && Math.abs(v - Math.round(v)) > 1e-9) return NaN;
        return Math.pow(u, v);
      };
      if (node.op === "call") {
        if (node.name === "sin") return function (x) { return Math.sin(a(x)); };
        if (node.name === "cos") return function (x) { return Math.cos(a(x)); };
        if (node.name === "tan") return function (x) {
          const u = a(x);
          const c = Math.cos(u);
          if (Math.abs(c) < 1e-8) return NaN;
          return Math.sin(u) / c;
        };
        if (node.name === "ln" || node.name === "log") return function (x) {
          const u = a(x);
          return u > 1e-12 ? Math.log(u) : NaN;
        };
        if (node.name === "exp") return function (x) { return Math.exp(a(x)); };
        if (node.name === "sqrt") return function (x) {
          const u = a(x);
          return u >= 0 ? Math.sqrt(u) : NaN;
        };
        if (node.name === "abs") return function (x) { return Math.abs(a(x)); };
      }
      return function () { return NaN; };
    }
    const f = ev(n);
    return function (x) {
      const y = f(x);
      return Number.isFinite(y) ? y : NaN;
    };
  }

  function atomLatex(n) {
    return n.op === "num" || n.op === "x" || n.op === "call";
  }

  function toLatex(n) {
    if (!n) return "";
    if (n.op === "num") {
      if (Math.abs(n.v - Math.E) < 1e-9) return "e";
      if (Math.abs(n.v - Math.PI) < 1e-9) return "\\pi";
      return fmtLatex(n.v);
    }
    if (n.op === "x") return "x";
    if (n.op === "add") return toLatex(n.a) + "+" + toLatex(n.b);
    if (n.op === "sub") {
      if (isZero(n.a)) {
        const inner = toLatex(n.b);
        if (n.b.op === "add" || n.b.op === "sub") return "-(" + inner + ")";
        return "-" + inner;
      }
      const right = (n.b.op === "add" || n.b.op === "sub") ? "(" + toLatex(n.b) + ")" : toLatex(n.b);
      return toLatex(n.a) + "-" + right;
    }
    if (n.op === "mul") {
      const left = (n.a.op === "add" || n.a.op === "sub") ? "(" + toLatex(n.a) + ")" : toLatex(n.a);
      const right = (n.b.op === "add" || n.b.op === "sub") ? "(" + toLatex(n.b) + ")" : toLatex(n.b);
      if (n.a.op === "num" && atomLatex(n.b)) return left + right;
      return left + "\\cdot " + right;
    }
    if (n.op === "div") {
      if (n.a.op === "num" && n.a.v < 0) return "-\\dfrac{" + toLatex(num(-n.a.v)) + "}{" + toLatex(n.b) + "}";
      return "\\dfrac{" + toLatex(n.a) + "}{" + toLatex(n.b) + "}";
    }
    if (n.op === "pow") {
      const base = (n.a.op === "num" || n.a.op === "x") ? toLatex(n.a) : "(" + toLatex(n.a) + ")";
      const exp = n.b.op === "num" || n.b.op === "x" ? toLatex(n.b) : toLatex(n.b);
      if (n.a.op === "num" && Math.abs(n.a.v - Math.E) < 1e-9) return "e^{" + exp + "}";
      return base + "^{" + exp + "}";
    }
    if (n.op === "call") {
      const arg = toLatex(n.a);
      if (n.name === "ln" || n.name === "log") return "\\ln(" + arg + ")";
      if (n.name === "sqrt") return "\\sqrt{" + arg + "}";
      if (n.name === "abs") return "|" + arg + "|";
      if (n.name === "exp") return "e^{" + arg + "}";
      return "\\" + n.name + "(" + arg + ")";
    }
    return "";
  }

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

  function piForm(v, latex) {
    const k = v / Math.PI;
    for (let d = 1; d <= 6; d += 1) {
      const n = Math.round(k * d);
      if (n === 0 || Math.abs(n) > 12) continue;
      if (Math.abs(k - n / d) > 1e-6) continue;
      const g = gcd(n, d);
      const nn = n / g;
      const dd = d / g;
      const sign = nn < 0 ? "-" : "";
      const an = Math.abs(nn);
      const pi = latex ? "\\pi" : "π";
      const body = an === 1 ? pi : an + pi;
      if (dd === 1) return sign + body;
      return latex ? sign + "\\dfrac{" + body + "}{" + dd + "}" : sign + body + "/" + dd;
    }
    return "";
  }

  function fmt(v) {
    if (!Number.isFinite(v)) return "无";
    if (Math.abs(v) < 1e-10) return "0";
    const pi = piForm(v, false);
    if (pi) return pi;
    const sign = v < 0 ? "-" : "";
    const a = Math.abs(v);
    if (Math.abs(a - Math.round(a)) < 1e-8) return sign + String(Math.round(a));
    for (let d = 2; d <= 36; d += 1) {
      const n = Math.round(a * d);
      if (Math.abs(a - n / d) < 1e-8 && n !== 0) return sign + n + "/" + d;
    }
    const t = Math.round(a * 10000) / 10000;
    return sign + String(t);
  }

  function fmtLatex(v) {
    const pi = piForm(v, true);
    if (pi) return pi;
    const text = fmt(v);
    if (text.indexOf("/") > 0 && text.indexOf("-") === 0) return "-\\dfrac{" + text.slice(1).replace("/", "}{") + "}";
    if (text.indexOf("/") > 0) return "\\dfrac{" + text.replace("/", "}{") + "}";
    return text;
  }

  function dedupe(list, span) {
    const out = [];
    list.sort(function (p, q) { return p.x - q.x; });
    list.forEach(function (item) {
      if (!out.some(function (have) { return Math.abs(have.x - item.x) < span; })) out.push(item);
    });
    return out;
  }

  function bisect(fn, lo, hi) {
    let a = lo;
    let b = hi;
    let fa = fn(a);
    for (let k = 0; k < 60; k += 1) {
      const m = (a + b) / 2;
      const fm = fn(m);
      if (!Number.isFinite(fm) || !Number.isFinite(fa)) return m;
      if (fa * fm <= 0) { b = m; } else { a = m; fa = fm; }
    }
    return (a + b) / 2;
  }

  function study(input, opts) {
    const options = opts || {};
    const xmin = Number.isFinite(options.xmin) ? options.xmin : -5;
    const xmax = Number.isFinite(options.xmax) ? options.xmax : 5;
    if (!(xmax > xmin)) throw new Error("右端点要大于左端点");
    const tree = parse(input);
    const dtree = deriv(tree);
    const fn = compile(tree);
    const dfn = compile(dtree);
    const span = (xmax - xmin) / 500;
    const zeros = [];
    const stepsN = 480;
    let prevX = xmin;
    let prevY = fn(xmin);
    for (let i = 1; i <= stepsN; i += 1) {
      const x = xmin + (xmax - xmin) * i / stepsN;
      const y = fn(x);
      if (Number.isFinite(prevY) && Number.isFinite(y) && prevY * y < 0) {
        const root = bisect(fn, prevX, x);
        if (Number.isFinite(fn(root)) && Math.abs(fn(root)) < 1e-5) {
          zeros.push({ x: root, y: 0, touch: Math.abs(dfn(root)) < 1e-3 });
        }
      }
      if (Number.isFinite(y) && Math.abs(y) < 1e-7) zeros.push({ x: x, y: 0, touch: Math.abs(dfn(x)) < 1e-3 });
      prevX = x;
      prevY = y;
    }
    const extrema = [];
    function pushExtremum(root) {
      if (!Number.isFinite(root) || Math.abs(dfn(root)) > 1e-3 || !Number.isFinite(fn(root))) return;
      const left = dfn(root - span * 4);
      const right = dfn(root + span * 4);
      let kind = "驻点";
      if (Number.isFinite(left) && Number.isFinite(right)) {
        if (left < 0 && right > 0) kind = "极小值";
        if (left > 0 && right < 0) kind = "极大值";
      }
      const y = fn(root);
      extrema.push({ x: root, y: y, kind: kind });
      if (Math.abs(y) < 1e-5) zeros.push({ x: root, y: 0, touch: true });
    }
    let px = xmin;
    let pd = dfn(xmin);
    for (let i = 1; i <= stepsN; i += 1) {
      const x = xmin + (xmax - xmin) * i / stepsN;
      const d = dfn(x);
      if (Number.isFinite(pd) && Number.isFinite(d)) {
        if (pd * d < 0) pushExtremum(bisect(dfn, px, x));
        else if (Math.abs(d) < 1e-8) pushExtremum(x);
      }
      px = x;
      pd = d;
    }
    const cleanZeros = dedupe(zeros, span).map(function (z) {
      return { x: z.x, y: 0, touch: !!z.touch };
    });
    const cleanExt = dedupe(extrema, (xmax - xmin) / 160);
    let tangent = null;
    if (options.tangent != null && options.tangent !== "") {
      const x0 = Number(options.tangent);
      if (!Number.isFinite(x0)) throw new Error("切点的 x 不是数字");
      const y0 = fn(x0);
      const slope = dfn(x0);
      if (!Number.isFinite(y0) || !Number.isFinite(slope)) throw new Error("这个切点处函数或导数没有意义");
      tangent = { x: x0, y: y0, slope: slope, latex: tangentLatex(x0, y0, slope) };
    }
    return {
      fn: fn,
      dfn: dfn,
      latex: toLatex(tree),
      derivLatex: toLatex(dtree),
      zeros: cleanZeros,
      extrema: cleanExt,
      tangent: tangent,
      xmin: xmin,
      xmax: xmax,
    };
  }

  function slopeCoef(slope) {
    if (Math.abs(slope - 1) < 1e-9) return "";
    if (Math.abs(slope + 1) < 1e-9) return "-";
    return fmtLatex(slope);
  }

  function tangentLatex(x0, y0, slope) {
    if (Math.abs(slope) < 1e-9) return "y=" + fmtLatex(y0);
    const coef = slopeCoef(slope);
    const mx = Math.abs(x0) < 1e-9;
    const my = Math.abs(y0) < 1e-9;
    if (mx && my) return "y=" + coef + "x";
    if (mx) {
      const sign = y0 > 0 ? "+" : "";
      return "y=" + coef + "x" + sign + fmtLatex(y0);
    }
    const left = "y-" + (y0 < 0 ? "(" + fmtLatex(y0) + ")" : fmtLatex(y0));
    const right = (x0 < 0 ? "(" + fmtLatex(x0) + ")" : fmtLatex(x0));
    return left + "=" + coef + "(x-" + right + ")";
  }

  function stepsOf(result, shade) {
    const steps = [
      {
        title: "先写出函数，再在坐标系里看它",
        paras: [
          { t: "text", v: "横轴是 x，纵轴是 y。下面的导数按人教 A 版的法则计算：和差、乘法、除法、复合。展开后的样子可能和先因式分解再求导不同，令导数为 0 得到的点是一样的。" },
          { t: "math", v: "f(x)=" + result.latex },
          { t: "math", v: "f'(x)=" + result.derivLatex },
        ],
      },
    ];
    const zeroText = result.zeros.length
      ? result.zeros.map(function (z) {
        return "x=" + fmt(z.x) + (z.touch ? "（与 x 轴相切或导数也接近 0）" : "");
      }).join("，")
      : "在当前窗口里没有找到零点。窗口可以改大，间断点两侧变号不算零点。";
    steps.push({
      title: "零点：函数值为 0 的横坐标",
      paras: [
        { t: "text", v: zeroText },
        { t: "text", v: "图上的蓝点是零点。穿过横轴的是变号零点；停在横轴上的，导数也接近 0。" },
      ],
    });
    const extText = result.extrema.length
      ? result.extrema.map(function (p) {
        return p.kind + "点 (" + fmt(p.x) + ", " + fmt(p.y) + ")";
      }).join("；")
      : "在当前窗口里没有找到导数变号的极值。";
    steps.push({
      title: "极值：导数由正变负或由负变正",
      paras: [
        { t: "text", v: "令 f'(x)=0，再看左右两侧导数的符号。左正右负是极大，左负右正是极小。红点标在图上。" },
        { t: "text", v: extText },
      ],
    });
    if (result.tangent) {
      const t = result.tangent;
      steps.push({
        title: "切线：用切点的函数值和导数值",
        paras: [
          { t: "text", v: "切点 (" + fmt(t.x) + ", " + fmt(t.y) + ")，斜率 f'(" + fmt(t.x) + ")=" + fmt(t.slope) + "。点斜式是 y−y₀=f'(x₀)(x−x₀)。" },
          { t: "math", v: result.tangent.latex },
        ],
      });
    }
    if (shade) {
      const word = { gt: "f(x)>0", lt: "f(x)<0", ge: "f(x)\\ge 0", le: "f(x)\\le 0" }[shade];
      steps.push({
        title: "不等式看成函数在横轴的哪一侧",
        paras: [
          { t: "text", v: "浅色区域是 " + (shade === "gt" ? "函数值为正" : shade === "lt" ? "函数值为负" : shade === "ge" ? "函数值非负" : "函数值非正") + " 的地方。分母为 0 的点要单独挖掉，不能写进解集。" },
          { t: "math", v: word },
        ],
      });
    }
    return steps;
  }

  function resize(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min((typeof window !== "undefined" && window.devicePixelRatio) || 1, 2);
    const w = Math.max(10, rect.width);
    const h = Math.max(10, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }

  function niceStep(span) {
    const raw = span / 8;
    if (!(raw > 0)) return 1;
    const pow = 10 ** Math.floor(Math.log10(raw));
    const n = raw / pow;
    const f = n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10;
    return f * pow;
  }

  function draw(canvas, model, extra) {
    const view = extra || {};
    const { ctx, w, h } = resize(canvas);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#fbf7f0";
    ctx.fillRect(0, 0, w, h);
    if (!model) {
      ctx.fillStyle = "#8a8175";
      ctx.font = "15px Microsoft YaHei, sans-serif";
      ctx.fillText("写好 f(x) 后，这里画出图象。", 24, 36);
      return null;
    }
    const xmin = model.xmin;
    const xmax = model.xmax;
    const n = 640;
    const xs = [];
    const ys = [];
    const gs = [];
    for (let i = 0; i <= n; i += 1) {
      const x = xmin + (xmax - xmin) * i / n;
      xs.push(x);
      ys.push(model.fn(x));
      gs.push(view.gfn ? view.gfn(x) : NaN);
    }
    const pool = ys.concat(gs).filter(function (y) { return Number.isFinite(y) && Math.abs(y) < 80; });
    pool.sort(function (a, b) { return a - b; });
    let yAbs = 4;
    if (pool.length) {
      const lo = pool[Math.floor(pool.length * 0.05)];
      const hi = pool[Math.floor(pool.length * 0.95)];
      yAbs = Math.max(2, Math.abs(lo), Math.abs(hi), 1);
      yAbs = Math.min(yAbs * 1.25, 40);
    }
    if (Number.isFinite(view.yAbs) && view.yAbs > 0) yAbs = view.yAbs;
    const pad = 42;
    const sx = (w - pad * 2) / (xmax - xmin);
    const sy = (h - pad * 2) / (2 * yAbs);
    function X(x) { return pad + (x - xmin) * sx; }
    function Y(y) { return h / 2 - y * sy; }
    ctx.strokeStyle = "#e6dccb";
    ctx.lineWidth = 1;
    ctx.fillStyle = "#8a8175";
    ctx.font = "12px Microsoft YaHei, sans-serif";
    const xStep = niceStep(xmax - xmin);
    const yStep = niceStep(2 * yAbs);
    ctx.beginPath();
    for (let x = Math.ceil(xmin / xStep) * xStep; x <= xmax + 1e-9; x += xStep) {
      ctx.moveTo(X(x), pad);
      ctx.lineTo(X(x), h - pad);
    }
    for (let y = Math.ceil(-yAbs / yStep) * yStep; y <= yAbs + 1e-9; y += yStep) {
      ctx.moveTo(pad, Y(y));
      ctx.lineTo(w - pad, Y(y));
    }
    ctx.stroke();
    ctx.strokeStyle = "#1c1915";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(pad, Y(0));
    ctx.lineTo(w - pad, Y(0));
    ctx.moveTo(X(0), pad);
    ctx.lineTo(X(0), h - pad);
    ctx.stroke();
    ctx.fillText("x", w - pad + 6, Y(0) + 4);
    ctx.fillText("y", X(0) + 6, pad - 8);
    for (let x = Math.ceil(xmin / xStep) * xStep; x <= xmax + 1e-9; x += xStep) {
      if (Math.abs(x) < xStep / 4) continue;
      ctx.fillText(fmt(x), X(x) - 8, Y(0) + 16);
    }
    for (let y = Math.ceil(-yAbs / yStep) * yStep; y <= yAbs + 1e-9; y += yStep) {
      if (Math.abs(y) < yStep / 4) continue;
      ctx.fillText(fmt(y), X(0) + 6, Y(y) + 4);
    }

    function stroke(values, color, width) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width || 2.2;
      ctx.beginPath();
      let pen = false;
      for (let i = 0; i < values.length; i += 1) {
        const y = values[i];
        const jump = i > 0 && Number.isFinite(values[i - 1]) && Number.isFinite(y) && Math.abs(y - values[i - 1]) > yAbs * 1.6;
        if (!Number.isFinite(y) || Math.abs(y) > yAbs * 1.35 || jump) {
          pen = false;
          continue;
        }
        if (!pen) ctx.moveTo(X(xs[i]), Y(y));
        else ctx.lineTo(X(xs[i]), Y(y));
        pen = true;
      }
      ctx.stroke();
    }

    const guides = view.guideX == null ? [] : [].concat(view.guideX);
    if (guides.length) {
      ctx.save();
      ctx.strokeStyle = "#8a6a32";
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.4;
      ctx.font = "13px Microsoft YaHei, sans-serif";
      ctx.fillStyle = "#8a6a32";
      guides.forEach(function (gx) {
        if (!Number.isFinite(gx) || gx < xmin - 1e-6 || gx > xmax + 1e-6) return;
        ctx.beginPath();
        ctx.moveTo(X(gx), pad);
        ctx.lineTo(X(gx), h - pad);
        ctx.stroke();
        ctx.fillText("x=" + fmt(gx), X(gx) + 6, pad + 16);
      });
      ctx.restore();
    }

    if (view.shade) {
      ctx.fillStyle = "rgba(156, 43, 43, 0.14)";
      for (let i = 0; i < ys.length; i += 1) {
        const y = ys[i];
        if (!Number.isFinite(y) || Math.abs(y) > yAbs * 1.35) continue;
        const ok = view.shade === "gt" ? y > 0
          : view.shade === "lt" ? y < 0
            : view.shade === "ge" ? y >= 0
              : y <= 0;
        if (!ok) continue;
        const x0 = X(xs[i]);
        const width = Math.max(1.5, sx * (xmax - xmin) / n);
        ctx.fillRect(x0, Math.min(Y(0), Y(y)), width, Math.abs(Y(y) - Y(0)));
      }
    }

    if (view.ghostFn) {
      const ghostYs = xs.map(function (x) {
        try { return view.ghostFn(x); }
        catch (err) { return NaN; }
      });
      ctx.save();
      ctx.setLineDash([7, 5]);
      ctx.globalAlpha = 0.8;
      stroke(ghostYs, "#c4b49a", 1.7);
      ctx.restore();
    }
    stroke(ys, "#1e3a5f", view.highlight && view.highlight.curve ? 3.1 : 2.2);
    if (view.gfn) stroke(gs, "#1f6b4a");
    if (model.tangent && view.showTangent !== false) {
      const t = model.tangent;
      ctx.save();
      ctx.strokeStyle = "#9c2b2b";
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      let moved = false;
      [xmin, xmax].forEach(function (x) {
        const y = t.y + t.slope * (x - t.x);
        if (!Number.isFinite(y)) return;
        const yy = Math.max(-yAbs, Math.min(yAbs, y));
        if (!moved) { ctx.moveTo(X(x), Y(yy)); moved = true; }
        else ctx.lineTo(X(x), Y(yy));
      });
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = "#9c2b2b";
      ctx.beginPath();
      ctx.arc(X(t.x), Y(t.y), 4, 0, Math.PI * 2);
      ctx.fill();
    }
    function marked(kind, x, list) {
      const pick = view.highlight && view.highlight[kind];
      if (pick == null || pick === false) return false;
      if (pick === "last") return list.length && Math.abs(list[list.length - 1].x - x) < 1e-6;
      if (pick === "first") return list.length && Math.abs(list[0].x - x) < 1e-6;
      const n = Number(pick);
      return Number.isFinite(n) && Math.abs(n - x) < 0.08;
    }
    function drawMark(x, y, color, isHot, label, dim) {
      ctx.save();
      ctx.globalAlpha = dim ? 0.35 : 1;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(X(x), Y(y), isHot ? 5.5 : 4.5, 0, Math.PI * 2);
      ctx.fill();
      if (isHot) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(X(x), Y(y), 10, 0, Math.PI * 2);
        ctx.stroke();
        if (label) {
          ctx.font = "13px Microsoft YaHei, sans-serif";
          ctx.fillStyle = "#1c1915";
          ctx.fillText(label, X(x) + 12, Y(y) - 8);
        }
      }
      ctx.restore();
    }
    if (view.showZeros !== false) {
      const gap = Math.max(0.02, (xmax - xmin) / 120);
      const zeros = [];
      model.zeros.forEach(function (z) {
        if (z.x < xmin || z.x > xmax) return;
        if (!zeros.some(function (have) { return Math.abs(have.x - z.x) < gap; })) zeros.push(z);
      });
      const picking = view.highlight && view.highlight.zero != null && view.highlight.zero !== false;
      zeros.forEach(function (z) {
        const isHot = marked("zero", z.x, zeros);
        drawMark(z.x, 0, "#1e3a5f", isHot, isHot ? "零点" : "", picking && !isHot);
      });
    }
    if (view.showExtrema !== false) {
      let extrema = model.extrema.filter(function (p) {
        return p.x >= xmin && p.x <= xmax && Math.abs(p.y) <= yAbs * 1.05;
      });
      if (view.extremumKind) {
        extrema = extrema.filter(function (p) { return p.kind.indexOf(view.extremumKind) >= 0; });
      }
      const picking = view.highlight && view.highlight.extremum != null && view.highlight.extremum !== false;
      extrema.forEach(function (p) {
        const isHot = marked("extremum", p.x, extrema);
        drawMark(p.x, p.y, "#9c2b2b", isHot, isHot ? p.kind : "", picking && !isHot);
      });
    }
    if (view.band && view.band.from != null && view.band.to != null) {
      const from = Math.max(xmin, Number(view.band.from));
      const to = Math.min(xmax, Number(view.band.to));
      if (to > from) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(X(from), pad, X(to) - X(from), h - pad * 2);
        ctx.clip();
        stroke(ys, view.band.color || "#9c2b2b", 4);
        ctx.restore();
        if (view.band.label) {
          ctx.font = "13px Microsoft YaHei, sans-serif";
          ctx.fillStyle = view.band.color || "#9c2b2b";
          const lx = (X(from) + X(to)) / 2;
          ctx.textAlign = "center";
          ctx.fillText(view.band.label, lx, h - pad + 30 > h - 6 ? h - 8 : h - pad + 30);
          ctx.textAlign = "left";
        }
      }
    }
    (view.marks || []).forEach(function (mark) {
      const mx = Number(mark.x);
      if (!Number.isFinite(mx) || mx < xmin || mx > xmax) return;
      let my = mark.y != null ? Number(mark.y) : model.fn(mx);
      if (!Number.isFinite(my) || Math.abs(my) > yAbs * 1.05) return;
      const color = mark.color || "#9c2b2b";
      ctx.save();
      ctx.beginPath();
      ctx.arc(X(mx), Y(my), 5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = "#fbf7f0";
      ctx.stroke();
      if (mark.label) {
        ctx.font = "13px Microsoft YaHei, sans-serif";
        const text = String(mark.label);
        const dx = mark.dx != null ? Number(mark.dx) : 10;
        const dy = mark.dy != null ? Number(mark.dy) : -10;
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(251,247,240,0.92)";
        ctx.strokeText(text, X(mx) + dx, Y(my) + dy);
        ctx.fillStyle = "#1c1915";
        ctx.fillText(text, X(mx) + dx, Y(my) + dy);
      }
      ctx.restore();
    });
    ctx.fillStyle = "#6d645b";
    ctx.font = "13px Microsoft YaHei, sans-serif";
    const same = Math.abs((xmax - xmin) / (2 * yAbs) - 1) < 0.08;
    ctx.fillText(same ? "横纵单位长度接近" : "纵轴按函数高度单独取了刻度", pad, 22);
    return { yAbs: yAbs };
  }

  const bases = [
    { value: "2", label: "2" },
    { value: "e", label: "e" },
    { value: "3", label: "3" },
    { value: "10", label: "10" },
    { value: "1/2", label: "1/2" },
  ];
  const phases = [
    { value: "0", label: "0" },
    { value: "pi/6", label: "π/6" },
    { value: "pi/4", label: "π/4" },
    { value: "pi/3", label: "π/3" },
    { value: "pi/2", label: "π/2" },
    { value: "2*pi/3", label: "2π/3" },
    { value: "pi", label: "π" },
    { value: "-pi/6", label: "−π/6" },
    { value: "-pi/4", label: "−π/4" },
    { value: "-pi/3", label: "−π/3" },
    { value: "-pi/2", label: "−π/2" },
  ];
  const families = [
    { id: "linear", group: "多项式", label: "一次函数", formula: "y = kx + b", fields: [
      { key: "k", label: "k", value: "1" }, { key: "b", label: "b", value: "0" },
    ] },
    { id: "quad", group: "多项式", label: "二次函数", formula: "y = ax² + bx + c", fields: [
      { key: "a", label: "a", value: "1" }, { key: "b", label: "b", value: "-2" }, { key: "c", label: "c", value: "-3" },
    ] },
    { id: "cubic", group: "多项式", label: "三次函数", formula: "y = ax³ + bx² + cx + d", fields: [
      { key: "a", label: "a", value: "1" }, { key: "b", label: "b", value: "0" }, { key: "c", label: "c", value: "0" }, { key: "d", label: "d", value: "0" },
    ] },
    { id: "inverse", group: "分式", label: "反比例", formula: "y = k / x", fields: [
      { key: "k", label: "k", value: "1" },
    ] },
    { id: "rational", group: "分式", label: "一次分式", formula: "y = (ax + b) / (cx + d)", fields: [
      { key: "a", label: "a", value: "1" }, { key: "b", label: "b", value: "1" }, { key: "c", label: "c", value: "1" }, { key: "d", label: "d", value: "-1" },
    ] },
    { id: "exp", group: "指数对数", label: "指数函数", formula: "y = A·bˣ + C", fields: [
      { key: "A", label: "A", value: "1" },
      { key: "base", label: "底数 b", value: "2", options: bases },
      { key: "C", label: "C", value: "0" },
    ] },
    { id: "hook", group: "指数对数", label: "对勾型", formula: "y = A·bˣ + B·b⁻ˣ", fields: [
      { key: "A", label: "A", value: "1" }, { key: "B", label: "B", value: "1" },
      { key: "base", label: "底数 b", value: "2", options: bases },
    ] },
    { id: "expLine", group: "指数对数", label: "一次乘指数", formula: "y = (ax + b) e^(cx) + dx + m", fields: [
      { key: "a", label: "a", value: "1" }, { key: "b", label: "b", value: "0" }, { key: "c", label: "c", value: "1" },
      { key: "d", label: "d", value: "0" }, { key: "m", label: "m", value: "0" },
    ] },
    { id: "expQuad", group: "指数对数", label: "二次乘指数", formula: "y = (ax² + bx + c) e^(dx) + m", fields: [
      { key: "a", label: "a", value: "1" }, { key: "b", label: "b", value: "0" }, { key: "c", label: "c", value: "0" },
      { key: "d", label: "d", value: "1" }, { key: "m", label: "m", value: "0" },
    ] },
    { id: "logPoly", group: "指数对数", label: "对数加多项式", formula: "y = A ln(Bx + C) + Dx³ + Ex² + Fx + G", fields: [
      { key: "A", label: "A", value: "1" }, { key: "B", label: "B", value: "1" }, { key: "C", label: "C", value: "1" },
      { key: "D", label: "D", value: "0" }, { key: "E", label: "E", value: "0" }, { key: "F", label: "F", value: "0" }, { key: "G", label: "G", value: "0" },
    ] },
    { id: "trig", group: "三角", label: "正弦或余弦", formula: "y = A sin 或 cos (ωx + φ) + k", fields: [
      { key: "fn", label: "函数", value: "sin", options: [{ value: "sin", label: "sin" }, { value: "cos", label: "cos" }] },
      { key: "A", label: "A", value: "1" }, { key: "w", label: "ω", value: "1" },
      { key: "phi", label: "φ", value: "0", options: phases },
      { key: "k", label: "k", value: "0" },
    ] },
  ];

  function hasX(node) {
    if (!node) return false;
    if (node.op === "x") return true;
    return hasX(node.a) || hasX(node.b);
  }

  function normalizeCoeff(raw) {
    let s = String(raw == null ? "" : raw).trim();
    if (!s) return "";
    s = s.replace(/\s+/g, "").replace(/[−–—]/g, "-").replace(/π/g, "pi");
    s = s.replace(/√\(([^)]+)\)/g, "sqrt($1)");
    s = s.replace(/√([0-9.]+)/g, "sqrt($1)");
    return s;
  }

  function coeffValue(raw, name) {
    const s = normalizeCoeff(raw);
    if (!s) return 0;
    let tree;
    try { tree = parse(s); }
    catch (err) { throw new Error((name || "系数") + "没看懂，可以写 1/2、−3、√3"); }
    if (hasX(tree)) throw new Error((name || "系数") + "里不要写 x");
    const y = compile(tree)(0);
    if (!Number.isFinite(y)) throw new Error((name || "系数") + "不是一个数");
    return y;
  }

  function prettyMag(raw) {
    let s = normalizeCoeff(raw);
    if (s.startsWith("+")) s = s.slice(1);
    if (s.startsWith("-")) s = s.slice(1);
    return s;
  }

  function signedTerm(raw, body, name) {
    const n = coeffValue(raw, name);
    if (Math.abs(n) < 1e-10) return "";
    const mag = prettyMag(raw);
    let core;
    if (body) core = Math.abs(Math.abs(n) - 1) < 1e-9 ? body : mag + "*" + body;
    else core = mag;
    return (n < 0 ? "-" : "+") + core;
  }

  function joinTerms(parts) {
    const body = parts.filter(Boolean).join("");
    if (!body) return "0";
    return body.charAt(0) === "+" ? body.slice(1) : body;
  }

  function baseToken(raw) {
    const s = normalizeCoeff(raw);
    if (s === "e" || s === "2" || s === "3" || s === "10") return s;
    if (s === "1/2") return "(1/2)";
    throw new Error("底数从列表里选");
  }

  function buildExpr(kind, coeffs) {
    const c = coeffs || {};
    if (kind === "linear") return joinTerms([signedTerm(c.k, "x", "k"), signedTerm(c.b, "", "b")]);
    if (kind === "quad") return joinTerms([signedTerm(c.a, "x^2", "a"), signedTerm(c.b, "x", "b"), signedTerm(c.c, "", "c")]);
    if (kind === "cubic") {
      return joinTerms([
        signedTerm(c.a, "x^3", "a"), signedTerm(c.b, "x^2", "b"), signedTerm(c.c, "x", "c"), signedTerm(c.d, "", "d"),
      ]);
    }
    if (kind === "inverse") {
      const term = signedTerm(c.k, "", "k");
      if (!term || term === "+0") throw new Error("k 不能是 0");
      return joinTerms([term]) + "/x";
    }
    if (kind === "rational") {
      const numPart = joinTerms([signedTerm(c.a, "x", "a"), signedTerm(c.b, "", "b")]);
      const den = joinTerms([signedTerm(c.c, "x", "c"), signedTerm(c.d, "", "d")]);
      if (den === "0") throw new Error("分母的系数不能全是 0");
      return "(" + numPart + ")/(" + den + ")";
    }
    if (kind === "exp") {
      return joinTerms([signedTerm(c.A, baseToken(c.base) + "^x", "A"), signedTerm(c.C, "", "C")]);
    }
    if (kind === "hook") {
      const b = baseToken(c.base);
      return joinTerms([signedTerm(c.A, b + "^x", "A"), signedTerm(c.B, b + "^(-x)", "B")]);
    }
    if (kind === "expLine") {
      const poly = joinTerms([signedTerm(c.a, "x", "a"), signedTerm(c.b, "", "b")]);
      const exponent = joinTerms([signedTerm(c.c, "x", "c")]);
      return joinTerms([
        (poly === "0" ? "" : "+(" + poly + ")*exp(" + exponent + ")"),
        signedTerm(c.d, "x", "d"),
        signedTerm(c.m, "", "m"),
      ]);
    }
    if (kind === "expQuad") {
      const poly = joinTerms([signedTerm(c.a, "x^2", "a"), signedTerm(c.b, "x", "b"), signedTerm(c.c, "", "c")]);
      const exponent = joinTerms([signedTerm(c.d, "x", "d")]);
      return joinTerms([
        (poly === "0" ? "" : "+(" + poly + ")*exp(" + exponent + ")"),
        signedTerm(c.m, "", "m"),
      ]);
    }
    if (kind === "logPoly") {
      const arg = joinTerms([signedTerm(c.B, "x", "B"), signedTerm(c.C, "", "C")]);
      if (arg === "0") throw new Error("对数的真数不能写成 0");
      return joinTerms([
        signedTerm(c.A, "ln(" + arg + ")", "A"),
        signedTerm(c.D, "x^3", "D"), signedTerm(c.E, "x^2", "E"), signedTerm(c.F, "x", "F"), signedTerm(c.G, "", "G"),
      ]);
    }
    if (kind === "trig") {
      const fn = c.fn === "cos" ? "cos" : "sin";
      const w = coeffValue(c.w, "ω");
      let inside = Math.abs(w - 1) < 1e-9 ? "x" : Math.abs(w + 1) < 1e-9 ? "-x" : prettyMag(c.w) + "*x";
      const phi = normalizeCoeff(c.phi || "0");
      if (phi && phi !== "0") inside += "+(" + phi + ")";
      return joinTerms([signedTerm(c.A, fn + "(" + inside + ")", "A"), signedTerm(c.k, "", "k")]);
    }
    if (kind === "const") return joinTerms([signedTerm(c.k, "", "k")]);
    throw new Error("还没有这种函数");
  }

  const presets = [
    { id: "quad", label: "二次函数", kind: "quad", coeffs: { a: "1", b: "-2", c: "-3" }, xmin: "-2", xmax: "4", tangent: "1", shade: "" },
    { id: "fill2025", label: "2025 填空函数", kind: "cubic", coeffs: { a: "1", b: "-5", c: "8", d: "-4" }, xmin: "-0.5", xmax: "3.5", tangent: "2", shade: "" },
    { id: "deriv2026", label: "2026 切线", kind: "expLine", coeffs: { a: "1", b: "0", c: "1", d: "-3", m: "1" }, xmin: "-1", xmax: "2", tangent: "0", shade: "" },
    { id: "hook", label: "对勾型", kind: "hook", coeffs: { A: "1", B: "4", base: "2" }, xmin: "-1", xmax: "3", tangent: "1", shade: "" },
    { id: "ineq2025", label: "分式不等式", kind: "rational", coeffs: { a: "1", b: "2", c: "1", d: "-1" }, xmin: "-4", xmax: "4", tangent: "", shade: "le" },
    { id: "sin", label: "正弦", kind: "trig", coeffs: { fn: "sin", A: "1", w: "1", phi: "0", k: "0" }, xmin: "-6.5", xmax: "6.5", tangent: "0", shade: "" },
    { id: "odd2025", label: "2025 奇函数右半段", kind: "expQuad", coeffs: { a: "1", b: "0", c: "-3", d: "1", m: "2" }, xmin: "-0.5", xmax: "3", tangent: "1", shade: "" },
    { id: "cos2025", label: "2025 三角和", kind: "trig", coeffs: { fn: "cos", A: "√3", w: "2", phi: "pi/6", k: "0" }, xmin: "-4", xmax: "4", tangent: "", shade: "" },
    { id: "ln2025", label: "2025 导数一例", kind: "logPoly", coeffs: { A: "1", B: "1", C: "1", D: "-1/6", E: "1/2", F: "-1", G: "0" }, xmin: "-0.6", xmax: "6", tangent: "", shade: "" },
  ];

  return {
    parse: parse,
    deriv: deriv,
    compile: compile,
    toLatex: toLatex,
    study: study,
    stepsOf: stepsOf,
    draw: draw,
    fmt: fmt,
    families: families,
    buildExpr: buildExpr,
    presets: presets,
  };
});
