(function () {
  const M = () => window.ChuanMath;
  const PRESETS = {
    ellipse2025: {
      values: { type: "ellipse", axis: "x", a2: "4", b2: "2", lineMode: "area", x0: "0", y0: "-2", target: "√2" },
      note: "",
    },
    parabola: {
      values: { type: "parabola", opening: "right", p: "2", lineMode: "slope", k: "1", m: "-1" },
      note: "选择性必修第一册 3.3。题目若写成 y²=4x，就是 2p=4，所以 p=2。直线过焦点 (1, 0)，斜率是 1，这是一条焦点弦。",
    },
    hyperbola: {
      values: { type: "hyperbola", axis: "x", a2: "4", b2: "5", lineMode: "slope", k: "1", m: "0" },
      note: "选择性必修第一册 3.2。a²=4，b²=5，所以 c²=9，c=3，e=3/2，焦点是 (±3, 0)。下面用 y=x 把联立走一遍。",
    },
    circle: {
      values: { type: "circle", cx: "0", cy: "0", r: "2", lineMode: "slope", k: "0", m: "1" },
      note: "选择性必修第一册 2.5。先算圆心到直线的距离，再和半径比。相切、相交、相离都由这个距离决定。",
    },
    parabola2025: {
      values: { type: "parabola", opening: "right", p: "2", lineMode: "slope", k: "-2", m: "2" },
      note: "2025 新高考Ⅱ卷第 6 题。直线 y=−2x+2 过焦点 (1, 0)，所以 p=2。图上这条直线是 BF。题目要的是焦半径 |AF|=5，不是这条直线截出的弦长。",
    },
    hyperbola2024: {
      values: { type: "hyperbola", axis: "x", a2: "9", b2: "9", lineMode: "slope", k: "0.5", m: "1.5" },
      note: "2024 新高考Ⅱ卷第 19 题第（1）问。m=9，直线斜率 1/2。左支交点是 (−3, 0)，关于 y 轴对称后得到 P₂(3, 0)。",
    },
    hyperbola2026: {
      values: { type: "hyperbola", axis: "x", a2: "1", b2: "12", lineMode: "none" },
      checks: { asymptote: true, foci: false, vertices: false, directrix: false, triangle: false },
      marks: [
        { x: "1", y: "0", name: "(1, 0)", dx: 8, dy: -16 },
        { x: "√7/2", y: "3", name: "(√7/2, 3)", dx: 14, dy: 22 },
      ],
      asymptoteLabels: true,
      note: "2026 新高考Ⅱ卷。点 (1, 0) 给出 a²=1，点 (√7/2, 3) 给出 b²=12。渐近线是 y=±2√3 x。金色虚线就是这两条，旁边标了方程。",
    },
  };

  function essay() {
    return [
      {
        title: "先看这是哪一种题",
        paras: [
          { t: "text", v: "这是 2025 年新高考Ⅱ卷第 16 题，四川考生用的就是这套卷。椭圆离心率 √2/2，长轴长 4。过点 (0, −2) 的直线交椭圆于 A、B，原点 O 和 A、B 围成的三角形面积是 √2，求弦 AB 的长。" },
          { t: "text", v: "人教 A 版的顺序是：先把椭圆方程求出来，再设直线。斜率不存在要单独看。有两个交点就用判别式和韦达，最后用弦长公式。" },
        ],
      },
      {
        title: "求出椭圆方程",
        paras: [
          { t: "text", v: "长轴长 4，所以 2a=4，a=2，a²=4。离心率 e=c/a=√2/2，所以 c=√2，c²=2。由 c²=a²−b² 得 b²=2。" },
          { t: "math", v: "\\dfrac{x^{2}}{4}+\\dfrac{y^{2}}{2}=1" },
          { t: "text", v: "焦点是 (±√2, 0)。图上的两个红点就是焦点，蓝点是顶点。" },
        ],
      },
      {
        title: "设直线，先处理斜率不存在",
        paras: [
          { t: "text", v: "点 (0, −2) 在 y 轴上。若斜率不存在，直线就是 x=0。它和椭圆交于 (0, √2)、(0, −√2)，这两点和原点都在 y 轴上，三角形面积是 0，不符合题意。" },
          { t: "text", v: "于是设斜率为 k，直线写成 y=kx−2。" },
        ],
      },
      {
        title: "联立，把面积表示成 k 的式子",
        paras: [
          { t: "text", v: "把 y=kx−2 代入椭圆，去分母后得到" },
          { t: "math", v: "(1+2k^{2})x^{2}-8kx+4=0" },
          { t: "text", v: "判别式 Δ=16(2k²−1)。要有两个不同交点，就要 k²>1/2。由韦达定理，" },
          { t: "math", v: "|x_{1}-x_{2}|=\\dfrac{4\\sqrt{2k^{2}-1}}{1+2k^{2}}" },
          { t: "text", v: "直线在 y 轴上的截距是 −2，所以 △OAB 的面积恰好等于 |x₁−x₂|。这一步依赖截距是 −2，换一个点不能照搬。令面积为 √2：" },
          { t: "math", v: "\\dfrac{4\\sqrt{2k^{2}-1}}{1+2k^{2}}=\\sqrt{2}" },
        ],
      },
      {
        title: "解出斜率，并检查平方没有增根",
        paras: [
          { t: "text", v: "两边都是正数，平方以后得到 (2k²−3)²=0，所以 k²=3/2。此时 2k²−1=2>0，确实有两个交点。代回平方前的式子，左边和右边都是 4√2，没有增根。" },
          { t: "math", v: "k=\\pm\\dfrac{\\sqrt{6}}{2}" },
          { t: "text", v: "两条直线的弦长一样。图上实线是当前选中的一条，虚线是另一条。点上面的 k 可以切换。" },
        ],
      },
      {
        title: "求弦长",
        paras: [
          { t: "text", v: "面积条件已经推出 |x₁−x₂|=√2。弦长公式是 |AB|=√(1+k²)·|x₁−x₂|。" },
          { t: "math", v: "|AB|=\\sqrt{1+\\dfrac{3}{2}}\\cdot\\sqrt{2}=\\sqrt{5}" },
          { t: "text", v: "所以弦长是 √5。作图时看三件事：两个交点都在椭圆上，原点三角形的底是 AB，焦点没有被这条直线的结论用到，不要在卷子上写多余的焦点弦公式。" },
        ],
      },
    ];
  }

  function isEssay(input) {
    if (!input || input.type !== "ellipse" || input.axis !== "x") return false;
    if (Math.abs(input.a2 - 4) > 1e-6 || Math.abs(input.b2 - 2) > 1e-6) return false;
    if (!input.line || input.line.mode !== "slope") return false;
    if (Math.abs(input.line.m + 2) > 1e-4) return false;
    return Math.abs(Math.abs(input.line.k) - Math.sqrt(1.5)) < 1e-3;
  }

  function renderMath(latex, display) {
    const node = document.createElement(display ? "div" : "span");
    node.className = display ? "math-block" : "math-inline";
    if (window.katex) katex.render(latex, node, { throwOnError: false, displayMode: !!display });
    else node.textContent = latex;
    return node;
  }

  const SUP_DIGIT = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const SUP_RUN = SUP_DIGIT + "⁺⁻⁽⁾ⁿˣʸᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐᵒᵖʳˢᵗᵘᵛʷᶻ";
  const SUP_MAP = {
    "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9",
    "⁺": "+", "⁻": "-", "⁽": "(", "⁾": ")", "ⁿ": "n", "ˣ": "x", "ʸ": "y",
    "ᵃ": "a", "ᵇ": "b", "ᶜ": "c", "ᵈ": "d", "ᵉ": "e", "ᶠ": "f", "ᵍ": "g", "ʰ": "h",
    "ⁱ": "i", "ʲ": "j", "ᵏ": "k", "ˡ": "l", "ᵐ": "m", "ᵒ": "o", "ᵖ": "p",
    "ʳ": "r", "ˢ": "s", "ᵗ": "t", "ᵘ": "u", "ᵛ": "v", "ʷ": "w", "ᶻ": "z",
  };

  function renderLatex(latex) {
    if (!window.katex) return null;
    const span = document.createElement("span");
    span.className = "math-inline";
    try {
      window.katex.render(latex, span, { throwOnError: true, displayMode: false });
      return span;
    } catch (err) {
      return null;
    }
  }

  const SUB_RUN = "₀₁₂₃₄₅₆₇₈₉ₙₓ";
  const SUB_MAP = {
    "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9",
    "ₙ": "n", "ₓ": "x",
  };

  function latexChunk(text) {
    return String(text)
      .replace(/−/g, "-")
      .replace(/–/g, "-")
      .replace(/·/g, "\\cdot ")
      .replace(/×/g, "\\times ")
      .replace(/±/g, "\\pm ")
      .replace(/π/g, "\\pi ")
      .replace(/²/g, "^{2}")
      .replace(/³/g, "^{3}")
      .replace(/¹/g, "^{1}")
      .replace(/₀/g, "_{0}")
      .replace(/₁/g, "_{1}")
      .replace(/₂/g, "_{2}")
      .replace(/₃/g, "_{3}")
      .replace(/₄/g, "_{4}")
      .replace(/₅/g, "_{5}")
      .replace(/₆/g, "_{6}")
      .replace(/₇/g, "_{7}")
      .replace(/₈/g, "_{8}")
      .replace(/₉/g, "_{9}")
      .replace(/ₙ/g, "_{n}")
      .replace(/ₓ/g, "_{x}");
  }

  function skipSpace(text, i) {
    while (text[i] === " ") i += 1;
    return i;
  }

  function readBalanced(text, i) {
    if (text[i] !== "(") return null;
    let depth = 0;
    for (let j = i; j < text.length; j += 1) {
      if (text[j] === "(") depth += 1;
      else if (text[j] === ")") {
        depth -= 1;
        if (depth === 0) return j + 1;
      }
    }
    return null;
  }

  function readSuperscript(text, i) {
    if (text[i] === "^" && text[i + 1] === "(") {
      const end = readBalanced(text, i + 1);
      if (!end) return null;
      return { end, latex: "^{" + latexChunk(text.slice(i + 2, end - 1)) + "}" };
    }
    if (text[i] === "^" && /[A-Za-z0-9]/.test(text[i + 1] || "")) {
      let j = i + 1;
      while (/[A-Za-z0-9]/.test(text[j] || "")) j += 1;
      return { end: j, latex: "^{" + text.slice(i + 1, j) + "}" };
    }
    if (text[i] && SUP_RUN.includes(text[i])) {
      let j = i;
      while (text[j] && SUP_RUN.includes(text[j])) j += 1;
      const body = [...text.slice(i, j)].map((ch) => SUP_MAP[ch] || ch).join("");
      return { end: j, latex: "^{" + body + "}", digitsOnly: [...text.slice(i, j)].every((ch) => SUP_DIGIT.includes(ch)) };
    }
    return null;
  }

  function attachScripts(text, i, latex) {
    let j = i;
    let out = latex;
    let fancy = false;
    if (text[j] && SUB_RUN.includes(text[j])) {
      let k = j;
      while (text[k] && SUB_RUN.includes(text[k])) k += 1;
      const body = [...text.slice(j, k)].map((ch) => SUB_MAP[ch] || ch).join("");
      out += "_{" + body + "}";
      j = k;
      fancy = true;
    }
    const sup = readSuperscript(text, j);
    if (sup) return { end: sup.end, latex: out + sup.latex, digitsOnly: !fancy && sup.digitsOnly };
    if (j !== i) return { end: j, latex: out, digitsOnly: false };
    return null;
  }

  function readAtom(text, i) {
    const ch = text[i];
    if (ch === "√") {
      if (text[i + 1] === "(") {
        const end = readBalanced(text, i + 1);
        if (!end) return null;
        return { end, latex: "\\sqrt{" + fragmentLatex(text.slice(i + 2, end - 1)) + "}" };
      }
      const match = /^√([0-9]+(?:\.[0-9]+)?|[A-Za-z])/.exec(text.slice(i));
      if (!match) return null;
      return { end: i + match[0].length, latex: "\\sqrt{" + match[1] + "}" };
    }
    if (ch === "(") {
      const end = readBalanced(text, i);
      if (!end) return null;
      return { end, latex: "(" + fragmentLatex(text.slice(i + 1, end - 1)) + ")" };
    }
    if (ch === "|") {
      const end = text.indexOf("|", i + 1);
      if (end < 0) return null;
      return { end: end + 1, latex: "\\left|" + fragmentLatex(text.slice(i + 1, end)) + "\\right|" };
    }
    if (/[\u4e00-\u9fff]/.test(ch)) {
      let j = i + 1;
      while (/[\u4e00-\u9fff]/.test(text[j] || "") && j - i < 8) j += 1;
      return { end: j, latex: "\\text{" + text.slice(i, j) + "}" };
    }
    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (/[0-9]/.test(text[j] || "")) j += 1;
      if (text[j] === "." && /[0-9]/.test(text[j + 1] || "")) {
        j += 1;
        while (/[0-9]/.test(text[j] || "")) j += 1;
      }
      const scripts = attachScripts(text, j, text.slice(i, j));
      return scripts || { end: j, latex: text.slice(i, j) };
    }
    if (/[A-Za-z]/.test(ch)) {
      const scripts = attachScripts(text, i + 1, ch);
      return scripts || { end: i + 1, latex: ch };
    }
    const greek = { "π": "\\pi", "α": "\\alpha", "β": "\\beta", "γ": "\\gamma", "θ": "\\theta", "φ": "\\varphi", "λ": "\\lambda", "μ": "\\mu", "ω": "\\omega" };
    if (greek[ch]) {
      const scripts = attachScripts(text, i + 1, greek[ch]);
      return scripts || { end: i + 1, latex: greek[ch] };
    }
    return null;
  }

  function readProduct(text, i) {
    let latex = "";
    let j = i;
    let count = 0;
    while (j < text.length) {
      const atom = readAtom(text, j);
      if (!atom) break;
      latex += atom.latex;
      j = atom.end;
      count += 1;
    }
    if (!count) return null;
    return { end: j, latex };
  }

  function unwrapGroup(latex) {
    if (latex[0] !== "(" || latex[latex.length - 1] !== ")") return latex;
    let depth = 0;
    for (let i = 0; i < latex.length; i += 1) {
      if (latex[i] === "(") depth += 1;
      else if (latex[i] === ")") {
        depth -= 1;
        if (depth === 0) return i === latex.length - 1 ? latex.slice(1, -1) : latex;
      }
    }
    return latex;
  }

  function parseFraction(text, i) {
    const num = readProduct(text, i);
    if (!num) return null;
    let slash = skipSpace(text, num.end);
    if (text[slash] !== "/" && text[slash] !== "／") return null;
    const den = readProduct(text, skipSpace(text, slash + 1));
    if (!den) return null;
    if (/^[0-9]{4}$/.test(num.latex) || /^[0-9]{4}$/.test(den.latex)) return null;
    return {
      end: den.end,
      num: unwrapGroup(num.latex),
      den: unwrapGroup(den.latex),
      numRaw: text.slice(i, num.end),
      denRaw: text.slice(skipSpace(text, slash + 1), den.end),
    };
  }

  function matchSpecial(text, i) {
    if (text[i] === "√") {
      const atom = readAtom(text, i);
      if (!atom) return null;
      return { kind: "latex", end: atom.end, latex: atom.latex, raw: text.slice(i, atom.end) };
    }
    if (!/[A-Za-z0-9]/.test(text[i] || "") || (i > 0 && /[A-Za-z0-9]/.test(text[i - 1]))) return null;
    const atom = readAtom(text, i);
    if (!atom) return null;
    const raw = text.slice(i, atom.end);
    const letterSup = /[⁺⁻⁽⁾ⁿˣʸᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐᵒᵖʳˢᵗᵘᵛʷᶻ]/.test(raw);
    if (!raw.includes("^") && !letterSup) return null;
    if (!raw.includes("^") && letterSup === false) return null;
    const onlyDigits = !raw.includes("^") && [...raw.slice(1)].every((ch) => SUP_DIGIT.includes(ch));
    if (onlyDigits) return null;
    return { kind: "latex", end: atom.end, latex: atom.latex, raw };
  }

  function fragmentLatex(text) {
    return pieces(text).map((piece) => {
      if (piece.kind === "frac") return "\\dfrac{" + piece.num + "}{" + piece.den + "}";
      if (piece.kind === "latex") return piece.latex;
      return latexChunk(piece.raw);
    }).join("");
  }

  function pieces(text) {
    const out = [];
    let i = 0;
    while (i < text.length) {
      const frac = parseFraction(text, i);
      if (frac) {
        out.push({ kind: "frac", end: frac.end, num: frac.num, den: frac.den, numRaw: frac.numRaw, denRaw: frac.denRaw });
        i = frac.end;
        continue;
      }
      const special = matchSpecial(text, i);
      if (special) {
        out.push(special);
        i = special.end;
        continue;
      }
      let j = i + 1;
      while (j < text.length && !parseFraction(text, j) && !matchSpecial(text, j)) j += 1;
      out.push({ kind: "text", raw: text.slice(i, j) });
      i = j;
    }
    return out;
  }

  function appendFrac(node, piece) {
    const span = renderLatex("\\dfrac{" + piece.num + "}{" + piece.den + "}");
    if (span) {
      node.append(span);
      return;
    }
    const wrap = document.createElement("span");
    wrap.className = "frac";
    const num = document.createElement("span");
    num.className = "num";
    num.textContent = piece.numRaw;
    const den = document.createElement("span");
    den.className = "den";
    den.textContent = piece.denRaw;
    wrap.append(num, den);
    node.append(wrap);
  }

  function enrichPlain(root) {
    root.querySelectorAll("p, li").forEach((el) => {
      if (!el.children.length && /[√/／]/.test(el.textContent)) setRich(el, el.textContent);
    });
  }

  function setRich(node, text) {
    node.replaceChildren();
    const list = pieces(String(text));
    if (list.length === 1 && list[0].kind === "text") {
      node.textContent = text;
      return;
    }
    list.forEach((piece) => {
      if (piece.kind === "text") node.append(document.createTextNode(piece.raw));
      else if (piece.kind === "frac") appendFrac(node, piece);
      else {
        const span = renderLatex(piece.latex);
        if (span) node.append(span);
        else node.append(document.createTextNode(piece.raw));
      }
    });
  }

  function renderParas(body, paras) {
    (paras || []).forEach((para) => {
      if (!para || typeof para.v !== "string") return;
      if (para.t === "math") body.append(renderMath(para.v, true));
      else {
        const p = document.createElement("p");
        if (para.ink) p.classList.add("ink-" + para.ink);
        setRich(p, para.v);
        body.append(p);
      }
    });
  }

  function renderSteps(host, steps, options) {
    host.replaceChildren();
    const folded = options && options.folded;
    steps.forEach((step, index) => {
      if (folded) {
        const details = document.createElement("details");
        details.className = "fold";
        const summary = document.createElement("summary");
        summary.textContent = (index + 1) + " " + step.title;
        const body = document.createElement("div");
        renderParas(body, step.paras);
        details.append(summary, body);
        host.append(details);
        return;
      }
      const body = document.createElement("div");
      const title = document.createElement("h3");
      title.textContent = step.title;
      body.append(title);
      renderParas(body, step.paras);
      const num = document.createElement("div");
      num.className = "num";
      num.textContent = String(index + 1);
      const wrap = document.createElement("div");
      wrap.className = "step";
      wrap.append(num, body);
      host.append(wrap);
    });
  }

  let pendingPreset = null;
  let pendingSolid = null;
  let pendingPaper = null;
  let pendingAlgebra = null;
  let conicApi = null;
  let solidApi = null;
  let algebraApi = null;
  let papersApi = null;
  let importApi = null;

  function sliderDefaults(key) {
    const table = {
      a: { min: -4, max: 4, step: 0.05 },
      b: { min: -8, max: 8, step: 0.05 },
      c: { min: -8, max: 8, step: 0.05 },
      d: { min: -8, max: 8, step: 0.05 },
      k: { min: -6, max: 6, step: 0.05 },
      m: { min: -8, max: 8, step: 0.05 },
      A: { min: -5, max: 5, step: 0.05 },
      B: { min: -5, max: 5, step: 0.05 },
      C: { min: -8, max: 8, step: 0.05 },
      D: { min: -3, max: 3, step: 0.05 },
      E: { min: -6, max: 6, step: 0.05 },
      F: { min: -8, max: 8, step: 0.05 },
      G: { min: -8, max: 8, step: 0.05 },
      w: { min: -4, max: 4, step: 0.05 },
      a2: { min: 0.5, max: 16, step: 0.05, floor: 0.05 },
      b2: { min: 0.5, max: 16, step: 0.05, floor: 0.05 },
      p: { min: 0.2, max: 8, step: 0.05, floor: 0.05 },
      r: { min: 0.2, max: 10, step: 0.05, floor: 0.05 },
      cx: { min: -8, max: 8, step: 0.1 },
      cy: { min: -8, max: 8, step: 0.1 },
      vx: { min: -8, max: 8, step: 0.1 },
      x0: { min: -8, max: 8, step: 0.1 },
      y0: { min: -8, max: 8, step: 0.1 },
      target: { min: 0, max: 10, step: 0.05, floor: 0 },
    };
    return Object.assign({ min: -8, max: 8, step: 0.05, floor: null }, table[key] || {});
  }

  function sliderRange(spec, value) {
    let min = spec.min;
    let max = spec.max;
    if (Number.isFinite(value)) {
      const pad = Math.max(spec.step * 4, Math.abs(value) * 0.25);
      if (value < min) min = value - pad;
      if (value > max) max = value + pad;
    }
    if (spec.floor != null) min = Math.max(min, spec.floor);
    const step = spec.step;
    min = Math.floor(min / step) * step;
    max = Math.ceil(max / step) * step;
    if (spec.floor != null && min < spec.floor) min = spec.floor;
    if (!(max > min)) max = min + step * 20;
    return { min: min, max: max, step: step };
  }

  function formatSlide(n) {
    const rounded = Math.round(Number(n) * 1000) / 1000;
    return Object.is(rounded, -0) ? "0" : String(rounded);
  }

  function bindNumberSlider(input, key, remember) {
    const spec = sliderDefaults(key);
    const range = document.createElement("input");
    range.type = "range";
    range.className = "slider";
    range.step = String(spec.step);
    range.setAttribute("aria-label", key + " 滑块");
    function current() {
      const raw = input.value.trim();
      if (!raw) return null;
      try { return M().parseExpr(raw); }
      catch (err) { return null; }
    }
    function sync() {
      const n = current();
      const fitted = sliderRange(spec, Number.isFinite(n) ? n : spec.min);
      range.min = String(fitted.min);
      range.max = String(fitted.max);
      range.step = String(fitted.step);
      if (Number.isFinite(n)) range.value = String(Math.min(fitted.max, Math.max(fitted.min, n)));
    }
    range.addEventListener("pointerdown", () => { if (remember) remember(); });
    range.addEventListener("input", () => {
      input.value = formatSlide(range.value);
    });
    input.addEventListener("focus", () => { if (remember) remember(); });
    input.addEventListener("input", sync);
    input.addEventListener("change", sync);
    input.insertAdjacentElement("afterend", range);
    sync();
  }

  function mountConic(host) {
    host.innerHTML = `
      <p class="eyebrow">选择性必修第一册 · 第二章、第三章</p>
      <h2>圆锥曲线标准图</h2>
      <p class="lead">横纵单位长度相同。焦点、准线、渐近线和交点都按方程计算。改一个数，图形和联立过程一起变。</p>
      <div class="chips" id="conic-presets"></div>
      <div class="lab">
        <form class="panel" id="conic-form" autocomplete="off">
          <label class="field wide">曲线
            <select name="type">
              <option value="ellipse">椭圆</option>
              <option value="hyperbola">双曲线</option>
              <option value="parabola">抛物线</option>
              <option value="circle">圆</option>
            </select>
          </label>
          <div class="fields" data-show="ellipse|hyperbola">
            <label class="field wide">焦点所在轴
              <select name="axis">
                <option value="x">x 轴（a² 在 x² 下面）</option>
                <option value="y">y 轴（a² 在 y² 下面）</option>
              </select>
            </label>
            <label class="field">a²<input name="a2" value="4"></label>
            <label class="field">b²<input name="b2" value="2"></label>
          </div>
          <div class="fields" data-show="parabola">
            <label class="field wide">开口
              <select name="opening">
                <option value="right">向右 y²=2px</option>
                <option value="left">向左 y²=−2px</option>
                <option value="up">向上 x²=2py</option>
                <option value="down">向下 x²=−2py</option>
              </select>
            </label>
            <label class="field">p（大于 0）<input name="p" value="2"></label>
          </div>
          <div class="fields" data-show="circle">
            <label class="field">圆心 x<input name="cx" value="0"></label>
            <label class="field">圆心 y<input name="cy" value="0"></label>
            <label class="field">半径 r<input name="r" value="2"></label>
          </div>
          <label class="field wide">直线
            <select name="lineMode">
              <option value="none">先不画直线</option>
              <option value="slope">y = kx + m</option>
              <option value="vertical">x = 常数</option>
              <option value="point">过点，斜率已知</option>
              <option value="area" selected>过点，用面积求斜率</option>
              <option value="chord">过点，用弦长求斜率</option>
            </select>
          </label>
          <div class="fields" data-show="mode-slope|mode-point">
            <label class="field">k<input name="k" value="1"></label>
            <label class="field" data-show="mode-slope">m<input name="m" value="0"></label>
          </div>
          <div class="fields" data-show="mode-vertical">
            <label class="field">x<input name="vx" value="1"></label>
          </div>
          <div class="fields" data-show="mode-point|mode-area|mode-chord">
            <label class="field">点的 x<input name="x0" value="0"></label>
            <label class="field">点的 y<input name="y0" value="-2"></label>
          </div>
          <label class="field wide" data-show="mode-area|mode-chord"><span data-target-label>条件</span>
            <input name="target" value="√2">
          </label>
          <p class="muted">可以写 √2、3/2、sqrt(3)。椭圆要满足 a² &gt; b²。</p>
          <div class="checks">
            <label><input type="checkbox" name="foci" checked>焦点</label>
            <label><input type="checkbox" name="directrix" checked>准线</label>
            <label><input type="checkbox" name="asymptote" checked>渐近线</label>
            <label><input type="checkbox" name="vertices" checked>顶点</label>
            <label><input type="checkbox" name="triangle" checked>和原点的三角形</label>
            <label><input type="checkbox" name="animate">沿曲线看定义</label>
            <label><input type="checkbox" name="compare">对照变化前</label>
          </div>
          <div class="row">
            <button class="btn ghost" type="button" id="conic-save">下载图形</button>
            <button class="btn ghost" type="button" id="conic-copy">复制过程</button>
          </div>
        </form>
        <div class="stage">
          <div class="figure-card"><canvas class="board" id="conic-canvas" aria-label="圆锥曲线标准图形"></canvas></div>
          <p class="legend" id="conic-legend">红点是焦点，蓝点是顶点。金色虚线是准线或渐近线。当前斜率画成实线并标在线上，另一条可能斜率是淡红虚线。浅色三角形用原点、A、B 围成。</p>
          <p id="conic-error" class="error" hidden></p>
          <div class="chips" id="conic-roots"></div>
          <article class="step-card">
            <p class="muted" id="conic-chapter"></p>
            <div id="conic-eq"></div>
            <dl class="props" id="conic-props"></dl>
            <p id="conic-note"></p>
            <div class="answer" id="conic-answer"></div>
            <p class="muted" id="conic-verify"></p>
            <div id="conic-steps"></div>
          </article>
        </div>
      </div>`;

    enrichPlain(host);
    const form = host.querySelector("#conic-form");
    const figure = window.ChuanFigure.mount(host.querySelector("#conic-canvas"));
    const error = host.querySelector("#conic-error");
    const roots = host.querySelector("#conic-roots");
    let rootIndex = 0;
    let pickPositive = true;
    let noteText = "";
    let timer = 0;
    let guide = null;
    let ghostCurve = null;
    let lastProps = null;
    const legend = host.querySelector("#conic-legend");
    const legendDefault = legend.textContent;
    function rememberConic() {
      if (!form.elements.compare.checked) return;
      try { ghostCurve = M().explain(collect().input).curve; }
      catch (err) { /* 对照保留上一次能画出来的曲线 */ }
    }
    ["a2", "b2", "p", "cx", "cy", "r", "k", "m", "vx", "x0", "y0", "target"].forEach((name) => {
      const input = form.elements[name];
      if (input && input.tagName === "INPUT") bindNumberSlider(input, name, rememberConic);
    });

    host.querySelector("#conic-presets").append(
      presetButton("ellipse2025", "2025 Ⅱ卷椭圆"),
      presetButton("parabola", "抛物线焦点弦"),
      presetButton("hyperbola", "双曲线联立"),
      presetButton("circle", "直线与圆"),
    );

    function val(name) { return form.elements[name].value.trim(); }
    function maybe(name) {
      const raw = val(name);
      if (!raw) return 0;
      return M().parseExpr(raw);
    }
    function need(name, label) {
      const raw = val(name);
      if (!raw) throw new Error("请填写" + label);
      try { return M().parseExpr(raw); }
      catch (err) { throw new Error(label + "还没法算：" + err.message); }
    }

    function sync() {
      const type = form.elements.type.value;
      const mode = form.elements.lineMode.value;
      host.querySelectorAll("[data-show]").forEach((el) => {
        const ok = el.dataset.show.split("|").some((token) => token === type || token === "mode-" + mode);
        el.hidden = !ok;
      });
      const label = host.querySelector("[data-target-label]");
      if (label) label.textContent = mode === "chord" ? "弦长" : "△OAB 的面积";
    }

    function collect() {
      const type = form.elements.type.value;
      const input = { type, line: { mode: "none" } };
      if (type === "circle") {
        input.cx = maybe("cx");
        input.cy = maybe("cy");
        input.r = need("r", "半径");
      } else if (type === "parabola") {
        input.opening = form.elements.opening.value;
        input.p = need("p", "p");
      } else {
        input.axis = form.elements.axis.value;
        input.a2 = need("a2", "a²");
        input.b2 = need("b2", "b²");
      }
      const mode = form.elements.lineMode.value;
      let solved = null;
      let x0 = 0;
      let y0 = 0;
      if (mode === "slope") input.line = { mode: "slope", k: need("k", "斜率 k"), m: maybe("m") };
      else if (mode === "vertical") input.line = { mode: "vertical", x: need("vx", "直线的 x") };
      else if (mode === "point" || mode === "area" || mode === "chord") {
        x0 = maybe("x0");
        y0 = maybe("y0");
        if (mode === "point") {
          const k = need("k", "斜率 k");
          input.line = { mode: "slope", k, m: y0 - k * x0 };
        } else {
          const target = need("target", mode === "chord" ? "弦长" : "面积");
          solved = M().solveK(input, x0, y0, target, mode === "chord" ? "chord" : "area");
          if (!solved.roots.length) throw new Error("没有找到满足条件的斜率。检查点是否能作割线，面积或弦长是不是太大。");
          if (rootIndex >= solved.roots.length) rootIndex = 0;
          if (pickPositive) {
            const positive = solved.roots.findIndex((k) => k >= 0);
            if (positive >= 0) rootIndex = positive;
            pickPositive = false;
          }
          const k = solved.roots[rootIndex];
          input.line = { mode: "slope", k, m: y0 - k * x0 };
        }
      }
      return { input, solved, x0, y0 };
    }

    function refresh() {
      let packed;
      try { packed = collect(); }
      catch (err) {
        error.hidden = false;
        error.textContent = err.message || "这个数还没法算";
        return;
      }
      error.hidden = true;
      const explained = M().explain(packed.input);
      let altFrame = null;
      if (packed.solved && packed.solved.roots.length === 2) {
        const other = packed.solved.roots[rootIndex === 0 ? 1 : 0];
        altFrame = { mode: "slope", k: other, m: packed.y0 - other * packed.x0 };
      }
      const show = {
        foci: form.elements.foci.checked,
        directrix: form.elements.directrix.checked,
        asymptote: form.elements.asymptote.checked,
        vertices: form.elements.vertices.checked,
        triangle: form.elements.triangle.checked,
      };
      const several = packed.solved && packed.solved.roots.length > 1;
      const marks = guide && guide.marks ? guide.marks.map((p) => ({
        x: exprNum(p.x),
        y: exprNum(p.y),
        name: p.name || "",
        color: p.color,
        dx: p.dx,
        dy: p.dy,
      })) : [];
      figure.set({
        curve: explained.curve,
        prop: explained.prop,
        hit: explained.hit,
        show,
        animate: form.elements.animate.checked,
        altFrame,
        lineLabel: several ? "k = " + M().plainNum(packed.input.line.k) : "",
        marks,
        labelAsymptotes: !!(guide && guide.asymptoteLabels && form.elements.asymptote.checked),
        ghost: form.elements.compare.checked ? ghostCurve : null,
      });
      const legendBase = guide && guide.asymptoteLabels
        ? "红点是题目给出的点。金色虚线是渐近线，旁边标了方程。"
        : legendDefault;
      legend.textContent = legendBase + (form.elements.compare.checked && ghostCurve ? " 浅色虚线是变动前的曲线。" : "");
      host.querySelector("#conic-chapter").textContent = explained.prop.chapter;
      host.querySelector("#conic-eq").replaceChildren(renderMath(explained.equation, true));
      const dl = host.querySelector("#conic-props");
      dl.replaceChildren();
      const nextProps = {};
      explained.prop.items.forEach((item) => {
        const dt = document.createElement("dt");
        dt.textContent = item[0];
        const dd = document.createElement("dd");
        setRich(dd, item[1]);
        if (lastProps && lastProps[item[0]] !== item[1]) dd.classList.add("changed");
        nextProps[item[0]] = item[1];
        dl.append(dt, dd);
      });
      lastProps = nextProps;
      roots.replaceChildren();
      roots.hidden = !(packed.solved && packed.solved.roots.length > 1);
      if (!roots.hidden) {
        const caption = document.createElement("p");
        caption.className = "slope-caption";
        caption.textContent = "两种可能斜率";
        const row = document.createElement("div");
        row.className = "slope-switch";
        row.setAttribute("role", "group");
        row.setAttribute("aria-label", "两种可能斜率");
        packed.solved.roots.forEach((k, index) => {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "slope-opt";
          setRich(button, (index === rootIndex ? "当前直线  " : "另一条  ") + "k = " + M().plainNum(k));
          if (index === rootIndex) button.setAttribute("aria-pressed", "true");
          button.addEventListener("click", () => { rootIndex = index; refresh(); });
          row.append(button);
        });
        roots.append(caption, row);
      }
      const note = host.querySelector("#conic-note");
      const answer = host.querySelector("#conic-answer");
      const verify = host.querySelector("#conic-verify");
      if (isEssay(packed.input)) {
        setRich(note, "下面按考场书写把斜率求出来。图和最后一行是工具用这个斜率重新联立的结果。");
        renderSteps(host.querySelector("#conic-steps"), essay());
        setRich(answer, "答案：|AB| = √5。");
        setRich(verify, "工具验算：k = " + M().plainNum(packed.input.line.k)
          + " 代回后，弦长 " + M().plainNum(explained.hit.chord)
          + "，△OAB 面积 " + M().plainNum(explained.hit.area) + "。");
      } else {
        setRich(note, noteText);
        renderSteps(host.querySelector("#conic-steps"), explained.steps);
        setRich(answer, explained.answer);
        verify.textContent = packed.solved
          ? "斜率是按条件解出来的。考场上要写出设 k、列方程、化简的过程，不能只写最后这个数。"
          : "";
      }
    }

    function schedule() {
      clearTimeout(timer);
      timer = setTimeout(refresh, 80);
    }

    form.addEventListener("input", (event) => {
      if (event.target && event.target.name === "compare") {
        if (event.target.checked) rememberConic();
        else ghostCurve = null;
      } else if (!event.target || event.target.type !== "checkbox") guide = null;
      rootIndex = 0;
      pickPositive = true;
      noteText = "";
      schedule();
    });
    form.addEventListener("change", sync);
    host.querySelector("#conic-save").addEventListener("click", () => {
      const a = document.createElement("a");
      a.href = figure.snapshot();
      a.download = "圆锥曲线.png";
      a.click();
    });
    host.querySelector("#conic-copy").addEventListener("click", async () => {
      const button = host.querySelector("#conic-copy");
      try {
        await navigator.clipboard.writeText(host.querySelector("#conic-steps").innerText);
        button.textContent = "已复制";
      } catch (err) {
        button.textContent = "没复制上";
      }
      setTimeout(() => { button.textContent = "复制过程"; }, 1200);
    });

    function open(preset) {
      noteText = preset.note || "";
      guide = {
        marks: preset.marks || null,
        asymptoteLabels: !!preset.asymptoteLabels,
      };
      Object.entries(preset.values).forEach(([name, value]) => {
        if (form.elements[name]) form.elements[name].value = value;
      });
      Object.entries(preset.checks || {}).forEach(([name, on]) => {
        if (form.elements[name]) form.elements[name].checked = !!on;
      });
      rootIndex = 0;
      pickPositive = true;
      lastProps = null;
      ghostCurve = null;
      sync();
      form.querySelectorAll("input.slider").forEach((range) => {
        const box = range.previousElementSibling;
        if (box && box.tagName === "INPUT") box.dispatchEvent(new Event("input", { bubbles: false }));
      });
      refresh();
    }

    sync();
    open(PRESETS.ellipse2025);
    return {
      open,
      redraw() { figure.draw(); },
    };
  }

  function presetButton(id, label) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn tiny ghost";
    button.dataset.preset = id;
    button.textContent = label;
    return button;
  }

  function mountSolid(host) {
    const catalog = window.ChuanSolid.catalog;
    host.innerHTML = `
      <p class="eyebrow">必修第二册第八章 · 选择性必修第一册第一章</p>
      <h2>立体几何，可以转着看</h2>
      <p class="lead">正方体、长方体、直三棱柱、正三棱柱、正六棱柱、正四面体、任意四面体、直角三棱锥、正三棱锥、正四棱锥、正四棱台、圆柱、圆锥、圆台、球，以及矩形翻折。每种图形左边可以填题目给出的长度和角度，支持分数和根号。隐藏的棱画成虚线。当前这一步写在图的上方。</p>
      <div class="chips" id="solid-scenes"></div>
      <div class="lab">
        <div class="panel">
          <div class="chips" id="solid-proofs"></div>
          <p class="theorem" id="solid-theorem"></p>
          <div id="solid-known"></div>
          <p class="muted" id="solid-known-error"></p>
        </div>
        <div class="stage">
          <h3 class="stage-title" id="solid-title"></h3>
          <div class="figure-card"><canvas class="board spin" id="solid-canvas" aria-label="立体几何图形"></canvas></div>
          <div class="row solid-bar">
            <button class="btn ghost" type="button" id="solid-prev">上一步</button>
            <button class="btn" type="button" id="solid-play">播放</button>
            <button class="btn ghost" type="button" id="solid-next">下一步</button>
            <button class="btn ghost" type="button" id="mode-orbit" aria-pressed="true">旋转</button>
            <details class="more">
              <summary>更多</summary>
              <div class="more-panel">
                <div class="chips" id="solid-index"></div>
                <div class="row">
                  <button class="btn tiny ghost" type="button" id="mode-oblique">斜二测直观图</button>
                  <button class="btn tiny ghost" type="button" id="solid-look">对准这步</button>
                  <button class="btn tiny ghost" type="button" id="solid-save">下载图形</button>
                </div>
              </div>
            </details>
          </div>
          <article class="step-card">
            <p class="muted" id="solid-meta"></p>
            <p id="solid-text"></p>
          </article>
        </div>
      </div>`;

    const viewer = window.ChuanSolid.mount(host.querySelector("#solid-canvas"));
    let sceneId = "cube";
    let proofId = "parallel";
    let step = 0;
    const known = {};
    let knownSig = "";
    let timer = 0;

    function scene() { return catalog.find((item) => item.id === sceneId); }
    function proof() { return scene().proofs.find((item) => item.id === proofId) || scene().proofs[0]; }

    function stop() {
      clearInterval(timer);
      timer = 0;
      host.querySelector("#solid-play").textContent = "播放";
    }

    function bag() {
      if (!known[sceneId]) {
        known[sceneId] = {};
        (scene().fields || []).forEach((field) => { known[sceneId][field.key] = field.value; });
      }
      return known[sceneId];
    }

    function visibleFields() {
      const hide = new Set((proof().hideFields) || []);
      return (scene().fields || []).filter((field) => !hide.has(field.key));
    }

    function commitField(field, input) {
      const raw = input.value.trim();
      const err = host.querySelector("#solid-known-error");
      let n = null;
      try { n = window.ChuanMath.parseExpr(raw); } catch (error) { n = null; }
      if (n == null || !Number.isFinite(n)) {
        setRich(err, field.label + " 暂时认不出，可以写 4、3/2 或 √3。");
        input.value = bag()[field.key];
        return;
      }
      bag()[field.key] = raw;
      err.textContent = "";
      render(false);
    }

    function paintKnown() {
      const fields = visibleFields();
      const sig = sceneId + "|" + proofId + "|" + fields.map((field) => field.key).join(",");
      const box = host.querySelector("#solid-known");
      if (sig !== knownSig) {
        knownSig = sig;
        box.replaceChildren();
        const grid = document.createElement("div");
        grid.className = "fields";
        fields.forEach((field) => {
          const label = document.createElement("label");
          label.className = "field";
          const caption = document.createElement("span");
          caption.textContent = field.label;
          const input = document.createElement("input");
          input.type = "text";
          input.dataset.key = field.key;
          input.value = bag()[field.key];
          input.addEventListener("change", () => commitField(field, input));
          input.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              input.blur();
            }
          });
          label.append(caption, input);
          if (field.slide) {
            const range = document.createElement("input");
            range.className = "slider";
            range.type = "range";
            range.min = String(field.min);
            range.max = String(field.max);
            range.step = String(field.step || 0.1);
            range.addEventListener("input", () => {
              const shown = Math.round(Number(range.value) * 1000) / 1000;
              bag()[field.key] = String(shown);
              input.value = String(shown);
              host.querySelector("#solid-known-error").textContent = "";
              render(false);
            });
            label.append(range);
          }
          grid.append(label);
        });
        box.append(grid);
        if (fields.length) {
          const hint = document.createElement("p");
          hint.className = "muted";
          setRich(hint, "可以写 4、3/2、√3。");
          box.append(hint);
        }
      }
      fields.forEach((field) => {
        const input = box.querySelector('input[type="text"][data-key="' + field.key + '"]');
        if (!input) return;
        if (document.activeElement !== input) input.value = bag()[field.key];
        const range = input.parentElement.querySelector('input[type="range"]');
        if (!range || document.activeElement === range) return;
        try {
          const n = window.ChuanMath.parseExpr(bag()[field.key]);
          if (Number.isFinite(n)) range.value = String(n);
        } catch (error) { /* keep the last slider position */ }
      });
    }

    function render(refocus) {
      const graph = window.ChuanSolid.build(sceneId, proofId, step, { known });
      viewer.setGraph(graph, refocus);
      const current = proof();
      setRich(host.querySelector("#solid-theorem"), current.theorem);
      host.querySelector("#solid-meta").textContent = scene().chapter + " · 第 " + (step + 1) + " / " + current.steps.length + " 步";
      host.querySelector("#solid-title").textContent = graph.stepTitle;
      setRich(host.querySelector("#solid-text"), graph.stepText + (graph.note ? " " + graph.note : ""));
      const index = host.querySelector("#solid-index");
      index.replaceChildren();
      current.steps.forEach((item, i) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn tiny ghost";
        button.textContent = (i + 1) + " " + item.title;
        if (i === step) button.setAttribute("aria-pressed", "true");
        button.addEventListener("click", () => { step = i; render(false); });
        index.append(button);
      });
      paintKnown();
    }

    function paintScenes() {
      const box = host.querySelector("#solid-scenes");
      box.replaceChildren();
      catalog.forEach((item) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn tiny ghost";
        button.textContent = item.title;
        if (item.id === sceneId) button.setAttribute("aria-pressed", "true");
        button.addEventListener("click", () => open(item.id, item.proofs[0].id));
        box.append(button);
      });
      const proofs = host.querySelector("#solid-proofs");
      proofs.replaceChildren();
      scene().proofs.forEach((item) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn tiny ghost";
        button.textContent = item.title;
        if (item.id === proofId) button.setAttribute("aria-pressed", "true");
        button.addEventListener("click", () => open(sceneId, item.id));
        proofs.append(button);
      });
    }

    function open(nextScene, nextProof, knownOverride) {
      stop();
      sceneId = nextScene;
      proofId = nextProof;
      step = 0;
      if (knownOverride) {
        const scene = catalog.find((item) => item.id === sceneId);
        const bag = known[sceneId] || {};
        (scene && scene.fields || []).forEach((field) => {
          if (bag[field.key] == null || bag[field.key] === "") bag[field.key] = field.value;
        });
        Object.assign(bag, knownOverride);
        known[sceneId] = bag;
      }
      paintScenes();
      render(true);
    }

    function move(delta) {
      const count = proof().steps.length;
      step = (step + delta + count) % count;
      render(false);
    }

    host.querySelector("#solid-prev").addEventListener("click", () => move(-1));
    host.querySelector("#solid-next").addEventListener("click", () => move(1));
    host.querySelector("#solid-play").addEventListener("click", () => {
      if (timer) { stop(); return; }
      host.querySelector("#solid-play").textContent = "暂停";
      timer = setInterval(() => move(1), 2600);
    });
    host.querySelector("#mode-orbit").addEventListener("click", () => setMode("orbit"));
    host.querySelector("#mode-oblique").addEventListener("click", () => setMode("oblique"));
    host.querySelector("#solid-look").addEventListener("click", () => viewer.look());
    host.querySelector("#solid-save").addEventListener("click", () => {
      const a = document.createElement("a");
      a.href = viewer.snapshot();
      a.download = "立体几何.png";
      a.click();
    });

    function setMode(mode) {
      viewer.setMode(mode);
      host.querySelector("#mode-orbit").setAttribute("aria-pressed", mode === "orbit" ? "true" : "false");
      host.querySelector("#mode-oblique").setAttribute("aria-pressed", mode === "oblique" ? "true" : "false");
      host.querySelector("#solid-canvas").classList.toggle("spin", mode === "orbit");
    }

    open("cube", "parallel");
    return {
      open,
      redraw() { viewer.draw(); },
      stop,
      move,
    };
  }

  function mountMethods(host) {
    host.innerHTML = `
      <p class="eyebrow">四川 · 新高考Ⅱ卷 · 满分 150</p>
      <h2>按教材写，不按套路背</h2>
      <p class="lead">2025 年起四川使用新高考Ⅱ卷。每张卡先看定义和易错，推导收在「展开」里。跳转会带上这道题的预设参数。</p>
      <article class="card method">
        <h3>函数与导数 · 选择性必修第二册</h3>
        <p>导数变号决定增减和极值，切线用切点的函数值和导数值写成点斜式。</p>
        <ul class="miss">
          <li>极值要看导数变号，不只是导数为 0。</li>
          <li>不等式先化成一边为 0，分母为 0 的点单独挖掉。</li>
          <li>切线写成 y−y₀=f'(x₀)(x−x₀)。</li>
        </ul>
        <button class="btn tiny ghost" type="button" data-algebra="deriv2026">打开 2026 年切线</button>
        <details class="fold">
          <summary>展开推导</summary>
          <p>先写定义域。求导用和差、乘法、除法和链式法则。f'(x)&gt;0 的区间上递增。</p>
          <div class="row">
            <button class="btn tiny ghost" type="button" data-go="algebra">打开坐标系</button>
            <button class="btn tiny ghost" type="button" data-go="papers">打开真题</button>
          </div>
        </details>
      </article>
      <article class="card method">
        <h3>椭圆 · 选择性必修第一册 3.1</h3>
        <p>到两个定点的距离之和是 2a，并且 2a 大于两焦点的距离。</p>
        <ul class="miss">
          <li>设直线时先问斜率存不存在。</li>
          <li>弦长是 √(1+k²)·|x₁−x₂|，不要背一个和截距绑死的面积公式。</li>
          <li>c²=a²−b²，e 在 0 和 1 之间。</li>
        </ul>
        <button class="btn tiny ghost" type="button" data-preset="ellipse2025">打开 2025 年椭圆题</button>
        <details class="fold">
          <summary>展开推导</summary>
          <p>标准方程确定后，焦点在长轴上，准线在长轴外侧。代入后看 Δ，再用韦达写 x₁+x₂、x₁x₂。和原点围成的面积用 ½|x₁y₂−x₂y₁|。</p>
        </details>
      </article>
      <article class="card method">
        <h3>双曲线 · 3.2</h3>
        <p>到两个定点的距离之差的绝对值是 2a，并且 2a 小于焦距。</p>
        <ul class="miss">
          <li>c²=a²+b²，e&gt;1。</li>
          <li>渐近线先画，曲线贴着渐近线。</li>
          <li>直线和渐近线平行时，联立后的二次项系数为 0。</li>
        </ul>
        <button class="btn tiny ghost" type="button" data-preset="hyperbola">打开双曲线图</button>
        <details class="fold">
          <summary>展开推导</summary>
          <p>最多一个交点的情况要单独写，不能把 Δ 套在已经退化的一次方程上。</p>
        </details>
      </article>
      <article class="card method">
        <h3>抛物线 · 3.3</h3>
        <p>到焦点的距离等于到准线的距离，所以离心率是 1。</p>
        <ul class="miss">
          <li>y²=2px 里 p 大于 0。</li>
          <li>向右开口时，曲线上一点的焦半径是 x₀+p/2。</li>
          <li>焦点弦要先确认直线经过焦点，再联立。</li>
        </ul>
        <button class="btn tiny ghost" type="button" data-preset="parabola">打开焦点弦</button>
        <details class="fold">
          <summary>展开推导</summary>
          <p>焦点是 (p/2, 0)，准线是 x=−p/2。开口方向变了，焦点和准线的位置一起变。</p>
        </details>
      </article>
      <article class="card method">
        <h3>直线与圆 · 2.4–2.5</h3>
        <p>先写成 (x−a)²+(y−b)²=r²，再用圆心到直线的距离和半径比较。</p>
        <ul class="miss">
          <li>d&gt;r 相离，d=r 相切，d&lt;r 相交。</li>
          <li>相交时弦长是 2√(r²−d²)。</li>
          <li>弦的垂直平分线过圆心。</li>
        </ul>
        <button class="btn tiny ghost" type="button" data-preset="circle">打开直线与圆</button>
        <details class="fold">
          <summary>展开推导</summary>
          <p>一般式先配方再读圆心和半径，不要把一般式里的系数直接当成圆心。</p>
        </details>
      </article>
      <article class="card method">
        <h3>线面平行、线面垂直 · 必修第二册 8.5–8.6</h3>
        <p>平行看平面内的一条平行线，垂直看平面内两条相交直线。</p>
        <ul class="miss">
          <li>判定和性质不要写反。</li>
          <li>用平行判定时，这条线必须在平面外。</li>
          <li>求角、求距离优先空间向量，原点放在互相垂直的三条线上。</li>
        </ul>
        <button class="btn tiny ghost" type="button" data-solid="cube/perp">打开线面垂直</button>
        <details class="fold">
          <summary>展开推导</summary>
          <p>平行的判定：平面外一条直线，平行于平面内一条直线。垂直的判定：一条直线垂直于平面内两条相交直线。性质定理是反过来用。</p>
          <button class="btn tiny ghost" type="button" data-solid="cube/parallel">打开线面平行</button>
        </details>
      </article>
      <article class="card method">
        <h3>二面角 · 选择性必修第一册 1.4</h3>
        <p>平面角要出现在垂直于棱的截面里。</p>
        <ul class="miss">
          <li>法向量的夹角可能是补角，要看图上实际夹的是哪一个。</li>
          <li>面积射影：cosθ 等于射影面积除以原面积。</li>
          <li>翻折时，折痕上的点不动。</li>
        </ul>
        <button class="btn tiny ghost" type="button" data-solid="cube/dihedral">打开正方体里的 45°</button>
        <details class="fold">
          <summary>展开推导</summary>
          <p>棱锥里先作高，再在棱上取垂线作平面角。翻折的角度就是绕折痕转过的角。</p>
          <div class="row">
            <button class="btn tiny ghost" type="button" data-solid="pyramid/angle">打开棱锥</button>
            <button class="btn tiny ghost" type="button" data-solid="fold/fold">打开翻折</button>
          </div>
        </details>
      </article>
      <article class="card method">
        <h3>柱、锥、台、球 · 必修第二册 8.3</h3>
        <p>直棱柱体积等于底面积乘高，棱锥再除以 3。</p>
        <ul class="miss">
          <li>棱台用 h/3·(S₁+S₂+√(S₁S₂))。</li>
          <li>球的截面满足 ρ²+d²=R²。</li>
          <li>正方体的体对角线等于外接球的直径。</li>
        </ul>
        <button class="btn tiny ghost" type="button" data-solid="sphere/section">打开球的截面</button>
        <details class="fold">
          <summary>展开推导</summary>
          <p>圆柱、圆锥、圆台把底面积换成圆面积，母线放进直角三角形里算。</p>
          <div class="row">
            <button class="btn tiny ghost" type="button" data-solid="box/slope">长方体</button>
            <button class="btn tiny ghost" type="button" data-solid="hex/slope">正六棱柱</button>
            <button class="btn tiny ghost" type="button" data-solid="corner/ball">直角三棱锥</button>
            <button class="btn tiny ghost" type="button" data-solid="tetra/volume">任意四面体</button>
          </div>
        </details>
      </article>`;
    enrichPlain(host);
  }

  function mountAlgebra(host) {
    const A = () => window.ChuanAlgebra;
    const windows = [
      ["-2", "4", "−2 到 4"],
      ["-5", "5", "−5 到 5"],
      ["-1", "2", "−1 到 2"],
      ["-1", "3", "−1 到 3"],
      ["-4", "4", "−4 到 4"],
      ["-6.5", "6.5", "−6.5 到 6.5"],
      ["-0.6", "6", "−0.6 到 6"],
      ["-0.5", "3.5", "−0.5 到 3.5"],
      ["-0.5", "3", "−0.5 到 3"],
    ];
    host.innerHTML = `
      <p class="eyebrow">函数 · 导数 · 不等式</p>
      <h2>平面直角坐标系</h2>
      <p class="lead">先选函数类型，再填系数。乘方、指数、对数和三角函数不用自己打。横轴是 x，纵轴是 y。圆锥曲线仍在旁边那一页。</p>
      <div class="chips" id="alg-presets"></div>
      <div class="lab">
        <form class="panel" id="alg-form" autocomplete="off">
          <fieldset class="group">
            <legend>函数</legend>
            <label class="field wide">函数类型
              <select name="kind"></select>
            </label>
            <p class="formula" id="alg-formula"></p>
            <div id="alg-coeffs"></div>
            <label class="field wide">再画一条
              <select name="gKind">
                <option value="">不画</option>
                <option value="const">常数</option>
                <option value="linear">一次函数</option>
                <option value="quad">二次函数</option>
              </select>
            </label>
            <p class="formula" id="alg-gformula" hidden></p>
            <div id="alg-gcoeffs"></div>
          </fieldset>
          <fieldset class="group">
            <legend>窗口</legend>
            <label class="field wide">横坐标范围
              <select name="window"></select>
            </label>
            <div class="fields" id="alg-window-custom" hidden>
              <label class="field">左端点<input name="xmin" value="-5"></label>
              <label class="field">右端点<input name="xmax" value="5"></label>
            </div>
          </fieldset>
          <fieldset class="group">
            <legend>辅助线</legend>
            <label class="field wide">切线
              <select name="tangentMode">
                <option value="">不画</option>
                <option value="0">在 x = 0</option>
                <option value="1">在 x = 1</option>
                <option value="2">在 x = 2</option>
                <option value="-1">在 x = −1</option>
                <option value="custom">自己填 x</option>
              </select>
            </label>
            <label class="field wide" id="alg-tangent-custom" hidden>切点的 x
              <input name="tangent" value="">
            </label>
            <label class="field wide">涂色
              <select name="shade">
                <option value="">不涂</option>
                <option value="gt">f(x) &gt; 0</option>
                <option value="ge">f(x) ≥ 0</option>
                <option value="lt">f(x) &lt; 0</option>
                <option value="le">f(x) ≤ 0</option>
              </select>
            </label>
            <label class="checkline"><input type="checkbox" name="compare">对照变化前的图象</label>
            <p class="muted">系数可以写整数、分数或根号，例如 1/2、−3、√3。滑块拖动时输入框跟着变，手写的分数在拖动前仍然保留。</p>
            <div class="row">
              <button class="btn ghost" type="button" id="alg-save">保存图片</button>
            </div>
          </fieldset>
        </form>
        <div>
          <div class="figure-card"><canvas class="board" id="alg-canvas"></canvas></div>
          <p class="legend" id="alg-legend">蓝线是 f，绿线是 g，红虚线是切线。蓝点是零点，红点是极值或切点。</p>
          <p id="alg-error" class="error" hidden></p>
          <article class="step-card" id="alg-conclusion">
            <h3>结论</h3>
            <dl class="props" id="alg-facts"></dl>
          </article>
          <article class="step-card" id="alg-steps"></article>
        </div>
      </div>`;
    enrichPlain(host);
    const form = host.querySelector("#alg-form");
    const canvas = host.querySelector("#alg-canvas");
    const err = host.querySelector("#alg-error");
    const kindSelect = form.elements.kind;
    const groups = [];
    A().families.forEach((family) => {
      let group = groups.find((item) => item.name === family.group);
      if (!group) {
        group = { name: family.group, items: [] };
        groups.push(group);
      }
      group.items.push(family);
    });
    groups.forEach((group) => {
      const box = document.createElement("optgroup");
      box.label = group.name;
      group.items.forEach((family) => {
        const option = document.createElement("option");
        option.value = family.id;
        option.textContent = family.label;
        box.append(option);
      });
      kindSelect.append(box);
    });
    const windowSelect = form.elements.window;
    windows.forEach((item) => {
      const option = document.createElement("option");
      option.value = item[0] + "," + item[1];
      option.textContent = item[2];
      windowSelect.append(option);
    });
    const customOpt = document.createElement("option");
    customOpt.value = "custom";
    customOpt.textContent = "自己填";
    windowSelect.append(customOpt);

    function familyOf(id) {
      return A().families.find((item) => item.id === id);
    }
    function gFamily(id) {
      if (id === "const") return { formula: "y = k", fields: [{ key: "k", label: "k", value: "0" }] };
      return familyOf(id);
    }
    function fillFields(container, fields, values) {
      container.replaceChildren();
      if (!fields || !fields.length) return;
      const grid = document.createElement("div");
      grid.className = "fields";
      fields.forEach((field) => {
        const label = document.createElement("label");
        label.className = "field";
        label.append(document.createTextNode(field.label));
        let control;
        if (field.options) {
          control = document.createElement("select");
          field.options.forEach((opt) => {
            const option = document.createElement("option");
            option.value = opt.value;
            option.textContent = opt.label;
            control.append(option);
          });
        } else {
          control = document.createElement("input");
          control.spellcheck = false;
        }
        control.name = field.key;
        const given = values && values[field.key] != null ? values[field.key] : field.value;
        control.value = given;
        label.append(control);
        if (!field.options) bindNumberSlider(control, field.key, rememberAlgebra);
        grid.append(label);
      });
      container.append(grid);
    }
    function readFields(container) {
      const coeffs = {};
      container.querySelectorAll("input, select").forEach((control) => {
        if (control.type === "range" || !control.name) return;
        coeffs[control.name] = control.value;
      });
      return coeffs;
    }
    function showFamily(id, values) {
      const family = familyOf(id);
      kindSelect.value = id;
      setRich(host.querySelector("#alg-formula"), family.formula);
      fillFields(host.querySelector("#alg-coeffs"), family.fields, values);
    }
    function showG(id, values) {
      form.elements.gKind.value = id || "";
      const family = gFamily(id);
      const formula = host.querySelector("#alg-gformula");
      if (!family) {
        formula.hidden = true;
        host.querySelector("#alg-gcoeffs").replaceChildren();
        return;
      }
      formula.hidden = false;
      setRich(formula, family.formula);
      fillFields(host.querySelector("#alg-gcoeffs"), family.fields, values);
    }
    function setWindow(xmin, xmax) {
      const key = xmin + "," + xmax;
      const known = [...windowSelect.options].some((option) => option.value === key);
      const custom = host.querySelector("#alg-window-custom");
      if (known) {
        windowSelect.value = key;
        custom.hidden = true;
      } else {
        windowSelect.value = "custom";
        custom.hidden = false;
        form.elements.xmin.value = xmin;
        form.elements.xmax.value = xmax;
      }
    }
    function setTangent(value) {
      const mode = form.elements.tangentMode;
      const custom = host.querySelector("#alg-tangent-custom");
      const known = value === "" || value === "0" || value === "1" || value === "2" || value === "-1";
      if (known) {
        mode.value = value || "";
        custom.hidden = true;
      } else {
        mode.value = "custom";
        custom.hidden = false;
        form.elements.tangent.value = value;
      }
    }
    const chips = host.querySelector("#alg-presets");
    A().presets.forEach((preset) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn tiny ghost";
      button.dataset.id = preset.id;
      button.textContent = preset.label;
      button.addEventListener("click", () => open(preset));
      chips.append(button);
    });
    let timer = 0;
    let applying = false;
    let lastFacts = null;
    let ghostFn = null;
    const algLegend = host.querySelector("#alg-legend");
    const algLegendDefault = algLegend.textContent;
    function rememberAlgebra() {
      if (!form.elements.compare.checked) return;
      try {
        const expr = A().buildExpr(kindSelect.value, readFields(host.querySelector("#alg-coeffs")));
        ghostFn = A().compile(A().parse(expr));
      } catch (err) { /* 对照保留上一张能算的图象 */ }
    }
    function factText(steps, prefix, index) {
      const step = steps.find((item) => item.title.indexOf(prefix) === 0);
      if (!step) return "不画";
      const texts = (step.paras || []).filter((para) => para.t === "text");
      return (texts[index] || texts[0] || { v: "不画" }).v;
    }
    function paintFacts(steps) {
      const facts = [
        ["零点", factText(steps, "零点", 0)],
        ["极值", factText(steps, "极值", 1)],
        ["切线", factText(steps, "切线", 0)],
      ];
      const dl = host.querySelector("#alg-facts");
      dl.replaceChildren();
      facts.forEach((pair) => {
        const dt = document.createElement("dt");
        dt.textContent = pair[0];
        const dd = document.createElement("dd");
        setRich(dd, pair[1]);
        if (lastFacts && lastFacts[pair[0]] !== pair[1]) dd.classList.add("changed");
        dl.append(dt, dd);
      });
      lastFacts = { 零点: facts[0][1], 极值: facts[1][1], 切线: facts[2][1] };
    }
    function clearPreset() {
      chips.querySelectorAll("button").forEach((button) => button.removeAttribute("aria-pressed"));
    }
    function refresh() {
      const [xminRaw, xmaxRaw] = windowSelect.value === "custom"
        ? [form.elements.xmin.value, form.elements.xmax.value]
        : windowSelect.value.split(",");
      const tangent = form.elements.tangentMode.value === "custom"
        ? form.elements.tangent.value.trim()
        : form.elements.tangentMode.value;
      try {
        const expr = A().buildExpr(kindSelect.value, readFields(host.querySelector("#alg-coeffs")));
        const gKind = form.elements.gKind.value;
        const gExpr = gKind ? A().buildExpr(gKind, readFields(host.querySelector("#alg-gcoeffs"))) : "";
        const model = A().study(expr, {
          xmin: Number(xminRaw),
          xmax: Number(xmaxRaw),
          tangent: tangent,
        });
        const gfn = gExpr && gExpr !== "0" ? A().compile(A().parse(gExpr)) : null;
        const showGhost = form.elements.compare.checked && ghostFn;
        A().draw(canvas, model, { gfn: gfn, shade: form.elements.shade.value, ghostFn: showGhost ? ghostFn : null });
        algLegend.textContent = algLegendDefault + (showGhost ? " 浅色虚线是参数变动前的图象。" : "");
        const written = A().stepsOf(model, form.elements.shade.value);
        paintFacts(written);
        renderSteps(host.querySelector("#alg-steps"), written);
        err.hidden = true;
      } catch (error) {
        err.hidden = false;
        err.textContent = error.message || "这个函数没有画出来";
        A().draw(canvas, null);
        host.querySelector("#alg-facts").replaceChildren();
        host.querySelector("#alg-steps").replaceChildren();
        lastFacts = null;
      }
    }
    function open(preset) {
      if (typeof preset === "string") preset = A().presets.find((item) => item.id === preset);
      if (!preset) return;
      applying = true;
      lastFacts = null;
      ghostFn = null;
      showFamily(preset.kind, preset.coeffs);
      showG(preset.gKind || "", preset.gCoeffs || null);
      setWindow(preset.xmin || "-5", preset.xmax || "5");
      setTangent(preset.tangent || "");
      form.elements.shade.value = preset.shade || "";
      chips.querySelectorAll("button").forEach((button) => {
        if (button.dataset.id === preset.id) button.setAttribute("aria-pressed", "true");
        else button.removeAttribute("aria-pressed");
      });
      refresh();
      applying = false;
    }
    kindSelect.addEventListener("change", () => {
      lastFacts = null;
      ghostFn = null;
      showFamily(kindSelect.value, null);
    });
    form.elements.gKind.addEventListener("change", () => showG(form.elements.gKind.value, null));
    windowSelect.addEventListener("change", () => {
      host.querySelector("#alg-window-custom").hidden = windowSelect.value !== "custom";
    });
    form.elements.tangentMode.addEventListener("change", () => {
      host.querySelector("#alg-tangent-custom").hidden = form.elements.tangentMode.value !== "custom";
    });
    form.addEventListener("input", (event) => {
      if (event.target && event.target.name === "compare") {
        if (event.target.checked) rememberAlgebra();
        else ghostFn = null;
      }
      const keepPreset = event.target && event.target.name === "compare";
      if (!applying && !keepPreset) clearPreset();
      clearTimeout(timer);
      timer = setTimeout(refresh, 40);
    });
    form.addEventListener("change", (event) => {
      if (event.target && event.target.type === "range") return;
      if (!applying) clearPreset();
      refresh();
    });
    host.querySelector("#alg-save").addEventListener("click", () => {
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = "函数图象.png";
      link.click();
    });
    open(A().presets[0]);
    return {
      open: open,
      redraw: refresh,
    };
  }

  function exprNum(raw) {
    if (typeof raw === "number") return raw;
    return M().parseExpr(String(raw));
  }

  function figureKind(item) {
    if (item.conic && PRESETS[item.conic]) return "conic";
    if (item.algebra && window.ChuanAlgebra.presets.some((preset) => preset.id === item.algebra)) return "algebra";
    if (item.solid) return "solid";
    if (item.board) return "board";
    return "";
  }

  function figureLegend(item, kind) {
    if (item.figureNote) return item.figureNote;
    if (kind === "conic") return "红点是焦点，蓝点是顶点。这一步加粗的是要看的点、线。另一条斜率用淡红虚线。";
    if (kind === "algebra") return "蓝线是函数。绿线是导数。红点是极值，蓝点是零点，金色虚线标出横坐标。";
    if (kind === "board" && item.board && item.board.kind === "vector") return "深蓝箭头从起点画到终点。红箭头是运算结果，夹角标在箭头之间。";
    if (kind === "board" && item.board && item.board.kind === "bars") return "条形高度是 aₙ 或 Sₙ，数值标在条上。红色是这一步要看的项。";
    if (kind === "board" && item.board && item.board.kind === "triangle") return "实线是三角形的边。金色虚线是辅助线。边长和角度标在图上。";
    if (kind === "board" && item.board && item.board.kind === "prob") return "上面是分布列，下面的条形和表里是同一组概率。红色是这一步用到的取值。";
    return "按住图形可以拖动旋转。";
  }

  function buildConicState(preset, view) {
    const v = preset.values;
    const input = { type: v.type, line: { mode: "none" } };
    if (v.type === "circle") {
      input.cx = exprNum(v.cx || 0);
      input.cy = exprNum(v.cy || 0);
      input.r = exprNum(v.r);
    } else if (v.type === "parabola") {
      input.opening = v.opening || "right";
      input.p = exprNum(v.p);
    } else {
      input.axis = v.axis || "x";
      input.a2 = exprNum(v.a2);
      input.b2 = exprNum(v.b2);
    }
    const spec = view && Object.prototype.hasOwnProperty.call(view, "line") ? view.line : "preset";
    let altFrame = null;
    let lineLabel = "";
    if (spec === "none") input.line = { mode: "none" };
    else if (spec && spec.mode === "vertical") input.line = { mode: "vertical", x: exprNum(spec.x) };
    else if (spec && spec.mode === "slope") input.line = { mode: "slope", k: exprNum(spec.k), m: exprNum(spec.m) };
    else {
      const mode = spec && (spec.mode === "area" || spec.mode === "chord" || spec.mode === "point")
        ? spec.mode
        : (v.lineMode || "none");
      if (mode === "none") input.line = { mode: "none" };
      else if (mode === "vertical") input.line = { mode: "vertical", x: exprNum(v.vx || 0) };
      else if (mode === "slope") input.line = { mode: "slope", k: exprNum(v.k || 0), m: exprNum(v.m || 0) };
      else if (mode === "point" || mode === "area" || mode === "chord") {
        const x0 = exprNum(v.x0 || 0);
        const y0 = exprNum(v.y0 || 0);
        if (mode === "point") {
          const k = exprNum(v.k || 0);
          input.line = { mode: "slope", k: k, m: y0 - k * x0 };
        } else {
          const solved = M().solveK(input, x0, y0, exprNum(v.target), mode === "chord" ? "chord" : "area");
          if (!solved.roots.length) throw new Error("没有找到满足条件的斜率");
          let pick = solved.roots.findIndex((k) => k >= 0);
          if (pick < 0) pick = 0;
          const k = solved.roots[pick];
          input.line = { mode: "slope", k: k, m: y0 - k * x0 };
          if (view && view.alt && solved.roots.length > 1) {
            const other = solved.roots[pick === 0 ? 1 : 0];
            altFrame = { mode: "slope", k: other, m: y0 - other * x0 };
          }
          if (solved.roots.length > 1) lineLabel = "k = " + M().plainNum(k);
        }
      }
    }
    const explained = M().explain(input);
    if (explained.hit && explained.hit.points) {
      ["A", "B"].forEach((name, i) => {
        const point = explained.hit.points[i];
        if (point && !point.name) point.name = name;
      });
    }
    const full = {
      foci: true, directrix: true, asymptote: true, vertices: true,
      triangle: true, line: true, chord: true, points: true,
    };
    const quiet = {
      foci: true, directrix: false, asymptote: false, vertices: true,
      triangle: false, line: true, chord: true, points: true,
    };
    const show = Object.assign({}, view && view.show ? quiet : full);
    if (!view || !view.show) Object.assign(show, preset.checks || {});
    if (view && view.show) Object.assign(show, view.show);
    if (spec === "none") {
      show.line = false;
      show.chord = false;
      show.points = false;
      show.triangle = false;
    }
    const markSource = view && Object.prototype.hasOwnProperty.call(view, "marks")
      ? view.marks
      : ((preset && preset.marks) || []);
    const labelAsymptotes = view && Object.prototype.hasOwnProperty.call(view, "labelAsymptotes")
      ? !!view.labelAsymptotes
      : !!(preset && preset.asymptoteLabels);
    return {
      curve: explained.curve,
      prop: explained.prop,
      hit: spec === "none" ? null : explained.hit,
      show: show,
      altFrame: altFrame,
      lineLabel: lineLabel,
      highlight: view && view.highlight,
      marks: (markSource || []).map((p) => ({
        x: exprNum(p.x),
        y: exprNum(p.y),
        name: p.name || "",
        color: p.color,
        dx: p.dx,
        dy: p.dy,
      })),
      labelAsymptotes: labelAsymptotes && show.asymptote !== false,
    };
  }

  function drawAlgebraBoard(canvas, preset, view) {
    const A = window.ChuanAlgebra;
    const expr = A.buildExpr(preset.kind, preset.coeffs);
    const xmin = view && view.xmin != null ? Number(view.xmin) : Number(preset.xmin);
    const xmax = view && view.xmax != null ? Number(view.xmax) : Number(preset.xmax);
    const tangent = view && view.tangent != null ? view.tangent : (preset.tangent || "");
    const model = A.study(expr, { xmin: xmin, xmax: xmax, tangent: tangent });
    const extra = { shade: view && view.shade != null ? view.shade : (preset.shade || "") };
    if (view && view.g === "deriv") extra.gfn = model.dfn;
    if (view) {
      ["showZeros", "showExtrema", "showTangent", "highlight", "guideX", "yAbs", "extremumKind", "marks", "band"].forEach((key) => {
        if (view[key] != null) extra[key] = view[key];
      });
    }
    A.draw(canvas, model, extra);
  }

  function solidGraph(item, view) {
    const raw = (view && view.scene) || item.solid;
    if (!raw) return null;
    const parts = String(raw).split("/");
    const sceneId = parts[0];
    const proofId = parts[1] || "";
    const scene = window.ChuanSolid.catalog.find((entry) => entry.id === sceneId);
    if (!scene) return null;
    const proof = scene.proofs.find((entry) => entry.id === proofId) || scene.proofs[0];
    const bag = {};
    (scene.fields || []).forEach((field) => { bag[field.key] = field.value; });
    Object.assign(bag, item.solidKnown || {}, (view && view.known) || {});
    const stepIndex = view && view.solidStep != null ? view.solidStep : 0;
    const offsetBalls = !!((view && view.offsetBalls) || item.solidBalls === "offset");
    return window.ChuanSolid.build(sceneId, proof.id, stepIndex, { known: { [sceneId]: bag }, offsetBalls });
  }

  function mountPapers(host) {
    const bank = window.ChuanPapers;
    const typeName = { single: "单选", multi: "多选", blank: "填空", written: "解答" };
    host.innerHTML = `
      <p class="eyebrow">新高考Ⅱ卷 · 选择、填空、解答</p>
      <h2>近年真题</h2>
      <p class="lead">收的是核对过题干的题，过程按人教 A 版重写。2025 年起四川用新高考Ⅱ卷，重庆、云南、贵州、陕西、广西、东北和西北省份同一张卷。依赖原图或频率直方图的题没有放进来。新高考Ⅰ卷、北京卷、上海卷没有整卷录入。</p>
      <div class="filter-row">
        <label class="field">年份
          <select id="paper-year"></select>
        </label>
        <label class="field">题型
          <select id="paper-type">
            <option value="all">全部题型</option>
            <option value="single">单选</option>
            <option value="multi">多选</option>
            <option value="blank">填空</option>
            <option value="written">解答</option>
          </select>
        </label>
        <label class="field">搜索题干
          <input id="paper-q" placeholder="例如 椭圆、导数、复数">
        </label>
      </div>
      <div class="bank">
        <div class="qlist" id="paper-list"></div>
        <article class="card" id="paper-detail"></article>
      </div>`;
    const years = ["all"].concat(bank.papers.map((paper) => String(paper.year)).filter((year, index, all) => all.indexOf(year) === index));
    let year = "all";
    let type = "all";
    let query = "";
    let current = bank.items[0].id;
    let reveal = false;
    let solutionOpen = false;
    let solutionFor = "";
    let player = null;
    function closePlayer() {
      if (!player) return;
      player.destroy();
      player = null;
    }
    const yearSelect = host.querySelector("#paper-year");
    const typeSelect = host.querySelector("#paper-type");
    years.forEach((id) => {
      const option = document.createElement("option");
      option.value = id;
      option.textContent = id === "all" ? "全部年份" : id + " 年";
      yearSelect.append(option);
    });
    function syncFilters() {
      yearSelect.value = year;
      typeSelect.value = type;
    }
    function filtered() {
      const q = query.trim();
      return bank.items.filter((item) => {
        const paper = bank.papers.find((row) => row.id === item.paper);
        if (year !== "all" && String(paper.year) !== year) return false;
        if (type !== "all" && item.type !== type) return false;
        if (q && (item.stem + item.topic).indexOf(q) < 0) return false;
        return true;
      });
    }
    function paint() {
      const rows = filtered();
      const list = host.querySelector("#paper-list");
      list.replaceChildren();
      if (!rows.some((item) => item.id === current) && rows[0]) {
        current = rows[0].id;
        solutionOpen = false;
      }
      rows.forEach((item) => {
        const paper = bank.papers.find((row) => row.id === item.paper);
        const button = document.createElement("button");
        button.type = "button";
        button.className = "q-item";
        if (item.id === current) {
          button.setAttribute("aria-current", "true");
          if (reveal) button.scrollIntoView({ block: "nearest" });
        }
        const title = document.createElement("strong");
        title.textContent = paper.year + " · " + typeName[item.type] + (item.no ? " · 第 " + item.no + " 题" : "") + " · " + item.topic;
        const preview = document.createElement("span");
        setRich(preview, item.stem.length > 42 ? item.stem.slice(0, 42) + "…" : item.stem);
        button.append(title, preview);
        button.addEventListener("click", () => {
          if (item.id !== current) solutionOpen = false;
          current = item.id;
          paint();
        });
        list.append(button);
      });
      if (!rows.length) {
        const empty = document.createElement("p");
        empty.className = "muted";
        empty.textContent = "这一档还没有收录。";
        list.append(empty);
      }
      reveal = false;
      paintDetail(rows.find((item) => item.id === current));
    }
    function paintDetail(item) {
      closePlayer();
      const detail = host.querySelector("#paper-detail");
      detail.replaceChildren();
      if (!item) {
        const p = document.createElement("p");
        p.className = "muted";
        p.textContent = "换一个年份或题型。";
        detail.append(p);
        return;
      }
      const paper = bank.papers.find((row) => row.id === item.paper);
      const tags = document.createElement("div");
      tags.className = "tags";
      [paper.year + " " + paper.name, typeName[item.type] + " " + item.score + " 分", item.topic].forEach((label) => {
        const tag = document.createElement("span");
        tag.className = "tag";
        tag.textContent = label;
        tags.append(tag);
      });
      const where = document.createElement("p");
      where.className = "muted";
      where.textContent = "适用：" + paper.provinces;
      const stem = document.createElement("p");
      setRich(stem, item.stem);
      detail.append(tags, where, stem);
      if (item.id !== solutionFor) {
        solutionOpen = false;
        solutionFor = item.id;
      }
      if (item.options) {
        item.options.forEach((option, index) => {
          const letter = "ABCD"[index];
          const wording = typeof option === "string" ? option : option.text;
          const block = document.createElement("div");
          block.className = "opt-block";
          const row = document.createElement("p");
          row.className = "opt" + (solutionOpen && item.answer.indexOf(letter) >= 0 ? " hit" : "");
          setRich(row, letter + ". " + wording);
          const fig = solutionOpen && item.optionFigs ? item.optionFigs[index] : null;
          if (fig) {
            const verdict = document.createElement("span");
            verdict.className = "verdict " + (fig.verdict === "对" ? "ok" : "bad");
            verdict.textContent = fig.verdict;
            row.append(verdict);
          }
          block.append(row);
          if (fig) {
            const canvas = document.createElement("canvas");
            canvas.className = "board opt-fig";
            canvas.setAttribute("aria-label", letter + " 选项的图");
            const cap = document.createElement("p");
            cap.className = "opt-cap ink-" + (fig.ink || (fig.verdict === "对" ? "navy" : "red"));
            cap.textContent = fig.caption;
            block.append(canvas, cap);
            requestAnimationFrame(() => {
              if (!canvas.isConnected) return;
              window.ChuanBoard.draw(canvas, fig.board, fig.view || null);
              requestAnimationFrame(() => {
                if (canvas.isConnected) window.ChuanBoard.draw(canvas, fig.board, fig.view || null);
              });
            });
          }
          detail.append(block);
        });
      }
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = solutionOpen ? "btn ghost" : "btn";
      toggle.textContent = solutionOpen ? "先做再看" : "查看答案与解析";
      toggle.addEventListener("click", () => {
        solutionOpen = !solutionOpen;
        paintDetail(item);
      });
      detail.append(toggle);
      if (!solutionOpen) return;
      const ans = document.createElement("div");
      ans.className = "answer";
      setRich(ans, "答案 " + item.answer);
      detail.append(ans);
      const actions = document.createElement("div");
      actions.className = "row";
      if (item.conic) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn tiny ghost";
        button.dataset.preset = item.conic;
        button.textContent = "在圆锥曲线里看这张图";
        actions.append(button);
      }
      if (item.algebra) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn tiny ghost";
        button.dataset.algebra = item.algebra;
        button.textContent = "在坐标系里看这个函数";
        actions.append(button);
      }
      if (item.solid) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn tiny ghost";
        button.dataset.solid = item.solid;
        if (item.solidKnown) button.dataset.solidKnown = JSON.stringify(item.solidKnown);
        button.textContent = "在立体几何里看这个模型";
        actions.append(button);
      }
      const kind = figureKind(item);
      const steps = document.createElement("div");
      if (!kind) {
        if (actions.childElementCount) detail.append(actions);
        detail.append(steps);
        renderSteps(steps, item.steps, { folded: true });
        return;
      }
      const lab = document.createElement("div");
      lab.className = "solution-lab";
      steps.className = "solution-steps";
      item.steps.forEach((step, index) => {
        const body = document.createElement("div");
        const title = document.createElement("h3");
        title.textContent = step.title;
        body.append(title);
        renderParas(body, step.paras);
        const num = document.createElement("div");
        num.className = "num";
        num.textContent = String(index + 1);
        const wrap = document.createElement("button");
        wrap.type = "button";
        wrap.className = "step";
        wrap.dataset.step = String(index);
        wrap.append(num, body);
        steps.append(wrap);
      });
      const fig = document.createElement("aside");
      fig.className = "solution-figure";
      const stageTitle = document.createElement("h3");
      stageTitle.className = "stage-title";
      const card = document.createElement("div");
      card.className = "figure-card";
      const canvas = document.createElement("canvas");
      canvas.className = "board embed" + (kind === "solid" ? " spin" : "");
      canvas.setAttribute("aria-label", kind === "solid" ? "这一步的立体图形" : "这一步的图形");
      card.append(canvas);
      const legend = document.createElement("p");
      legend.className = "legend";
      legend.textContent = figureLegend(item, kind);
      const bar = document.createElement("div");
      bar.className = "row";
      const prev = document.createElement("button");
      prev.type = "button";
      prev.className = "btn ghost";
      prev.textContent = "上一步";
      const play = document.createElement("button");
      play.type = "button";
      play.className = "btn";
      play.textContent = "播放";
      const next = document.createElement("button");
      next.type = "button";
      next.className = "btn ghost";
      next.textContent = "下一步";
      bar.append(prev, play, next);
      let motionBtn = null;
      if (item.motion && item.conic) {
        motionBtn = document.createElement("button");
        motionBtn.type = "button";
        motionBtn.className = "btn ghost";
        motionBtn.dataset.motion = "1";
        motionBtn.textContent = "连续运动";
        bar.append(motionBtn);
      }
      const readout = document.createElement("p");
      readout.className = "motion-readout";
      readout.hidden = true;
      const meta = document.createElement("p");
      meta.className = "muted fig-meta";
      const error = document.createElement("p");
      error.className = "error";
      error.hidden = true;
      fig.append(stageTitle, card, legend, bar, readout, meta, error);
      if (actions.childElementCount) fig.append(actions);
      lab.append(steps, fig);
      detail.append(lab);

      const preset = kind === "conic"
        ? PRESETS[item.conic]
        : kind === "algebra"
          ? window.ChuanAlgebra.presets.find((entry) => entry.id === item.algebra)
          : null;
      const viewer = kind === "conic"
        ? window.ChuanFigure.mount(canvas)
        : kind === "solid"
          ? window.ChuanSolid.mount(canvas)
          : null;
      if (viewer && viewer.setMode) viewer.setMode("orbit");
      const nodes = [...steps.querySelectorAll("[data-step]")];
      let index = 0;
      let timer = 0;
      let guard = 0;
      let seen = false;
      let motionOn = false;
      let motionRaf = 0;
      function stopMotion() {
        motionOn = false;
        if (motionRaf) cancelAnimationFrame(motionRaf);
        motionRaf = 0;
        if (motionBtn) motionBtn.textContent = "连续运动";
        readout.hidden = true;
      }
      function drawLineMotion(seconds, trail) {
        const lo = Math.sqrt(0.5);
        const hi = 2.2;
        const phase = (seconds % 9) / 9;
        const k = phase < 0.5
          ? -hi + (hi - lo) * (phase / 0.5)
          : lo + (hi - lo) * ((phase - 0.5) / 0.5);
        if (!trail.length || Math.abs(k - trail[trail.length - 1]) > 0.16) {
          trail.push(k);
          if (trail.length > 18) trail.shift();
        }
        const state = buildConicState(preset, {
          line: { mode: "slope", k: k, m: -2 },
          show: { foci: false, vertices: true, directrix: false, asymptote: false, triangle: false, line: true, chord: true, points: true },
        });
        state.trails = trail.slice(0, -1).map((kk) => ({ mode: "slope", k: kk, m: -2 }));
        const target = Math.sqrt(1.5);
        let note = "k = " + formatSlide(k);
        if (Math.abs(Math.abs(k) - target) < 0.045) {
          note = (k > 0 ? "k = √6/2" : "k = −√6/2") + "，|AB| = √5，面积 = √2";
        } else if (state.hit && state.hit.chord != null) {
          note += "，|AB| = " + formatSlide(state.hit.chord) + "，面积 = " + formatSlide(state.hit.area);
        }
        state.motionNote = note;
        viewer.set(state);
        return note;
      }
      function drawSeqMotion(seconds) {
        const seq = [
          { from: { x: 5, y: 4, name: "P₁", label: "(5, 4)" }, to: { x: -3, y: 0, name: "Q₁", label: "(−3, 0)" }, next: { x: 3, y: 0, name: "P₂", label: "(3, 0)" }, line: "y=½x+3/2" },
          { from: { x: 3, y: 0, name: "P₂", label: "(3, 0)" }, to: { x: -5, y: -4, name: "Q₂", label: "(−5, −4)" }, next: { x: 5, y: -4, name: "P₃", label: "(5, −4)" }, line: "y=½x−3/2" },
        ];
        const stepDur = 3.4;
        const local = seconds % (seq.length * stepDur);
        const at = Math.min(seq.length - 1, Math.floor(local / stepDur));
        const u = (local - at * stepDur) / stepDur;
        const polys = [];
        const marks = [];
        function dot(p, color) {
          marks.push({ x: p.x, y: p.y, name: p.name + p.label, color: color });
        }
        for (let i = 0; i < at; i += 1) {
          const done = seq[i];
          polys.push({ points: [done.from, done.to], color: "rgba(30,58,95,0.38)", width: 1.4, dash: [5, 4] });
          polys.push({ points: [done.to, done.next], color: "rgba(30,58,95,0.38)", width: 1.4, dash: [5, 4] });
          dot(done.from, "#1e3a5f");
          dot(done.to, "#8a6a32");
          dot(done.next, "#9c2b2b");
        }
        const cur = seq[at];
        function mix(a, b, t) { return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; }
        let note;
        if (u < 0.55) {
          const t = u / 0.55;
          const moving = mix(cur.from, cur.to, t);
          polys.push({ points: [cur.from, moving], color: "#9c2b2b", width: 2.3 });
          dot(cur.from, "#1e3a5f");
          marks.push({ x: moving.x, y: moving.y, name: "", color: "#9c2b2b" });
          note = t > 0.94 ? cur.to.name + cur.to.label : cur.from.name + cur.from.label + "，" + cur.line;
        } else {
          const t = (u - 0.55) / 0.45;
          const moving = mix(cur.to, cur.next, t);
          polys.push({ points: [cur.from, cur.to], color: "rgba(30,58,95,0.38)", width: 1.4, dash: [5, 4] });
          polys.push({ points: [cur.to, moving], color: "#9c2b2b", width: 2.3 });
          dot(cur.from, "#1e3a5f");
          dot(cur.to, "#8a6a32");
          marks.push({ x: moving.x, y: moving.y, name: "", color: "#9c2b2b" });
          note = t > 0.94 ? cur.next.name + cur.next.label : "关于 y 轴对称到 " + cur.next.name + cur.next.label;
        }
        const state = buildConicState(preset, {
          line: "none",
          show: { foci: false, vertices: false, directrix: false, asymptote: true, triangle: false, line: false, chord: false, points: false },
          labelAsymptotes: false,
          marks: [],
        });
        state.marks = marks;
        state.polys = polys;
        state.motionNote = note;
        viewer.set(state);
        return note;
      }

      function draw(view) {
        try {
          if (kind === "conic") viewer.set(buildConicState(preset, view || null));
          else if (kind === "algebra") drawAlgebraBoard(canvas, preset, view || null);
          else if (kind === "board") window.ChuanBoard.draw(canvas, item.board, view || null);
          else if (kind === "solid") {
            const graph = solidGraph(item, view || null);
            if (graph) viewer.setGraph(graph, !seen);
            seen = true;
          }
          error.hidden = true;
        } catch (err) {
          error.hidden = false;
          error.textContent = err.message || "这张图没有画出来";
        }
      }
      function paintStep(scroll) {
        nodes.forEach((node, i) => {
          if (i === index) {
            node.classList.add("is-current");
            node.setAttribute("aria-current", "step");
          } else {
            node.classList.remove("is-current");
            node.removeAttribute("aria-current");
          }
        });
        const step = item.steps[index];
        stageTitle.textContent = step.title;
        meta.textContent = "第 " + (index + 1) + " / " + item.steps.length + " 步";
        draw(step.view);
        if (scroll && nodes[index]) {
          guard = performance.now() + 700;
          nodes[index].scrollIntoView({ block: "nearest" });
        }
      }
      function go(nextIndex, scroll) {
        stopMotion();
        const count = item.steps.length;
        index = (nextIndex + count) % count;
        paintStep(scroll);
      }
      function pause() {
        clearInterval(timer);
        timer = 0;
        play.textContent = "播放";
      }
      nodes.forEach((node) => {
        node.addEventListener("click", () => go(Number(node.dataset.step), false));
      });
      prev.addEventListener("click", () => go(index - 1, true));
      next.addEventListener("click", () => go(index + 1, true));
      play.addEventListener("click", () => {
        if (timer) { pause(); return; }
        stopMotion();
        play.textContent = "暂停";
        timer = setInterval(() => go(index + 1, true), 2600);
      });
      if (motionBtn) {
        motionBtn.addEventListener("click", () => {
          if (motionOn) {
            stopMotion();
            paintStep(false);
            return;
          }
          pause();
          motionOn = true;
          motionBtn.textContent = "停止运动";
          readout.hidden = false;
          const trail = [];
          const t0 = performance.now();
          function frame(now) {
            if (!motionOn) return;
            try {
              const note = item.motion === "seq"
                ? drawSeqMotion((now - t0) / 1000)
                : drawLineMotion((now - t0) / 1000, trail);
              readout.textContent = note;
            } catch (err) {
              readout.textContent = err.message || "这一帧没有画出来";
            }
            motionRaf = requestAnimationFrame(frame);
          }
          motionRaf = requestAnimationFrame(frame);
        });
      }
      function onScroll() {
        if (timer || performance.now() < guard) return;
        const mid = window.innerHeight * 0.42;
        let best = -1;
        let bestD = Infinity;
        nodes.forEach((node, i) => {
          const rect = node.getBoundingClientRect();
          if (rect.bottom < 80 || rect.top > window.innerHeight - 24) return;
          const dist = Math.abs((rect.top + rect.bottom) / 2 - mid);
          if (dist < bestD) { bestD = dist; best = i; }
        });
        if (best >= 0 && best !== index) {
          guard = performance.now() + 140;
          go(best, false);
        }
      }
      guard = performance.now() + 500;
      window.addEventListener("scroll", onScroll, { passive: true });
      const observer = new ResizeObserver(() => { if (player) player.redraw(); });
      observer.observe(canvas);
      player = {
        pause: pause,
        redraw() { draw(item.steps[index].view); },
        destroy() {
          pause();
          stopMotion();
          window.removeEventListener("scroll", onScroll);
          observer.disconnect();
          if (viewer && viewer.destroy) viewer.destroy();
        },
      };
      paintStep(false);
      requestAnimationFrame(() => { if (player) player.redraw(); });
    }
    host.querySelector("#paper-q").addEventListener("input", (event) => {
      query = event.target.value;
      paint();
    });
    yearSelect.addEventListener("change", () => {
      year = yearSelect.value;
      paint();
    });
    typeSelect.addEventListener("change", () => {
      type = typeSelect.value;
      paint();
    });
    syncFilters();
    paint();
    return {
      open(id) {
        year = "all";
        type = "all";
        query = "";
        host.querySelector("#paper-q").value = "";
        current = id;
        solutionOpen = false;
        reveal = true;
        syncFilters();
        paint();
      },
      pause() { if (player) player.pause(); },
      redraw() { if (player) player.redraw(); },
    };
  }

  function mountVariant(host) {
    const topics = window.ChuanVariant.topics;
    let current = topics[0].id;
    let lessonPlayer = null;
    host.innerHTML = `
      <p class="eyebrow">变形专题 · 人教 A 版</p>
      <h2>先认出题目改了哪一步</h2>
      <p class="lead">左边六个专题。每题先看知识点和变形，再做已经收录的真题。标成例题的比较不是卷上的原题。真题打开后仍然先做再看。</p>
      <div class="lab">
        <div class="panel">
          <div class="topic-nav" id="variant-nav" role="group" aria-label="变形专题"></div>
        </div>
        <div id="variant-detail"></div>
      </div>`;

    function topic() { return topics.find((item) => item.id === current) || topics[0]; }

    function paintNav() {
      const nav = host.querySelector("#variant-nav");
      nav.replaceChildren();
      topics.forEach((item) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn ghost";
        button.textContent = item.title;
        if (item.id === current) button.setAttribute("aria-pressed", "true");
        button.addEventListener("click", () => {
          current = item.id;
          paint();
        });
        nav.append(button);
      });
    }

    function addJumps(row, items) {
      (items || []).forEach((item) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn tiny ghost";
        button.textContent = item.label;
        if (item.paper) button.dataset.paper = item.paper;
        if (item.preset) button.dataset.preset = item.preset;
        if (item.algebra) button.dataset.algebra = item.algebra;
        row.append(button);
      });
    }

    function mountLesson(item, lesson) {
      const lessonTitle = document.createElement("h3");
      lessonTitle.textContent = "变形怎么做";
      const lab = document.createElement("div");
      lab.className = "solution-lab";
      const stepsEl = document.createElement("div");
      stepsEl.className = "solution-steps";
      item.steps.forEach((step, index) => {
        const body = document.createElement("div");
        const title = document.createElement("h3");
        title.textContent = step.title;
        body.append(title);
        renderParas(body, step.paras);
        const num = document.createElement("div");
        num.className = "num";
        num.textContent = String(index + 1);
        const wrap = document.createElement("button");
        wrap.type = "button";
        wrap.className = "step";
        wrap.dataset.step = String(index);
        wrap.append(num, body);
        stepsEl.append(wrap);
      });
      const fig = document.createElement("aside");
      fig.className = "solution-figure";
      const stageTitle = document.createElement("h3");
      stageTitle.className = "stage-title";
      const card = document.createElement("div");
      card.className = "figure-card";
      const canvas = document.createElement("canvas");
      canvas.className = "board embed";
      canvas.setAttribute("aria-label", "这一步的图形");
      card.append(canvas);
      const legend = document.createElement("p");
      legend.className = "legend";
      const bar = document.createElement("div");
      bar.className = "row";
      const prev = document.createElement("button");
      prev.type = "button";
      prev.className = "btn ghost";
      prev.textContent = "上一步";
      const play = document.createElement("button");
      play.type = "button";
      play.className = "btn";
      play.textContent = "播放";
      const next = document.createElement("button");
      next.type = "button";
      next.className = "btn ghost";
      next.textContent = "下一步";
      bar.append(prev, play, next);
      const meta = document.createElement("p");
      meta.className = "muted fig-meta";
      const error = document.createElement("p");
      error.className = "error";
      error.hidden = true;
      fig.append(stageTitle, card, legend, bar, meta, error);
      lab.append(stepsEl, fig);
      lesson.append(lessonTitle, lab);

      let viewer = null;
      let viewerKind = "";
      let index = 0;
      let timer = 0;
      const nodes = [...stepsEl.querySelectorAll("[data-step]")];

      function ensureViewer(kind) {
        if (kind === viewerKind && (kind !== "conic" || viewer)) return;
        if (viewer) {
          viewer.destroy();
          viewer = null;
        }
        viewerKind = kind;
        if (kind === "conic") viewer = window.ChuanFigure.mount(canvas);
      }
      function draw(step) {
        const view = step.view || {};
        try {
          if (view.algebra) {
            ensureViewer("algebra");
            const preset = window.ChuanAlgebra.presets.find((entry) => entry.id === view.algebra);
            if (!preset) throw new Error("没有这张函数图");
            drawAlgebraBoard(canvas, preset, view);
          } else if (view.preset) {
            ensureViewer("conic");
            const preset = PRESETS[view.preset];
            if (!preset) throw new Error("没有这张圆锥曲线");
            viewer.set(buildConicState(preset, view));
          }
          legend.textContent = view.legend || "";
          error.hidden = true;
        } catch (err) {
          error.hidden = false;
          error.textContent = err.message || "这张图没有画出来";
        }
      }
      function paintStep(scroll) {
        nodes.forEach((node, i) => {
          if (i === index) {
            node.classList.add("is-current");
            node.setAttribute("aria-current", "step");
          } else {
            node.classList.remove("is-current");
            node.removeAttribute("aria-current");
          }
        });
        const step = item.steps[index];
        stageTitle.textContent = step.title;
        meta.textContent = "第 " + (index + 1) + " / " + item.steps.length + " 步";
        draw(step);
        if (scroll && nodes[index]) nodes[index].scrollIntoView({ block: "nearest" });
      }
      function pause() {
        clearInterval(timer);
        timer = 0;
        play.textContent = "播放";
      }
      function go(nextIndex, scroll) {
        index = (nextIndex + item.steps.length) % item.steps.length;
        paintStep(scroll);
      }
      nodes.forEach((node) => {
        node.addEventListener("click", () => go(Number(node.dataset.step), false));
      });
      prev.addEventListener("click", () => go(index - 1, true));
      next.addEventListener("click", () => go(index + 1, true));
      play.addEventListener("click", () => {
        if (timer) { pause(); return; }
        play.textContent = "暂停";
        timer = setInterval(() => go(index + 1, true), 2600);
      });
      const observer = new ResizeObserver(() => { if (lessonPlayer) lessonPlayer.redraw(); });
      observer.observe(canvas);
      paintStep(false);
      requestAnimationFrame(() => draw(item.steps[index]));
      return {
        pause: pause,
        redraw() { draw(item.steps[index]); },
        destroy() {
          pause();
          observer.disconnect();
          if (viewer && viewer.destroy) viewer.destroy();
        },
      };
    }

    function paint() {
      if (lessonPlayer) {
        lessonPlayer.destroy();
        lessonPlayer = null;
      }
      paintNav();
      const item = topic();
      const detail = host.querySelector("#variant-detail");
      detail.replaceChildren();
      const chapter = document.createElement("p");
      chapter.className = "eyebrow";
      chapter.textContent = item.chapter;
      const title = document.createElement("h2");
      title.textContent = item.title;
      const know = document.createElement("section");
      know.className = "topic-block";
      const knowTitle = document.createElement("h3");
      knowTitle.textContent = "知识点";
      const point = document.createElement("p");
      setRich(point, item.point);
      const twist = document.createElement("p");
      setRich(twist, item.twist);
      const list = document.createElement("ul");
      list.className = "miss";
      item.misses.forEach((line) => {
        const li = document.createElement("li");
        setRich(li, line);
        list.append(li);
      });
      know.append(knowTitle, point, twist, list);
      const lesson = document.createElement("section");
      lesson.className = "topic-block";
      lessonPlayer = mountLesson(item, lesson);
      const train = document.createElement("section");
      train.className = "topic-block";
      const trainTitle = document.createElement("h3");
      trainTitle.textContent = "真题训练";
      const trainNote = document.createElement("p");
      trainNote.className = "muted";
      trainNote.textContent = "点进去只看到题干。做完再打开答案。";
      const drills = document.createElement("div");
      drills.className = "row";
      addJumps(drills, item.drills);
      const jumps = document.createElement("div");
      jumps.className = "row";
      addJumps(jumps, item.jumps);
      train.append(trainTitle, trainNote, drills, jumps);
      detail.append(chapter, title, know, lesson, train);
    }

    paint();
    return {
      pause() { if (lessonPlayer) lessonPlayer.pause(); },
      redraw() { if (lessonPlayer) lessonPlayer.redraw(); },
    };
  }

  function mountImport(host) {
    const typeName = { single: "单选", multi: "多选", blank: "填空", written: "解答" };
    const STORE = "chuan-math-import-v1";
    let paper = null;
    let current = "";
    let query = "";
    let player = null;
    host.innerHTML = `
      <p class="eyebrow">整卷导入 · 川考试卷包</p>
      <h2>导入转换后的试卷</h2>
      <p class="lead">先在网页外面，把整卷、答案和书面解析交给免费模型，并贴上转换提示词。模型写成川考试卷包之后，再把文件传到下面。页面不调用模型。文件只留在这台浏览器里。</p>
      <div class="card drop" id="import-drop">
        <p>把文件拖到这里，或选择文件。</p>
        <p class="format-line"><span class="tag">支持</span>.json，以及内容为川考试卷包的 .md、.markdown、.txt。</p>
        <p class="format-line"><span class="tag">不支持</span>直接上传 PDF、扫描件和图片。这些要先在网页外转成文字，再用转换提示词整理成川考试卷包。</p>
        <div class="row">
          <label class="btn" for="import-file">选择文件</label>
          <button type="button" class="btn ghost" id="import-sample">导入样例</button>
          <button type="button" class="btn ghost" id="import-copy">复制转换提示词</button>
          <button type="button" class="btn ghost" id="import-clear" disabled>清除这卷</button>
        </div>
        <input class="file-input" id="import-file" type="file" accept=".json,.md,.markdown,.txt,application/json,text/markdown,text/plain">
        <p class="muted" id="import-status">还没有导入。</p>
        <p class="error" id="import-error" hidden></p>
        <textarea id="import-prompt" hidden readonly></textarea>
        <details class="format-note">
          <summary>格式要点</summary>
          <ul>
            <li>格式名是川考试卷包，<code>format</code> 为 chuankao-paper，<code>version</code> 为 1。</li>
            <li>每一题要有题号、题型、题干、答案和分步解析。选择题再写选项。</li>
            <li>图形只接受一种：board（vector、bars、triangle、prob、plot）、conic、algebra 或 solid。</li>
            <li>参数不确定就写「待核对」。页面不猜测，只显示文字解析。</li>
            <li>说明在 docs/川考试卷包.md，提示词在 prompts/试卷转换提示词.md。</li>
          </ul>
        </details>
      </div>
      <div id="import-bank" hidden>
        <h3 class="paper-title" id="import-title"></h3>
        <p class="muted" id="import-source" hidden></p>
        <label class="field import-search">搜索题干
          <input id="import-q" placeholder="题干、题号或知识点">
        </label>
        <div class="bank">
          <div class="qlist" id="import-list"></div>
          <article class="card" id="import-detail"></article>
        </div>
      </div>`;

    function showError(message) {
      const node = host.querySelector("#import-error");
      node.hidden = false;
      node.textContent = message;
    }
    function hideError() {
      const node = host.querySelector("#import-error");
      node.hidden = true;
      node.textContent = "";
    }
    function closePlayer() {
      if (!player) return;
      player.destroy();
      player = null;
    }
    function persist(name, text) {
      try {
        localStorage.setItem(STORE, JSON.stringify({ name: name || "", text: text }));
        return true;
      } catch (err) {
        return false;
      }
    }
    function legend(item) {
      if (item.figureNote) return item.figureNote;
      const kind = item.figure && item.figure.kind;
      const board = item.figure && item.figure.board;
      if (kind === "board" && board && board.kind === "vector") return "深蓝箭头是已知向量，红箭头是运算结果。";
      if (kind === "board" && board && board.kind === "bars") return "条形高度是这一组的数值，红色是这一步标出的项。";
      if (kind === "board" && board && board.kind === "triangle") return "实线是三角形的边。金色虚线是辅助线，直角标在图上。";
      if (kind === "board" && board && board.kind === "prob") return "上面是分布列，下面的条形和表里是同一组数。红色是这一步用到的列。";
      if (kind === "conic") return "红点是焦点，蓝点是顶点。金色虚线是准线或渐近线。";
      if (kind === "algebra") return "蓝线是函数。绿线是导数。红点是极值，蓝点是零点。";
      return "按住图形可以拖动旋转。";
    }
    function ensureDrawable(item) {
      if (!item.figure) return item;
      const view = (item.steps[0] && item.steps[0].view) || null;
      try {
        if (item.figure.kind === "board") {
          const canvas = document.createElement("canvas");
          window.ChuanBoard.draw(canvas, item.figure.board, view);
        } else if (item.figure.kind === "conic") {
          buildConicState(item.figure.preset, view);
        } else if (item.figure.kind === "algebra") {
          const preset = item.figure.preset;
          const expr = window.ChuanAlgebra.buildExpr(preset.kind, preset.coeffs);
          window.ChuanAlgebra.study(expr, {
            xmin: Number(preset.xmin),
            xmax: Number(preset.xmax),
            tangent: preset.tangent || "",
          });
        } else if (item.figure.kind === "solid") {
          const graph = solidGraph({ solid: item.figure.solid, solidKnown: item.figure.solidKnown }, view);
          if (!graph) throw new Error("这个立体模型没有画出来");
        }
      } catch (err) {
        return Object.assign({}, item, {
          figure: null,
          figureMessage: "图形数据无法绘制：" + (err.message || "页面没有画出这张图"),
        });
      }
      return item;
    }
    function applyText(raw, name, fromStore) {
      let result;
      try {
        result = window.ChuanImport.parsePaper(raw, { solidCatalog: window.ChuanSolid.catalog });
      } catch (err) {
        if (fromStore) localStorage.removeItem(STORE);
        showError("文件没有导入。请检查是不是川考试卷包。");
        return;
      }
      if (!result.ok) {
        if (fromStore) localStorage.removeItem(STORE);
        showError(result.error);
        return;
      }
      const questions = result.paper.questions.map(ensureDrawable);
      paper = {
        title: result.paper.title,
        source: result.paper.source,
        year: result.paper.year,
        fileName: name || "",
        questions: questions,
        kept: true,
      };
      current = questions[0].id;
      query = "";
      const box = host.querySelector("#import-q");
      if (box) box.value = "";
      hideError();
      paper.kept = persist(name, raw);
      paint();
    }
    function readFile(file) {
      const name = file.name || "试卷";
      if (/\.pdf$/i.test(name) || file.type === "application/pdf") {
        showError("页面不能直接读 PDF。请先把文字交给模型，转成川考试卷包后再上传。扫描版也一样。");
        return;
      }
      if (/^image\//.test(file.type) || /\.(png|jpe?g|gif|webp|bmp|heic)$/i.test(name)) {
        showError("页面不接收图片。请上传 .json，或内容为川考试卷包的 .md、.markdown、.txt。");
        return;
      }
      if (file.size > 1.5 * 1024 * 1024) {
        showError("文件超过 1.5 MB，请拆成较小的试卷再导入。");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => applyText(String(reader.result || ""), name, false);
      reader.onerror = () => showError("文件没有读出来。");
      reader.readAsText(file, "UTF-8");
    }
    function filtered() {
      const q = query.trim();
      return paper.questions.filter((item) => {
        if (!q) return true;
        const blob = item.stem + item.topic + (item.no == null ? "" : String(item.no));
        return blob.indexOf(q) >= 0;
      });
    }
    function paint() {
      closePlayer();
      const status = host.querySelector("#import-status");
      const bank = host.querySelector("#import-bank");
      const clear = host.querySelector("#import-clear");
      clear.disabled = !paper;
      if (!paper) {
        bank.hidden = true;
        status.textContent = "还没有导入。";
        return;
      }
      const withFigure = paper.questions.filter((item) => item.figure).length;
      const name = paper.fileName ? "（" + paper.fileName + "）" : "";
      status.textContent = "已导入：" + paper.title + name + "，共 " + paper.questions.length + " 题，其中 " + withFigure + " 题有图。"
        + (paper.kept ? "" : " 这份较大，刷新后需要重新选择。");
      bank.hidden = false;
      host.querySelector("#import-title").textContent = paper.title;
      const source = host.querySelector("#import-source");
      source.textContent = paper.source || "";
      source.hidden = !paper.source;
      const rows = filtered();
      const list = host.querySelector("#import-list");
      list.replaceChildren();
      if (!rows.some((item) => item.id === current) && rows[0]) current = rows[0].id;
      rows.forEach((item) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "q-item";
        if (item.id === current) button.setAttribute("aria-current", "true");
        const title = document.createElement("strong");
        const no = item.no == null ? "未编号" : "第 " + item.no + " 题";
        title.textContent = no + " · " + typeName[item.type] + " · " + item.topic + (item.figure ? " · 有图" : "");
        const preview = document.createElement("span");
        setRich(preview, item.stem.length > 42 ? item.stem.slice(0, 42) + "…" : item.stem);
        button.append(title, preview);
        button.addEventListener("click", () => {
          current = item.id;
          paint();
        });
        list.append(button);
      });
      if (!rows.length) {
        const empty = document.createElement("p");
        empty.className = "muted";
        empty.textContent = "没有对上的题。";
        list.append(empty);
      }
      paintDetail(rows.find((item) => item.id === current) || null);
    }
    function paintDetail(item) {
      closePlayer();
      const detail = host.querySelector("#import-detail");
      detail.replaceChildren();
      if (!item) {
        const p = document.createElement("p");
        p.className = "muted";
        p.textContent = paper && paper.source ? paper.source : "换一个关键词。";
        detail.append(p);
        return;
      }
      const tags = document.createElement("div");
      tags.className = "tags";
      const labels = [];
      if (item.no != null) labels.push("第 " + item.no + " 题");
      labels.push(typeName[item.type] + (item.score != null ? " " + item.score + " 分" : ""));
      labels.push(item.topic);
      labels.push(item.figure ? "有图" : "无图");
      labels.forEach((label) => {
        const tag = document.createElement("span");
        tag.className = "tag";
        tag.textContent = label;
        tags.append(tag);
      });
      const stem = document.createElement("p");
      setRich(stem, item.stem);
      detail.append(tags, stem);
      if (item.options) {
        item.options.forEach((option, index) => {
          const letter = "ABCDEFGH"[index] || String(index + 1);
          const row = document.createElement("p");
          row.className = "opt";
          if (!item.answerMissing && item.type !== "blank" && item.type !== "written" && item.answer.indexOf(letter) >= 0) {
            row.classList.add("hit");
          }
          setRich(row, letter + ". " + option);
          detail.append(row);
        });
      }
      const ans = document.createElement("div");
      ans.className = "answer";
      if (item.answerMissing) ans.textContent = "原卷未给出答案，页面没有补写。";
      else setRich(ans, "答案 " + item.answer);
      detail.append(ans);
      if (!item.figure) {
        const note = document.createElement("p");
        note.className = "legend";
        note.textContent = item.figureMessage || "这道题没有提供图形。";
        detail.append(note);
        if (item.figureNote) {
          const extra = document.createElement("p");
          extra.className = "muted";
          extra.textContent = item.figureNote;
          detail.append(extra);
        }
        if (!item.steps.length) {
          const empty = document.createElement("p");
          empty.className = "muted";
          empty.textContent = "这道题没有分步解析。";
          detail.append(empty);
          return;
        }
        const steps = document.createElement("div");
        detail.append(steps);
        renderSteps(steps, item.steps, { folded: false });
        return;
      }
      const stepsData = item.steps.length ? item.steps : [{
        title: "图形",
        paras: [{ t: "text", v: "原解析没有分步。图按文件里的数据画，没有另外编。" }],
        view: null,
      }];
      const lab = document.createElement("div");
      lab.className = "solution-lab";
      const steps = document.createElement("div");
      steps.className = "solution-steps";
      stepsData.forEach((step, index) => {
        const body = document.createElement("div");
        const title = document.createElement("h3");
        title.textContent = step.title;
        body.append(title);
        renderParas(body, step.paras);
        const num = document.createElement("div");
        num.className = "num";
        num.textContent = String(index + 1);
        const wrap = document.createElement("button");
        wrap.type = "button";
        wrap.className = "step";
        wrap.dataset.step = String(index);
        wrap.append(num, body);
        steps.append(wrap);
      });
      const fig = document.createElement("aside");
      fig.className = "solution-figure";
      const stageTitle = document.createElement("h3");
      stageTitle.className = "stage-title";
      const card = document.createElement("div");
      card.className = "figure-card";
      const canvas = document.createElement("canvas");
      const kind = item.figure.kind;
      canvas.className = "board embed" + (kind === "solid" ? " spin" : "");
      canvas.setAttribute("aria-label", kind === "solid" ? "这一步的立体图形" : "这一步的图形");
      card.append(canvas);
      const cap = document.createElement("p");
      cap.className = "legend";
      cap.textContent = legend(item);
      const bar = document.createElement("div");
      bar.className = "row";
      const prev = document.createElement("button");
      prev.type = "button";
      prev.className = "btn ghost";
      prev.textContent = "上一步";
      const play = document.createElement("button");
      play.type = "button";
      play.className = "btn";
      play.textContent = "播放";
      const next = document.createElement("button");
      next.type = "button";
      next.className = "btn ghost";
      next.textContent = "下一步";
      bar.append(prev, play, next);
      const meta = document.createElement("p");
      meta.className = "muted fig-meta";
      const error = document.createElement("p");
      error.className = "error";
      error.hidden = true;
      fig.append(stageTitle, card, cap, bar, meta, error);
      lab.append(steps, fig);
      detail.append(lab);

      const preset = kind === "conic" ? item.figure.preset : kind === "algebra" ? item.figure.preset : null;
      const viewer = kind === "conic"
        ? window.ChuanFigure.mount(canvas)
        : kind === "solid"
          ? window.ChuanSolid.mount(canvas)
          : null;
      if (viewer && viewer.setMode) viewer.setMode("orbit");
      const nodes = [...steps.querySelectorAll("[data-step]")];
      let index = 0;
      let timer = 0;
      let guard = 0;
      let seen = false;
      const solidItem = { solid: item.figure.solid, solidKnown: item.figure.solidKnown };
      function draw(view) {
        try {
          if (kind === "conic") viewer.set(buildConicState(preset, view || null));
          else if (kind === "algebra") drawAlgebraBoard(canvas, preset, view || null);
          else if (kind === "board") window.ChuanBoard.draw(canvas, item.figure.board, view || null);
          else if (kind === "solid") {
            const graph = solidGraph(solidItem, view || null);
            if (!graph) throw new Error("这个立体模型没有画出来");
            viewer.setGraph(graph, !seen);
            seen = true;
          }
          error.hidden = true;
        } catch (err) {
          error.hidden = false;
          error.textContent = "这一步的图形没有画出来：" + (err.message || "页面没有另画一张");
        }
      }
      function paintStep(scroll) {
        nodes.forEach((node, i) => {
          if (i === index) {
            node.classList.add("is-current");
            node.setAttribute("aria-current", "step");
          } else {
            node.classList.remove("is-current");
            node.removeAttribute("aria-current");
          }
        });
        const step = stepsData[index];
        stageTitle.textContent = step.title;
        meta.textContent = "第 " + (index + 1) + " / " + stepsData.length + " 步";
        draw(step.view);
        if (scroll && nodes[index]) {
          guard = performance.now() + 700;
          nodes[index].scrollIntoView({ block: "nearest" });
        }
      }
      function go(nextIndex, scroll) {
        index = (nextIndex + stepsData.length) % stepsData.length;
        paintStep(scroll);
      }
      function pause() {
        clearInterval(timer);
        timer = 0;
        play.textContent = "播放";
      }
      nodes.forEach((node) => {
        node.addEventListener("click", () => go(Number(node.dataset.step), false));
      });
      prev.addEventListener("click", () => go(index - 1, true));
      next.addEventListener("click", () => go(index + 1, true));
      play.addEventListener("click", () => {
        if (timer) { pause(); return; }
        play.textContent = "暂停";
        timer = setInterval(() => go(index + 1, true), 2600);
      });
      function onScroll() {
        if (host.hidden || timer || performance.now() < guard) return;
        const mid = window.innerHeight * 0.42;
        let best = -1;
        let bestD = Infinity;
        nodes.forEach((node, i) => {
          const rect = node.getBoundingClientRect();
          if (rect.bottom < 80 || rect.top > window.innerHeight - 24) return;
          const dist = Math.abs((rect.top + rect.bottom) / 2 - mid);
          if (dist < bestD) { bestD = dist; best = i; }
        });
        if (best >= 0 && best !== index) {
          guard = performance.now() + 140;
          go(best, false);
        }
      }
      guard = performance.now() + 500;
      window.addEventListener("scroll", onScroll, { passive: true });
      const observer = new ResizeObserver(() => { if (player) player.redraw(); });
      observer.observe(canvas);
      player = {
        pause: pause,
        redraw() { draw(stepsData[index].view); },
        destroy() {
          pause();
          window.removeEventListener("scroll", onScroll);
          observer.disconnect();
          if (viewer && viewer.destroy) viewer.destroy();
        },
      };
      paintStep(false);
      requestAnimationFrame(() => { if (player) player.redraw(); });
    }

    host.querySelector("#import-file").addEventListener("change", (event) => {
      const file = event.target.files && event.target.files[0];
      event.target.value = "";
      if (file) readFile(file);
    });
    const zone = host.querySelector("#import-drop");
    zone.addEventListener("dragover", (event) => {
      event.preventDefault();
      zone.classList.add("is-over");
    });
    zone.addEventListener("dragleave", () => zone.classList.remove("is-over"));
    zone.addEventListener("drop", (event) => {
      event.preventDefault();
      zone.classList.remove("is-over");
      const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
      if (file) readFile(file);
    });
    host.querySelector("#import-clear").addEventListener("click", () => {
      localStorage.removeItem(STORE);
      paper = null;
      current = "";
      query = "";
      host.querySelector("#import-q").value = "";
      hideError();
      paint();
    });
    host.querySelector("#import-sample").addEventListener("click", async () => {
      try {
        const res = await fetch("samples/样例试卷.json");
        if (!res.ok) throw new Error("missing");
        applyText(await res.text(), "样例试卷.json", false);
      } catch (err) {
        showError("没有读到样例文件 samples/样例试卷.json。");
      }
    });
    host.querySelector("#import-copy").addEventListener("click", async () => {
      const button = host.querySelector("#import-copy");
      try {
        const res = await fetch("prompts/试卷转换提示词.md");
        if (!res.ok) throw new Error("missing");
        const text = await res.text();
        const startMatch = /^===== 开始复制 =====$/m.exec(text);
        const endMatch = /^===== 复制结束 =====$/m.exec(text);
        const body = startMatch && endMatch && endMatch.index > startMatch.index
          ? text.slice(startMatch.index + startMatch[0].length, endMatch.index).trim() + "\n"
          : text.trim() + "\n";
        const box = host.querySelector("#import-prompt");
        try {
          await navigator.clipboard.writeText(body);
          button.textContent = "已复制";
          box.hidden = true;
        } catch (err) {
          box.hidden = false;
          box.value = body;
          box.focus();
          box.select();
          button.textContent = "请复制下面的文字";
        }
      } catch (err) {
        showError("没有读到转换提示词。文件在 prompts/试卷转换提示词.md。");
      }
      setTimeout(() => { button.textContent = "复制转换提示词"; }, 1600);
    });
    host.querySelector("#import-q").addEventListener("input", (event) => {
      query = event.target.value;
      paint();
    });
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) || "null");
      if (saved && typeof saved.text === "string" && saved.text) applyText(saved.text, saved.name || "", true);
    } catch (err) {
      localStorage.removeItem(STORE);
    }
    return {
      pause() { if (player) player.pause(); },
      redraw() { if (player) player.redraw(); },
    };
  }

  const ROUTES = ["papers", "import", "variant", "algebra", "conic", "solid", "methods"];

  function currentRoute() {
    const name = location.hash.replace("#", "");
    return ROUTES.includes(name) ? name : "papers";
  }

  function route() {
    const raw = location.hash.replace("#", "");
    const name = currentRoute();
    if (raw !== name) {
      try { history.replaceState(null, "", "#" + name); }
      catch (err) { /* file:// may reject replaceState; the page still shows 真题 */ }
    }
    document.querySelectorAll(".view").forEach((view) => {
      view.hidden = view.id !== "view-" + name;
    });
    document.querySelectorAll("nav button").forEach((button) => {
      if (button.dataset.route === name) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    if (name !== "solid" && solidApi) solidApi.stop();
    if (name !== "papers" && papersApi) papersApi.pause();
    if (name !== "import" && importApi) importApi.pause();
    if (name !== "variant" && variantApi) variantApi.pause();
    if (name === "conic" && pendingPreset && conicApi) {
      conicApi.open(pendingPreset);
      pendingPreset = null;
    }
    if (name === "solid" && pendingSolid && solidApi) {
      solidApi.open(pendingSolid.scene, pendingSolid.proof, pendingSolid.known);
      pendingSolid = null;
    }
    if (name === "papers" && pendingPaper && papersApi) {
      papersApi.open(pendingPaper);
      pendingPaper = null;
    }
    if (name === "algebra" && pendingAlgebra && algebraApi) {
      algebraApi.open(pendingAlgebra);
      pendingAlgebra = null;
    }
    requestAnimationFrame(() => {
      if (name === "conic" && conicApi) conicApi.redraw();
      if (name === "solid" && solidApi) solidApi.redraw();
      if (name === "algebra" && algebraApi) algebraApi.redraw();
      if (name === "papers" && papersApi) papersApi.redraw();
      if (name === "import" && importApi) importApi.redraw();
      if (name === "variant" && variantApi) variantApi.redraw();
    });
  }

  document.querySelectorAll("nav button").forEach((button) => {
    button.addEventListener("click", () => { location.hash = button.dataset.route; });
  });
  document.body.addEventListener("click", (event) => {
    const preset = event.target.closest("[data-preset]");
    if (preset && PRESETS[preset.dataset.preset]) {
      pendingPreset = PRESETS[preset.dataset.preset];
      if (location.hash === "#conic") route();
      else location.hash = "conic";
      return;
    }
    const solid = event.target.closest("[data-solid]");
    if (solid) {
      const parts = solid.dataset.solid.split("/");
      let knownOverride = null;
      if (solid.dataset.solidKnown) {
        try { knownOverride = JSON.parse(solid.dataset.solidKnown); } catch (err) { knownOverride = null; }
      }
      pendingSolid = { scene: parts[0], proof: parts[1], known: knownOverride };
      if (location.hash === "#solid") route();
      else location.hash = "solid";
      return;
    }
    const algebra = event.target.closest("[data-algebra]");
    if (algebra) {
      pendingAlgebra = algebra.dataset.algebra;
      if (location.hash === "#algebra") route();
      else location.hash = "algebra";
      return;
    }
    const paper = event.target.closest("[data-paper]");
    if (paper) {
      pendingPaper = paper.dataset.paper;
      if (location.hash === "#papers") route();
      else location.hash = "papers";
      return;
    }
    const go = event.target.closest("[data-go]");
    if (go) location.hash = go.dataset.go;
  });

  document.addEventListener("keydown", (event) => {
    if (event.target.matches("input, textarea, select")) return;
    if (currentRoute() !== "solid" || !solidApi) return;
    if (event.key === "ArrowRight") solidApi.move(1);
    if (event.key === "ArrowLeft") solidApi.move(-1);
  });

  conicApi = mountConic(document.querySelector("#view-conic"));
  solidApi = mountSolid(document.querySelector("#view-solid"));
  algebraApi = mountAlgebra(document.querySelector("#view-algebra"));
  papersApi = mountPapers(document.querySelector("#view-papers"));
  importApi = mountImport(document.querySelector("#view-import"));
  const variantApi = mountVariant(document.querySelector("#view-variant"));
  mountMethods(document.querySelector("#view-methods"));
  window.addEventListener("hashchange", route);
  route();
})();
