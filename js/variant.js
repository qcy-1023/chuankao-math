/* 变形专题：知识点说明，以及已经收录的真题。例题单独标出，不写成真题。 */
(function (root) {
  const text = (v) => ({ t: "text", v: v });
  const math = (v) => ({ t: "math", v: v });
  const step = (title, paras, view) => {
    const item = { title: title, paras: paras };
    if (view) item.view = view;
    return item;
  };

  root.ChuanVariant = {
    topics: [
      {
        id: "scale",
        title: "放缩",
        chapter: "选择性必修第一册数列 · 选择性必修第二册导数",
        point: "放缩是把通项换成同向、但能求和或能判断符号的式子。要证小于，只能换成更大的；要证大于，只能换成更小的。",
        twist: "标准题直接裂项。变形题不先对整个函数放缩，而是先求导，把符号交给一个一次因式，参数范围用来保证这个因式只变一次号。",
        misses: [
          "不等号的方向和放缩的方向相反。",
          "等号取不到，仍把范围写成闭区间。",
          "参数范围没有用上，极值点有几个就说不清。",
        ],
        steps: [
          step("先看标准动作：裂项", [
            text("估计 1/2²+1/3²+…+1/n²，n≥2。通项没有现成的求和公式。"),
            text("k≥2 时，k(k−1)<k²，倒数反过来，所以 1/k² < 1/(k(k−1))。而 1/(k(k−1))=1/(k−1)−1/k。"),
            math("\\sum_{k=2}^{n}\\dfrac{1}{k^{2}}<\\sum_{k=2}^{n}\\left(\\dfrac{1}{k-1}-\\dfrac{1}{k}\\right)=1-\\dfrac{1}{n}<1"),
            text("每一项都是严格小于，所以和也严格小于 1。这一步的全部内容就是：方向对，并且换完以后能消项。"),
            text("旁边先放 2025 年第 18 题在 k=1/6 时的曲线，下一步才看它的导数。"),
          ], {
            algebra: "ln2025",
            xmin: -0.35, xmax: 2.2, yAbs: 0.12,
            showZeros: false, showExtrema: false, showTangent: false,
            highlight: { curve: true },
            legend: "蓝线是 k=1/6 时的 f。这一步的裂项还不靠这张图。",
          }),
          step("真题把放缩藏进导数", [
            text("2025 年新高考Ⅱ卷第 18 题给出 f(x)=ln(1+x)−x+(1/2)x²−k x³，0<k<1/3，要证正半轴上只有一个极值点。不要先去放缩 f 本身。"),
            math("f'(x)=\\dfrac{1}{1+x}-1+x-3kx^{2}=\\dfrac{x^{2}(1-3k-3kx)}{1+x}"),
            text("x>0 时分母和 x² 都是正的。0<k<1/3 保证 1−3k>0，于是 1−3k−3kx 只有一个正根。导数只在那里变号，极值点就只有一个。参数范围是这次估计能做完的条件。"),
            text("k=1/6 时这个根是 x=1。绿线是导数，红点是极大值点。"),
          ], {
            algebra: "ln2025",
            xmin: -0.35, xmax: 2.4, yAbs: 0.5,
            showZeros: false, showExtrema: true, showTangent: false,
            extremumKind: "极大",
            g: "deriv", guideX: 1,
            highlight: { extremum: 1 },
            legend: "k=1/6。绿线是 f′，金色虚线标在 x=1，红点是唯一的极大值点。",
          }),
        ],
        drills: [
          { paper: "2025-18", label: "做 2025 Ⅱ卷第 18 题" },
        ],
        jumps: [
          { algebra: "ln2025", label: "打开 k=1/6 的图" },
        ],
      },
      {
        id: "compare",
        title: "比大小构造",
        chapter: "选择性必修第二册 5.3 · 基本不等式",
        point: "比大小是判断一个差的符号。两个数不好直接算时，把这个差写成一个函数在某一点的值，再用导数说明这个函数比端点大还是小。",
        twist: "变形不说“比较 A 和 B”，而把比较藏进零点个数、最小值或基本不等式的等号。先构造，再问范围。",
        misses: [
          "函数在端点不是 0，差的符号就推不回去。",
          "只算出 f'=0，没有看 f' 的符号。",
          "基本不等式的等号取得到，却把范围写成严格大于。",
        ],
        steps: [
          step("例题：比较 ln2 和 2/3", [
            text("比较 ln2 和 2/3，就是看 ln2−2/3 的正负。构造"),
            math("f(x)=\\ln(1+x)-x+\\dfrac{1}{2}x^{2}-\\dfrac{1}{6}x^{3}"),
            text("f(0)=0，f(1)=ln2−2/3。只要 f 在 (0,1] 上不下降，就有 f(1)>0。"),
            text("旁边就是这个 f 的图象：蓝点在 (0, 0)，红点在 (1, ln2−2/3)，红点在横轴上方。"),
          ], {
            algebra: "ln2025",
            xmin: -0.4, xmax: 2.2, yAbs: 0.12,
            showZeros: false, showExtrema: false, showTangent: false,
            guideX: [1],
            highlight: { curve: true },
            marks: [
              { x: 0, label: "f(0)=0", color: "#1e3a5f", dx: -22, dy: -14 },
              { x: 1, label: "f(1)=ln2−2/3", dx: 12, dy: -12 },
            ],
            legend: "蓝线是 f(x)=ln(1+x)−x+(1/2)x²−(1/6)x³。蓝点是 f(0)=0，红点是 f(1)=ln2−2/3，金色虚线标在 x=1。",
          }),
          step("导数把大小交给因式", [
            math("f'(x)=\\dfrac{x^{2}(1-x)}{2(1+x)}"),
            text("0<x<1 时 f'>0。所以 f(1)>f(0)，ln2>2/3。比的是函数值，不必把 ln2 化成小数。"),
            text("图上 (0,1] 这一段加粗成红色，f 在这一段上升，所以 f(1)>f(0)，红点在蓝点上方。"),
          ], {
            algebra: "ln2025",
            xmin: -0.4, xmax: 2.2, yAbs: 0.12,
            showZeros: false, showExtrema: false, showTangent: false,
            guideX: [1],
            highlight: { curve: true },
            band: { from: 0, to: 1 },
            marks: [
              { x: 0, label: "f(0)=0", color: "#1e3a5f", dx: -22, dy: -14 },
              { x: 1, label: "f(1)=ln2−2/3", dx: 12, dy: -12 },
            ],
            legend: "红色加粗的是 f 在 (0,1] 上的一段，这一段上升。蓝点 f(0)=0，红点 f(1)=ln2−2/3 在它上方，所以 ln2>2/3。",
          }),
          step("真题把比较收成最小值", [
            text("2026 年指数填空问两个零点。令 t=2ˣ>0，方程变成 t+4/t=m。由基本不等式 t+4/t≥4，等号在 t=2 取到。和水平线 y=m 有两个交点，就要 m>4。m=4 只有一个交点，不能写进范围。"),
            text("t=2 就是 x=1，函数值是 4。红点是这个极小值，红虚线是那里的切线 y=4。"),
          ], {
            algebra: "hook",
            showZeros: false, showExtrema: true, showTangent: true,
            extremumKind: "极小",
            highlight: { extremum: 1 },
            legend: "红点是极小值 (1, 4)。m=4 只有一个交点，m>4 才有两个。",
          }),
        ],
        drills: [
          { paper: "2026-exp", label: "做 2026 指数填空" },
          { paper: "2025-18", label: "做 2025 Ⅱ卷第 18 题" },
        ],
        jumps: [
          { algebra: "hook", label: "打开对勾函数" },
        ],
      },
      {
        id: "asymptote",
        title: "渐近线",
        chapter: "选择性必修第一册 3.2",
        point: "焦点在 x 轴的双曲线，渐近线是 y=±(b/a)x。直线和渐近线平行时，联立后二次项系数为 0，方程降成一次，不能再套判别式。",
        twist: "变形题往往不直接给 a、b。先用曲线上的点把 a²、b² 求出来，再写渐近线。斜率写反，就会掉进另一个选项。",
        misses: [
          "斜率写成 ±a/b。",
          "和渐近线平行时仍用韦达定理。",
          "两个交点分在左右两支，只检查了一个。",
        ],
        steps: [
          step("2026 题先定 a²、b²", [
            text("双曲线 x²/a²−y²/b²=1 过 (1, 0) 和 (√7/2, 3)。点 (1, 0) 在曲线上，所以 a²=1。"),
            text("把 (√7/2, 3) 代入：7/4−9/b²=1，得 b²=12。渐近线斜率是 ±b/a=±√12=±2√3。"),
            math("y=\\pm 2\\sqrt{3}\\,x"),
            text("选项里的 ±3√2 是把 a、b 的位置乘反了。图上的金色虚线就是这两条渐近线。"),
          ], {
            preset: "hyperbola2026",
            line: "none",
            show: { foci: false, vertices: false, directrix: false, asymptote: true, triangle: false, line: false },
            labelAsymptotes: true,
            highlight: ["curve", "marks", "asymptote"],
            legend: "红点是 (1, 0) 和 (√7/2, 3)。金色虚线是 y=±2√3 x。",
          }),
          step("平行于渐近线时单独写", [
            text("若直线斜率是 2√3 或 −2√3，它和一条渐近线平行。代入后 x² 的系数变成 0，剩下一次方程，交点个数用这个一次方程看，不要写 Δ>0。"),
            text("图上的红线是 y=2√3 x+1，和上支渐近线平行，不经过原点。"),
          ], {
            preset: "hyperbola2026",
            line: { mode: "slope", k: "2*sqrt(3)", m: "1" },
            show: { foci: false, vertices: false, directrix: false, asymptote: true, triangle: false, line: true, chord: false, points: true },
            labelAsymptotes: true,
            highlight: ["line", "asymptote"],
            legend: "红线斜率是 2√3，和一条渐近线平行。交点个数看降次后的一次方程。",
          }),
        ],
        drills: [
          { paper: "2026-hyperbola", label: "做 2026 渐近线选择题" },
        ],
        jumps: [
          { preset: "hyperbola2026", label: "打开 a²=1、b²=12 的图" },
        ],
      },
      {
        id: "moving",
        title: "动点",
        chapter: "选择性必修第一册 3.2 · 3.1",
        point: "动点先写成坐标。动的是曲线上的点、直线上的点，或按一条规则生成的下一点。每动一次，先列出这一次的方程。",
        twist: "变形不一定是一个点沿曲线滑动。2024 年第 19 题规定了下一点怎么来：过上一点作固定斜率的直线，交左支后再关于 y 轴对称。",
        misses: [
          "两个交点里取了右支上的那个。",
          "关于 y 轴对称时把 y 也改了符号。",
          "还没算出第一组新坐标，就开始写通项。",
        ],
        steps: [
          step("先把生成规则走一遍", [
            text("2024 年新高考Ⅱ卷第 19 题：P₁(5, 4) 在 x²−y²=m 上，所以 m=9。过 Pₙ₋₁ 作斜率为 k 的直线，与左支交于 Qₙ₋₁，Pₙ 是 Q 关于 y 轴的对称点。"),
            text("k=1/2 时，过 (5, 4) 的直线是 y=(1/2)x+3/2。联立得 x²−2x−15=0，根是 5 和 −3。左支上的点是 (−3, 0)，对称后 P₂=(3, 0)。"),
            math("x^{2}-\\left(\\dfrac{x}{2}+\\dfrac{3}{2}\\right)^{2}=9"),
            text("后面证明 {xₙ−yₙ} 是等比数列，用的就是这一条递推。第（1）问只要求把 P₂ 算对。"),
          ], {
            preset: "hyperbola2024",
            show: { foci: false, vertices: false, directrix: false, asymptote: true, line: true, chord: true, points: false },
            marks: [
              { x: "5", y: "4", name: "P₁" },
              { x: "-3", y: "0", name: "Q₁" },
              { x: "3", y: "0", name: "P₂" },
            ],
            highlight: ["line", "chord", "marks"],
            legend: "双曲线 x²−y²=9。直线斜率 1/2。P₁(5, 4)，Q₁(−3, 0)，P₂(3, 0)。",
          }),
          step("另一种动法：直线动，交点跟着动", [
            text("2025 年第 16 题里椭圆不动，动的是过定点 (0, −2) 的直线。A、B 是交点。面积条件把斜率定下来，再求弦长。先排除斜率不存在，再设 k。"),
            text("面积为 √2 时 k=±√6/2，弦长是 √5。图上实线是 k>0 的一条，淡红虚线是另一条。"),
          ], {
            preset: "ellipse2025",
            line: { mode: "area" },
            alt: true,
            show: { foci: false, vertices: false, directrix: false, asymptote: false, triangle: true, line: true, chord: true, points: true },
            highlight: ["line", "alt", "triangle", "points"],
            legend: "椭圆 x²/4+y²/2=1。直线过 (0, −2)，面积 √2，|AB|=√5。",
          }),
        ],
        drills: [
          { paper: "2024-19", label: "做 2024 Ⅱ卷第 19 题" },
          { paper: "2025-16", label: "做 2025 Ⅱ卷第 16 题" },
        ],
        jumps: [
          { preset: "hyperbola2024", label: "打开 P₁ 和左支交点" },
          { preset: "ellipse2025", label: "打开 2025 椭圆动直线" },
        ],
      },
      {
        id: "extreme",
        title: "极值点",
        chapter: "选择性必修第二册第五章",
        point: "极值点是导数变号的点。f'=0 只是候选。左正右负是极大，左负右正是极小。",
        twist: "变形把顺序倒过来：不求极值点，而告诉你某个点是极值点，让你反求参数。奇函数还会把极小翻成另一侧的极大。",
        misses: [
          "导数为 0 就写成极值点，没有看左右符号。",
          "乘积函数只对其中一个因式求导，漏了其余因式在该点的值。",
          "奇函数两侧的极大、极小写反。",
        ],
        steps: [
          step("已知极值点，反求参数", [
            text("2025 年第 13 题：x=2 是 f(x)=(x−1)(x−2)(x−a) 的极值点，求 f(0)。在因式 x−2 等于 0 的点，导数等于 1 乘上另外两个因式。"),
            math("f'(2)=(2-1)(2-a)=2-a"),
            text("令 f'(2)=0，得 a=2。于是 f(x)=(x−1)(x−2)²，f(0)=−4。x=2 是重因式对应的极小值点，不是一个随便的驻点。"),
            text("图上 x=2 处函数值是 0，切线贴着横轴。"),
          ], {
            algebra: "fill2025",
            showZeros: true, showExtrema: true, showTangent: true,
            highlight: { extremum: 2 },
            legend: "f(x)=(x−1)(x−2)²。红点 x=2 是极小值，f(0)=−4。",
          }),
          step("对称会把极值类型反过来", [
            text("2025 年第 10 题只给出 x>0 的表达式。右半边 x=1 是极小值点。奇函数关于原点对称，所以 x=−1 是极大值点。选项若把两侧写成同一种极值，就错了。"),
            text("图只画 x>0 的那一支，红点是 x=1 的极小值。左半边要按奇函数翻过去。"),
          ], {
            algebra: "odd2025",
            showZeros: false, showExtrema: true, showTangent: true,
            extremumKind: "极小",
            highlight: { extremum: 1 },
            legend: "x>0 时 f(x)=(x²−3)eˣ+2。红点是极小值 x=1。",
          }),
        ],
        drills: [
          { paper: "2025-13", label: "做 2025 Ⅱ卷第 13 题" },
          { paper: "2025-10", label: "做 2025 Ⅱ卷第 10 题" },
          { paper: "2025-18", label: "做 2025 Ⅱ卷第 18 题" },
        ],
        jumps: [
          { algebra: "fill2025", label: "打开第 13 题的函数" },
          { algebra: "odd2025", label: "打开第 10 题的右半边" },
        ],
      },
      {
        id: "sequence",
        title: "数列构造",
        chapter: "选择性必修第一册第四章 · 第二章",
        point: "构造是写出一个新数列，让它刚好满足等差或等比的定义。常见的是 aₙ+Sₙ、1/aₙ，以及由点列坐标相减得到的数列。",
        twist: "变形题的选项里会放一个恒成立的新数列。它不是猜出来的：先求出通项，再相加或相减，才看得出公比或常数。",
        misses: [
          "公比还没求出来，就用选项里的通项去验算。",
          "只对某一个 n 成立，就说对所有 n 成立。",
          "点列的递推还没写完，就开始证明新数列是等比。",
        ],
        steps: [
          step("先求通项，再构造", [
            text("2025 年第 9 题：等比数列 q>0，S₃=7，a₃=1。由 a₃=a₁q²=1 和 S₃=a₁(1+q)+1=7，解得 q=1/2，a₁=4。"),
            text("于是 aₙ=2^(3−n)，Sₙ=8(1−2^(−n))。选项里的 aₙ+Sₙ=8 是这两式相加，对每个 n 都成立。a₅=1/9 和 S₅=8 是用错了通项。"),
            math("a_{n}+S_{n}=2^{3-n}+8\\left(1-2^{-n}\\right)=8"),
            text("这一步的图先只标 P₁。点列造出的新数列在下一步。"),
          ], {
            preset: "hyperbola2024",
            line: "none",
            show: { foci: false, vertices: false, directrix: false, asymptote: true, triangle: false, line: false },
            marks: [{ x: "5", y: "4", name: "P₁" }],
            highlight: ["curve", "marks"],
            legend: "先看到 x²−y²=9 和 P₁(5, 4)。直线还没画。",
          }),
          step("几何里的构造也是同一件事", [
            text("2024 年第 19 题先按动点规则得到 Pₙ，再看 xₙ−yₙ。等比数列是算完递推以后识别出来的，不是先假设公比。第（1）问的 P₂=(3, 0) 是后面构造的起点。"),
            text("k=1/2 时左支交点是 Q₁(−3, 0)，关于 y 轴对称得到 P₂(3, 0)。"),
          ], {
            preset: "hyperbola2024",
            show: { foci: false, vertices: false, directrix: false, asymptote: true, line: true, chord: true, points: false },
            marks: [
              { x: "5", y: "4", name: "P₁" },
              { x: "-3", y: "0", name: "Q₁" },
              { x: "3", y: "0", name: "P₂" },
            ],
            highlight: ["line", "marks"],
            legend: "直线 y=(1/2)x+3/2。P₁(5, 4)，Q₁(−3, 0)，P₂(3, 0)。",
          }),
        ],
        drills: [
          { paper: "2025-9", label: "做 2025 Ⅱ卷第 9 题" },
          { paper: "2024-19", label: "做 2024 Ⅱ卷第 19 题" },
        ],
        jumps: [
          { preset: "hyperbola2024", label: "打开点列的第一张图" },
        ],
      },
    ],
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
