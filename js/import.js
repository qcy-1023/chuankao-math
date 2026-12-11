/* 川考试卷包 chuankao-paper v1：把整卷 JSON / Markdown 收成页面能画的题目。 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.ChuanImport = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const FORMAT = "chuankao-paper";
  const BOARD_KINDS = ["vector", "bars", "triangle", "prob", "plot"];
  const PLOT_IDS = ["odd", "oddRight", "oddLeft"];
  const CONIC_TYPES = ["ellipse", "hyperbola", "parabola", "circle"];
  const LINE_MODES = ["none", "slope", "vertical", "point", "area", "chord"];
  const ALGEBRA_KINDS = {
    linear: ["k", "b"],
    quad: ["a", "b", "c"],
    cubic: ["a", "b", "c", "d"],
    inverse: ["k"],
    rational: ["a", "b", "c", "d"],
    exp: ["A", "base", "C"],
    hook: ["A", "B", "base"],
    expLine: ["a", "b", "c", "d", "m"],
    expQuad: ["a", "b", "c", "d", "m"],
    logPoly: ["A", "B", "C", "D", "E", "F", "G"],
    trig: ["fn", "A", "w", "phi", "k"],
  };
  const BASES = ["2", "e", "3", "10", "1/2"];
  const SHOW_KEYS = ["foci", "vertices", "directrix", "asymptote", "triangle", "line", "chord", "points"];
  const MAX_QUESTIONS = 80;

  function fail(error) {
    return { ok: false, error: error };
  }

  function isObject(value) {
    return !!value && typeof value === "object" && !Array.isArray(value);
  }

  function parseJsonText(text) {
    const trimmed = String(text || "").replace(/^\uFEFF/, "").trim();
    if (!trimmed) return { error: "文件是空的。" };
    try {
      return { value: JSON.parse(trimmed) };
    } catch (err) {
      const repaired = trimmed.replace(/,\s*([}\]])/g, "$1");
      if (repaired !== trimmed) {
        try {
          return { value: JSON.parse(repaired) };
        } catch (err2) { /* 仍用第一次的报错 */ }
      }
      return { error: "JSON 无法解析。请确认文件里只有一个 JSON 对象，没有注释和多余说明。" };
    }
  }

  function extractPayload(text) {
    const raw = String(text || "").replace(/^\uFEFF/, "").trim();
    if (!raw) return fail("文件是空的。");
    if (raw[0] === "{") return parseJsonText(raw);
    const fences = [];
    const re = /```(?:json)?[ \t]*\r?\n?([\s\S]*?)```/gi;
    let match = re.exec(raw);
    while (match) {
      const body = String(match[1] || "").trim();
      if (body[0] === "{") fences.push(body);
      match = re.exec(raw);
    }
    if (!fences.length) {
      return fail("没有找到川考试卷包。请上传 .json 文件，或在 Markdown 里只放一个 json 代码块。");
    }
    const parsed = [];
    let lastError = "JSON 无法解析。请确认代码块里是一个完整的 JSON 对象。";
    fences.forEach((body) => {
      const item = parseJsonText(body);
      if (item.value) parsed.push(item.value);
      else lastError = item.error;
    });
    if (!parsed.length) return fail(lastError);
    const packs = parsed.filter((item) => item && item.format === FORMAT);
    if (packs.length > 1) return fail("文件里有多份川考试卷包，请只保留一份。");
    if (packs.length === 1) return { ok: true, value: packs[0] };
    if (parsed.length === 1) return { ok: true, value: parsed[0] };
    return fail("没有找到 format 为 chuankao-paper 的试卷。");
  }

  function clip(text, max) {
    const s = String(text == null ? "" : text).replace(/\s+$/g, "").replace(/^\s+/g, "");
    if (s.length <= max) return s;
    return s.slice(0, max);
  }

  function qLabel(raw, index) {
    if (raw && (typeof raw.no === "number" || (typeof raw.no === "string" && String(raw.no).trim()))) {
      return "第 " + String(raw.no).trim() + " 题";
    }
    return "第 " + (index + 1) + " 道题";
  }

  function pending(value) {
    if (typeof value === "string") return value.indexOf("待核对") >= 0;
    if (typeof value === "number") return false;
    if (Array.isArray(value)) return value.some(pending);
    if (isObject(value)) return Object.keys(value).some((key) => pending(value[key]));
    return false;
  }

  function exprText(value) {
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string") {
      const s = value.trim().replace(/[−–—]/g, "-").replace(/（/g, "(").replace(/）/g, ")");
      if (!s || s.indexOf("待核对") >= 0) return null;
      return s;
    }
    return null;
  }

  function mathApi() {
    const host = typeof globalThis !== "undefined" ? globalThis : {};
    return host.ChuanMath || null;
  }

  function exprOk(value) {
    const math = mathApi();
    return exprNumber(value) != null || (exprText(value) != null && !(math && math.parseExpr));
  }

  function exprNumber(value) {
    const expr = exprText(value);
    if (expr == null) return null;
    if (typeof expr === "number") return expr;
    const math = mathApi();
    if (!math || !math.parseExpr) {
      const n = Number(expr);
      return Number.isFinite(n) ? n : null;
    }
    try {
      const n = math.parseExpr(expr);
      return Number.isFinite(n) ? n : null;
    } catch (err) {
      return null;
    }
  }

  function pair(value, label) {
    if (!Array.isArray(value) || value.length !== 2) return fail(label + "要写成两个数，例如 [1, 0] 或 [\"1/2\", \"√3/2\"]。");
    if (!exprOk(value[0]) || !exprOk(value[1])) return fail(label + "里的数无法计算。不确定就写待核对，不要猜。");
    return { ok: true, value: [exprText(value[0]), exprText(value[1])] };
  }

  function needId(value, label) {
    const id = typeof value === "string" || typeof value === "number" ? String(value).trim() : "";
    if (!id || id.length > 40) return fail(label);
    return { ok: true, value: id };
  }

  function roleOf(value) {
    if (value == null || value === "" || value === "given") return "given";
    if (value === "result") return "result";
    return "";
  }

  function normAnswer(raw) {
    const text = clip(raw, 400);
    if (!text || text === "未给出" || text === "无" || text === "原卷未给出") return { missing: true, answer: "" };
    if (/^[A-Ha-h](?:[，,、\s]*[A-Ha-h])*$/.test(text)) {
      return { missing: false, answer: text.replace(/[，,、\s]/g, "").toUpperCase() };
    }
    return { missing: false, answer: text };
  }

  function normType(raw, hasOptions) {
    const key = String(raw == null ? "" : raw).trim();
    const table = {
      single: "single", multi: "multi", blank: "blank", written: "written",
      单选: "single", 多选: "multi", 填空: "blank", 解答: "written", 解答题: "written",
    };
    if (!key) return { ok: true, value: hasOptions ? "single" : "written" };
    if (!table[key]) return fail("题型写了「" + key + "」，只能是 single、multi、blank、written。");
    return { ok: true, value: table[key] };
  }

  function normOptions(raw, label) {
    if (raw == null) return { ok: true, value: null };
    if (!Array.isArray(raw)) return fail(label + "的选项不是列表。");
    if (raw.length > 8) return fail(label + "的选项超过 8 个。");
    const options = [];
    for (let i = 0; i < raw.length; i += 1) {
      const item = raw[i];
      let text = "";
      if (typeof item === "string") text = item;
      else if (isObject(item)) text = item.text != null ? item.text : item.v;
      else return fail(label + "的第 " + (i + 1) + " 个选项不是文字。");
      text = clip(text, 800);
      if (!text) return fail(label + "有一个空选项。");
      const letter = "ABCDEFGH"[i];
      const stripped = text.replace(new RegExp("^\\s*" + letter + "\\s*[.．、:：]\\s*", "i"), "");
      options.push(stripped);
    }
    return { ok: true, value: options };
  }

  function normPara(raw) {
    if (typeof raw === "string") {
      const v = clip(raw, 4000);
      return v ? { t: "text", v: v } : null;
    }
    if (!isObject(raw)) return null;
    const math = raw.t === "math" || raw.type === "math";
    const v = clip(raw.v != null ? raw.v : (math ? raw.latex || raw.value : raw.text), 4000);
    if (!v) return null;
    if (math) return { t: "math", v: v };
    const item = { t: "text", v: v };
    if (raw.ink === "red" || raw.ink === "navy" || raw.ink === "gold") item.ink = raw.ink;
    return item;
  }

  function normSteps(raw, label) {
    if (raw == null) return { ok: true, value: [] };
    if (!Array.isArray(raw)) return fail(label + "的解析不是列表。");
    if (raw.length > 30) return fail(label + "的解析超过 30 步。");
    const steps = [];
    for (let i = 0; i < raw.length; i += 1) {
      const rawStep = raw[i];
      if (typeof rawStep === "string") {
        const para = normPara(rawStep);
        steps.push({ title: "第 " + (i + 1) + " 步", paras: para ? [para] : [], view: null });
        continue;
      }
      if (!isObject(rawStep)) return fail(label + "的第 " + (i + 1) + " 步不是对象。");
      const title = clip(rawStep.title, 80) || ("第 " + (i + 1) + " 步");
      const source = Array.isArray(rawStep.paras) ? rawStep.paras : [];
      if (rawStep.paras != null && !Array.isArray(rawStep.paras)) return fail(label + "的「" + title + "」里，paras 不是列表。");
      const paras = source.map(normPara).filter(Boolean);
      let view = null;
      if (rawStep.view != null) {
        if (!isObject(rawStep.view)) return fail(label + "的「" + title + "」里，view 不是对象。");
        view = rawStep.view;
      }
      steps.push({ title: title, paras: paras, view: view });
    }
    return { ok: true, value: steps };
  }

  function cleanView(view) {
    if (!isObject(view)) return null;
    const next = {};
    Object.keys(view).forEach((key) => {
      if (key === "__proto__" || key === "constructor" || key === "prototype") return;
      next[key] = view[key];
    });
    return next;
  }

  function boardVector(spec, label) {
    if (!Array.isArray(spec.vectors) || !spec.vectors.length) return fail(label + "的向量图没有 vectors。");
    if (spec.vectors.length > 12) return fail(label + "的向量超过 12 个。");
    const vectors = [];
    for (let i = 0; i < spec.vectors.length; i += 1) {
      const item = spec.vectors[i];
      if (!isObject(item)) return fail(label + "有一条向量不是对象。");
      const id = needId(item.id, label + "有一条向量缺少 id。");
      if (!id.ok) return id;
      const from = pair(item.from, label + "向量 " + id.value + " 的起点");
      if (!from.ok) return from;
      const to = pair(item.to, label + "向量 " + id.value + " 的终点");
      if (!to.ok) return to;
      const role = roleOf(item.role);
      if (!role) return fail(label + "向量 " + id.value + " 的 role 只能是 given 或 result。");
      const row = { id: id.value, from: from.value, to: to.value, role: role };
      if (item.name) row.name = clip(item.name, 40);
      if (item.end) row.end = clip(item.end, 80);
      if (item.tag) row.tag = clip(item.tag, 80);
      vectors.push(row);
    }
    const ids = {};
    vectors.forEach((item) => { ids[item.id] = true; });
    const angles = [];
    const rawAngles = spec.angles || [];
    if (!Array.isArray(rawAngles)) return fail(label + "的 angles 不是列表。");
    for (let i = 0; i < rawAngles.length; i += 1) {
      const item = rawAngles[i];
      if (!isObject(item)) return fail(label + "有一个夹角不是对象。");
      const id = needId(item.id, label + "有一个夹角缺少 id。");
      if (!id.ok) return id;
      if (!ids[item.a] || !ids[item.b]) return fail(label + "夹角 " + id.value + " 要标在已有的两个向量上。");
      const row = { id: id.value, a: String(item.a), b: String(item.b) };
      if (item.label) row.label = clip(item.label, 40);
      if (item.square) row.square = true;
      if (item.role === "result") row.role = "result";
      angles.push(row);
    }
    const notes = normNotes(spec.notes, label);
    if (!notes.ok) return notes;
    return { ok: true, value: { kind: "vector", vectors: vectors, angles: angles, notes: notes.value } };
  }

  function normNotes(raw, label) {
    if (raw == null) return { ok: true, value: [] };
    if (!Array.isArray(raw)) return fail(label + "的 notes 不是列表。");
    const notes = [];
    for (let i = 0; i < raw.length; i += 1) {
      const item = raw[i];
      if (!isObject(item) || !item.text) return fail(label + "有一条注释缺少 text。");
      const id = needId(item.id, label + "有一条注释缺少 id。");
      if (!id.ok) return id;
      const row = { id: id.value, text: clip(item.text, 80) };
      if (item.role === "result") row.role = "result";
      notes.push(row);
    }
    return { ok: true, value: notes };
  }

  function asN(value) {
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && /^-?\d+$/.test(value.trim())) return Number(value.trim());
    return null;
  }

  function boardBars(spec, label) {
    if (!Array.isArray(spec.series) || !spec.series.length) return fail(label + "的条形图没有 series。");
    const series = [];
    for (let i = 0; i < spec.series.length; i += 1) {
      const item = spec.series[i];
      if (!isObject(item)) return fail(label + "有一组条形不是对象。");
      const id = needId(item.id, label + "有一组条形缺少 id。");
      if (!id.ok) return id;
      if (!Array.isArray(item.bars) || !item.bars.length) return fail(label + "的「" + id.value + "」没有 bars。");
      const bars = [];
      for (let j = 0; j < item.bars.length; j += 1) {
        const bar = item.bars[j];
        if (!isObject(bar)) return fail(label + "有一根条形不是对象。");
        const n = asN(bar.n);
        if (n == null) return fail(label + "的条形要有整数 n。");
        const value = bar.value != null ? bar.value : bar.label;
        if (!exprOk(value)) return fail(label + "第 " + n + " 根条形的高度无法计算。");
        const row = { n: n, value: exprText(value) };
        row.label = clip(bar.label != null ? bar.label : value, 40);
        bars.push(row);
      }
      const row = { id: id.value, name: clip(item.name, 40) || id.value, bars: bars };
      if (Array.isArray(item.highlight)) row.highlight = item.highlight.map(asN).filter((n) => n != null);
      if (isObject(item.guide) && exprOk(item.guide.y)) {
        row.guide = { y: exprText(item.guide.y), label: clip(item.guide.label, 40) };
      }
      series.push(row);
    }
    return { ok: true, value: { kind: "bars", series: series } };
  }

  function boardTriangle(spec, label) {
    if (!isObject(spec.points)) return fail(label + "的三角形没有 points。");
    const names = Object.keys(spec.points);
    if (names.length < 3 || names.length > 8) return fail(label + "的三角形要有 3 到 8 个顶点。");
    const points = {};
    for (let i = 0; i < names.length; i += 1) {
      const name = names[i];
      if (!/^[^"]{1,8}$/.test(name)) return fail(label + "的顶点名不合适。");
      const spot = pair(spec.points[name], label + "顶点 " + name);
      if (!spot.ok) return spot;
      points[name] = spot.value;
    }
    const sides = [];
    const rawSides = spec.sides || [];
    if (!Array.isArray(rawSides)) return fail(label + "的 sides 不是列表。");
    for (let i = 0; i < rawSides.length; i += 1) {
      const item = rawSides[i];
      if (!isObject(item)) return fail(label + "有一条边不是对象。");
      const id = needId(item.id, label + "有一条边缺少 id。");
      if (!id.ok) return id;
      if (!points[item.a] || !points[item.b]) return fail(label + "边 " + id.value + " 的端点不在 points 里。");
      const row = { id: id.value, a: String(item.a), b: String(item.b) };
      if (item.label) row.label = clip(item.label, 40);
      sides.push(row);
    }
    const angles = [];
    const rawAngles = spec.angles || [];
    if (!Array.isArray(rawAngles)) return fail(label + "的 angles 不是列表。");
    for (let i = 0; i < rawAngles.length; i += 1) {
      const item = rawAngles[i];
      if (!isObject(item)) return fail(label + "有一个角不是对象。");
      const id = needId(item.id, label + "有一个角缺少 id。");
      if (!id.ok) return id;
      if (!points[item.at]) return fail(label + "角 " + id.value + " 的顶点不在 points 里。");
      const row = { id: id.value, at: String(item.at) };
      if (item.label) row.label = clip(item.label, 40);
      if (item.role === "result") row.role = "result";
      angles.push(row);
    }
    const aux = [];
    const rawAux = spec.aux || [];
    if (!Array.isArray(rawAux)) return fail(label + "的 aux 不是列表。");
    for (let i = 0; i < rawAux.length; i += 1) {
      const item = rawAux[i];
      if (!isObject(item)) return fail(label + "有一条辅助线不是对象。");
      const id = needId(item.id, label + "有一条辅助线缺少 id。");
      if (!id.ok) return id;
      if (!points[item.from]) return fail(label + "辅助线 " + id.value + " 的起点不在 points 里。");
      const row = { id: id.value, from: String(item.from) };
      if (Array.isArray(item.to)) {
        const spot = pair(item.to, label + "辅助线 " + id.value + " 的终点");
        if (!spot.ok) return spot;
        row.to = spot.value;
      } else if (points[item.to]) row.to = String(item.to);
      else return fail(label + "辅助线 " + id.value + " 的终点不在 points 里。");
      if (item.label) row.label = clip(item.label, 40);
      aux.push(row);
    }
    const right = [];
    const rawRight = spec.right || [];
    if (!Array.isArray(rawRight)) return fail(label + "的 right 不是列表。");
    for (let i = 0; i < rawRight.length; i += 1) {
      const item = rawRight[i];
      if (!isObject(item)) return fail(label + "有一个直角标记不是对象。");
      const id = needId(item.id, label + "有一个直角标记缺少 id。");
      if (!id.ok) return id;
      const at = pair(item.at, label + "直角 " + id.value);
      if (!at.ok) return at;
      const u = pair(item.u, label + "直角 " + id.value + " 的一条边");
      if (!u.ok) return u;
      const v = pair(item.v, label + "直角 " + id.value + " 的另一条边");
      if (!v.ok) return v;
      right.push({ id: id.value, at: at.value, u: u.value, v: v.value });
    }
    const notes = normNotes(spec.notes, label);
    if (!notes.ok) return notes;
    return {
      ok: true,
      value: { kind: "triangle", points: points, sides: sides, angles: angles, aux: aux, right: right, notes: notes.value },
    };
  }

  function boardProb(spec, label) {
    if (!isObject(spec.stages)) return fail(label + "的分布列没有 stages。");
    const keys = Object.keys(spec.stages);
    if (!keys.length || keys.length > 6) return fail(label + "的分布列要有 1 到 6 个 stage。");
    const stages = {};
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      const stage = spec.stages[key];
      if (!isObject(stage)) return fail(label + "的分布列 " + key + " 不是对象。");
      if (!Array.isArray(stage.cols) || !Array.isArray(stage.cells) || stage.cols.length !== stage.cells.length || !stage.cols.length) {
        return fail(label + "的分布列 " + key + " 里，cols 和 cells 要一样长。");
      }
      if (stage.cols.length > 8) return fail(label + "的分布列列数太多。");
      const row = {
        title: clip(stage.title, 80) || key,
        cols: stage.cols.map((item) => clip(item, 20)),
        cells: stage.cells.map((item) => clip(item, 40)),
      };
      if (stage.colHead) row.colHead = clip(stage.colHead, 20);
      if (stage.rowHead) row.rowHead = clip(stage.rowHead, 20);
      if (stage.note) row.note = clip(stage.note, 200);
      if (Array.isArray(stage.nums)) {
        if (stage.nums.length !== stage.cols.length) return fail(label + "的分布列 " + key + " 里，nums 要和 cols 一样长。");
        if (!stage.nums.every(exprOk)) return fail(label + "的分布列 " + key + " 有无法计算的概率。");
        row.nums = stage.nums.map(exprText);
      }
      if (Array.isArray(stage.highlight)) {
        row.highlight = stage.highlight.map(asN).filter((n) => n != null && n >= 0 && n < stage.cols.length);
      }
      stages[key] = row;
    }
    let stage = typeof spec.stage === "string" && stages[spec.stage] ? spec.stage : keys[0];
    return { ok: true, value: { kind: "prob", stage: stage, stages: stages } };
  }

  function boardPlot(spec, label) {
    const xmin = exprNumber(spec.xmin);
    const xmax = exprNumber(spec.xmax);
    if (xmin == null || xmax == null) return fail(label + "的函数草图要写数字 xmin 和 xmax。");
    if (!(xmax > xmin)) return fail(label + "的 xmax 要大于 xmin。");
    if (!Array.isArray(spec.curves) || !spec.curves.length) return fail(label + "的函数草图没有 curves。");
    const curves = [];
    for (let i = 0; i < spec.curves.length; i += 1) {
      const item = spec.curves[i];
      const id = isObject(item) ? item.id : item;
      if (PLOT_IDS.indexOf(id) < 0) {
        return fail(label + "的 plot 只认识 odd、oddRight、oddLeft。一般函数请改用 algebra，不要猜一条曲线。");
      }
      const row = { id: id };
      if (isObject(item) && typeof item.color === "string" && item.color.length < 20) row.color = item.color;
      curves.push(row);
    }
    const plot = {
      kind: "plot",
      xmin: xmin,
      xmax: xmax,
      curves: curves,
    };
    if (spec.note) {
      plot.note = clip(spec.note, 80);
      if (spec.noteRole === "result") plot.noteRole = "result";
    }
    return { ok: true, value: plot };
  }

  function boardOf(spec, label) {
    if (!isObject(spec)) return fail(label + "的 board 不是对象。");
    if (BOARD_KINDS.indexOf(spec.kind) < 0) {
      return fail(label + "的图形 kind 只能是 vector、bars、triangle、prob、plot。");
    }
    if (spec.kind === "vector") return boardVector(spec, label);
    if (spec.kind === "bars") return boardBars(spec, label);
    if (spec.kind === "triangle") return boardTriangle(spec, label);
    if (spec.kind === "prob") return boardProb(spec, label);
    return boardPlot(spec, label);
  }

  function conicOf(spec, label) {
    if (!isObject(spec)) return fail(label + "的 conic 不是对象。");
    if (typeof spec === "string" || typeof spec.type !== "string") return fail(label + "的圆锥曲线要写 type，不要写页面内部的预设名。");
    if (CONIC_TYPES.indexOf(spec.type) < 0) return fail(label + "的圆锥曲线 type 只能是 ellipse、hyperbola、parabola、circle。");
    const lineMode = spec.lineMode || "none";
    if (LINE_MODES.indexOf(lineMode) < 0) return fail(label + "的 lineMode 无法识别。");
    if ((spec.type === "ellipse" || spec.type === "hyperbola") && spec.axis !== "x" && spec.axis !== "y") {
      return fail(label + "的椭圆或双曲线要写 axis 为 x 或 y。");
    }
    if ((spec.type === "ellipse" || spec.type === "hyperbola") && (!exprOk(spec.a2) || !exprOk(spec.b2))) {
      return fail(label + "的椭圆或双曲线要写 a2 和 b2。");
    }
    if (spec.type === "parabola" && ["right", "left", "up", "down"].indexOf(spec.opening) < 0) {
      return fail(label + "的抛物线要写 opening：right、left、up 或 down。");
    }
    if (spec.type === "parabola" && !exprOk(spec.p)) return fail(label + "的抛物线要写 p。");
    if (spec.type === "circle" && !exprOk(spec.r)) return fail(label + "的圆要写 r。");
    if (lineMode === "slope" && (!exprOk(spec.k) || !exprOk(spec.m))) return fail(label + "的直线写了 slope，但没有 k 和 m。");
    if (lineMode === "vertical" && !exprOk(spec.vx)) return fail(label + "的竖直线要写 vx。");
    if (lineMode === "point" && (!exprOk(spec.x0) || !exprOk(spec.y0) || !exprOk(spec.k))) {
      return fail(label + "的过点直线要写 x0、y0 和 k。");
    }
    if ((lineMode === "area" || lineMode === "chord") && (!exprOk(spec.x0) || !exprOk(spec.y0) || !exprOk(spec.target))) {
      return fail(label + "的面积或弦长条件要写 x0、y0 和 target。");
    }
    const values = { type: spec.type, lineMode: lineMode };
    if (spec.type === "parabola") {
      values.opening = spec.opening;
      values.p = exprText(spec.p);
    } else if (spec.type === "circle") {
      values.cx = exprOk(spec.cx) ? exprText(spec.cx) : 0;
      values.cy = exprOk(spec.cy) ? exprText(spec.cy) : 0;
      values.r = exprText(spec.r);
    } else {
      values.axis = spec.axis;
      values.a2 = exprText(spec.a2);
      values.b2 = exprText(spec.b2);
    }
    ["k", "m", "x0", "y0", "target", "vx"].forEach((key) => {
      if (spec[key] != null && exprOk(spec[key])) values[key] = exprText(spec[key]);
    });
    const preset = { values: values, marks: [], checks: null, asymptoteLabels: !!spec.asymptoteLabels };
    if (spec.checks != null) {
      if (!isObject(spec.checks)) return fail(label + "的 checks 不是对象。");
      const checks = {};
      SHOW_KEYS.forEach((key) => {
        if (typeof spec.checks[key] === "boolean") checks[key] = spec.checks[key];
      });
      preset.checks = checks;
    }
    if (spec.marks != null) {
      if (!Array.isArray(spec.marks)) return fail(label + "的 marks 不是列表。");
      for (let i = 0; i < spec.marks.length; i += 1) {
        const mark = spec.marks[i];
        if (!isObject(mark) || !exprOk(mark.x) || !exprOk(mark.y)) return fail(label + "有一个标注点的坐标无法计算。");
        const row = { x: exprText(mark.x), y: exprText(mark.y) };
        if (mark.name) row.name = clip(mark.name, 40);
        if (typeof mark.dx === "number") row.dx = mark.dx;
        if (typeof mark.dy === "number") row.dy = mark.dy;
        preset.marks.push(row);
      }
    }
    return { ok: true, value: preset };
  }

  function algebraOf(spec, label) {
    if (!isObject(spec)) return fail(label + "的 algebra 不是对象。");
    const keys = ALGEBRA_KINDS[spec.kind];
    if (!keys) return fail(label + "的函数 kind 不在页面能画的范围内。");
    if (!isObject(spec.coeffs)) return fail(label + "的函数没有 coeffs。");
    const coeffs = {};
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      if (spec.coeffs[key] == null || String(spec.coeffs[key]).trim() === "") {
        return fail(label + "的函数缺少系数 " + key + "。没有的项写 0，不要省略，页面不用默认系数。");
      }
      coeffs[key] = String(spec.coeffs[key]).trim().replace(/[−–—]/g, "-");
    }
    if ((spec.kind === "exp" || spec.kind === "hook") && BASES.indexOf(coeffs.base) < 0) {
      return fail(label + "的指数底数只能是 2、e、3、10 或 1/2。");
    }
    if (spec.kind === "trig" && coeffs.fn !== "sin" && coeffs.fn !== "cos") {
      return fail(label + "的三角函数 fn 只能是 sin 或 cos。");
    }
    const xmin = exprNumber(spec.xmin);
    const xmax = exprNumber(spec.xmax);
    if (xmin == null || xmax == null) return fail(label + "的函数图要写数字 xmin 和 xmax。");
    if (!(xmax > xmin)) return fail(label + "的 xmax 要大于 xmin。");
    const shade = spec.shade || "";
    if (["", "gt", "lt", "ge", "le"].indexOf(shade) < 0) return fail(label + "的 shade 只能是 gt、lt、ge、le 或空。");
    return {
      ok: true,
      value: {
        kind: spec.kind,
        coeffs: coeffs,
        xmin: String(xmin),
        xmax: String(xmax),
        tangent: spec.tangent == null ? "" : String(spec.tangent).trim(),
        shade: shade,
      },
    };
  }

  function solidOf(spec, known, label, catalog) {
    if (typeof spec !== "string" || !spec.trim()) return fail(label + "的 solid 要写成「模型/证法」，例如 cube/parallel。");
    const text = spec.trim();
    const parts = text.split("/");
    if (parts.length !== 2 || !parts[0] || !parts[1]) return fail(label + "的立体几何要写成 cube/parallel 这种「模型/证法」。");
    if (!Array.isArray(catalog)) return fail(label + "的立体几何暂时对不上页面里的模型。");
    const scene = catalog.find((item) => item.id === parts[0]);
    if (!scene) return fail(label + "的立体模型「" + parts[0] + "」页面不会画。不确定就标待核对，不要编一个新几何体。");
    const proof = (scene.proofs || []).find((item) => item.id === parts[1]);
    if (!proof) return fail(label + "的模型 " + parts[0] + " 没有「" + parts[1] + "」这种证法。");
    const bag = {};
    const source = isObject(known) ? known : {};
    const fields = scene.fields || [];
    for (let i = 0; i < fields.length; i += 1) {
      const field = fields[i];
      if (source[field.key] == null || String(source[field.key]).trim() === "") {
        return fail(label + "的立体模型缺少「" + field.label + "」。页面不使用默认长度。");
      }
      if (!exprOk(source[field.key])) return fail(label + "的「" + field.label + "」无法计算。");
      bag[field.key] = String(exprText(source[field.key]));
    }
    return { ok: true, value: { solid: parts[0] + "/" + parts[1], solidKnown: bag } };
  }

  function figureOf(raw, steps, label, catalog) {
    const status = raw.figureStatus == null ? "" : String(raw.figureStatus).trim();
    if (status && status !== "待核对" && status !== "无" && status !== "没有") {
      return fail(label + "的 figureStatus 只能是待核对，或省略。");
    }
    const engines = [];
    if (raw.board != null) engines.push("board");
    if (raw.conic != null) engines.push("conic");
    if (raw.algebra != null) engines.push("algebra");
    if (raw.solid != null) engines.push("solid");
    const views = steps.map((step) => step.view).filter(Boolean);
    const pendingBag = pending({
      board: raw.board,
      conic: raw.conic,
      algebra: raw.algebra,
      solid: raw.solid,
      solidKnown: raw.solidKnown,
      view: views,
    });
    if (status === "待核对" || pendingBag) {
      return {
        ok: true,
        figure: null,
        message: "图形参数标成了待核对，页面没有猜测作图。",
      };
    }
    if (status === "无" || status === "没有" || !engines.length) {
      return { ok: true, figure: null, message: "这道题没有提供图形。" };
    }
    if (engines.length > 1) {
      return {
        ok: true,
        figure: null,
        message: "图形数据无法绘制：一道题只能有一种图形（board、conic、algebra、solid 里选一个）。",
      };
    }
    if (raw.board != null) {
      const board = boardOf(raw.board, label);
      if (!board.ok) return { ok: true, figure: null, message: "图形数据无法绘制：" + board.error };
      return { ok: true, figure: { kind: "board", board: board.value }, message: "" };
    }
    if (raw.conic != null) {
      if (typeof raw.conic === "string") {
        return { ok: true, figure: null, message: "图形数据无法绘制：圆锥曲线要写完整参数，不要写页面内部的预设名。" };
      }
      const conic = conicOf(raw.conic, label);
      if (!conic.ok) return { ok: true, figure: null, message: "图形数据无法绘制：" + conic.error };
      return { ok: true, figure: { kind: "conic", preset: conic.value }, message: "" };
    }
    if (raw.algebra != null) {
      if (typeof raw.algebra === "string") {
        return { ok: true, figure: null, message: "图形数据无法绘制：函数图要写 kind 和 coeffs，不要写页面内部的预设名。" };
      }
      const algebra = algebraOf(raw.algebra, label);
      if (!algebra.ok) return { ok: true, figure: null, message: "图形数据无法绘制：" + algebra.error };
      return { ok: true, figure: { kind: "algebra", preset: algebra.value }, message: "" };
    }
    const solid = solidOf(raw.solid, raw.solidKnown, label, catalog);
    if (!solid.ok) return { ok: true, figure: null, message: "图形数据无法绘制：" + solid.error };
    return { ok: true, figure: { kind: "solid", solid: solid.value.solid, solidKnown: solid.value.solidKnown }, message: "" };
  }

  function normQuestion(raw, index, catalog) {
    const label = qLabel(raw, index);
    if (!isObject(raw)) return fail(label + "不是对象。");
    const stem = clip(raw.stem, 4000);
    if (!stem) return fail(label + "缺少题干。");
    const options = normOptions(raw.options, label);
    if (!options.ok) return options;
    const type = normType(raw.type, !!(options.value && options.value.length));
    if (!type.ok) return fail(label + "的" + type.error);
    const steps = normSteps(raw.steps, label);
    if (!steps.ok) return steps;
    const answer = normAnswer(raw.answer);
    let score = null;
    if (raw.score != null && raw.score !== "") {
      const n = Number(raw.score);
      if (!Number.isFinite(n) || n < 0 || n > 100) return fail(label + "的分值无法识别。");
      score = n;
    }
    const no = raw.no == null || raw.no === "" ? null : (typeof raw.no === "number" ? raw.no : clip(raw.no, 20));
    const figure = figureOf(raw, steps.value, label, catalog);
    if (!figure.ok) return figure;
    const views = steps.value.map((step) => ({
      title: step.title,
      paras: step.paras,
      view: figure.figure ? cleanView(step.view) : null,
    }));
    return {
      ok: true,
      value: {
        id: "import-" + (index + 1),
        no: no,
        type: type.value,
        score: score,
        topic: clip(raw.topic, 40) || "未标知识点",
        stem: stem,
        options: options.value,
        answer: answer.answer,
        answerMissing: answer.missing,
        figureNote: clip(raw.figureNote, 400),
        figureMessage: figure.message,
        figure: figure.figure,
        steps: views,
      },
    };
  }

  function parsePaper(text, env) {
    if (typeof text === "string" && text.length > 1.5 * 1024 * 1024) return fail("文件超过 1.5 MB，请拆成较小的试卷再导入。");
    const payload = extractPayload(text);
    if (payload.error && !payload.ok) return fail(payload.error);
    const data = payload.value;
    if (!isObject(data)) return fail("这不是川考试卷包。文件顶层必须是一个 JSON 对象。");
    if (data.format !== FORMAT) return fail("这不是川考试卷包。文件的 format 必须是 chuankao-paper。");
    if (Number(data.version) !== 1) return fail("试卷版本不是 1。当前页面只接受 version 为 1 的川考试卷包。");
    if (!Array.isArray(data.questions)) return fail("文件里没有题目。请把每一道题放进 questions。");
    if (!data.questions.length) return fail("文件里没有题目。请按题号拆开每一道题。");
    if (data.questions.length > MAX_QUESTIONS) return fail("题目超过 " + MAX_QUESTIONS + " 道，请拆开后再导入。");
    const catalog = env && Array.isArray(env.solidCatalog) ? env.solidCatalog : null;
    const questions = [];
    for (let i = 0; i < data.questions.length; i += 1) {
      const item = normQuestion(data.questions[i], i, catalog);
      if (!item.ok) return item;
      questions.push(item.value);
    }
    let year = null;
    if (data.year != null && data.year !== "") {
      const n = Number(data.year);
      if (!Number.isFinite(n) || n < 1990 || n > 2100) return fail("年份无法识别。");
      year = n;
    }
    return {
      ok: true,
      paper: {
        format: FORMAT,
        version: 1,
        title: clip(data.title, 80) || "未命名试卷",
        source: clip(data.source, 200),
        year: year,
        questions: questions,
      },
    };
  }

  return { parsePaper: parsePaper, format: FORMAT };
});
