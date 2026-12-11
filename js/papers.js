/* 近年新高考Ⅱ卷里核对过题干的题。过程是按人教 A 版重写的，不是整卷照搬。 */
(function (root) {
  const provinces = "四川、重庆、云南、贵州、陕西、广西、辽宁、吉林、黑龙江、甘肃、山西、内蒙古、宁夏、青海、新疆、西藏、海南";
  const text = (v, ink) => {
    const item = { t: "text", v: v };
    if (ink) item.ink = ink;
    return item;
  };
  const math = (v) => ({ t: "math", v: v });
  const step = (title, paras, view) => {
    const item = { title: title, paras: paras };
    if (view) item.view = view;
    return item;
  };

  root.ChuanPapers = {
    papers: [
      { id: "2026-ii", year: 2026, name: "新高考Ⅱ卷", provinces: provinces },
      { id: "2025-ii", year: 2025, name: "新高考Ⅱ卷", provinces: provinces },
      { id: "2024-ii", year: 2024, name: "新高考Ⅱ卷", provinces: "当年使用新高考Ⅱ卷的省份。四川从 2025 年起改用Ⅱ卷。" },
    ],
    items: [
      {
        id: "2026-complex", paper: "2026-ii", no: 1, type: "single", score: 5, topic: "复数",
        stem: "（1−3i）² = （ ）",
        options: ["−8+6i", "−8−6i", "8+6i", "8−6i"],
        answer: "B",
        steps: [step("按完全平方展开", [
          text("i²=−1。（1−3i）²=1−2·1·3i+(3i)²=1−6i+9i²=1−6i−9。"),
          math("(1-3i)^{2}=-8-6i"),
        ])],
      },
      {
        id: "2026-set", paper: "2026-ii", no: null, type: "single", score: 5, topic: "集合",
        stem: "已知集合 A={0,1,3,6,9}，B={x | √x = x}，则 A∩B = （ ）",
        options: ["{0,1}", "{3,6}", "{0,1,9}", "{0,3,9}"],
        answer: "A",
        steps: [step("先把描述法写成方程", [
          text("√x=x 要求 x≥0，两边平方得 x=x²，即 x(x−1)=0。非负根只有 0 和 1。"),
          text("A 里同时在 B 中的是 0 和 1。3、6、9 开方以后都不是自己。"),
          math("A\\cap B=\\{0,1\\}"),
        ])],
      },
      {
        id: "2026-vector", paper: "2026-ii", no: null, type: "blank", score: 5, topic: "向量",
        stem: "已知 |a+b|=1，|a−b|=√3，则 a·b = ______。",
        answer: "−1/2",
        figureNote: "深蓝箭头从起点 O 画到终点。这是 |a|=|b|=1 的一种放法，夹角 120° 只属于这张图。红箭头是 a+b 和 a−b。",
        board: {
          kind: "vector",
          vectors: [
            { id: "a", from: [0, 0], to: ["1/2", "√3/2"], name: "a", end: "终点 (1/2, √3/2)", role: "given" },
            { id: "b", from: [0, 0], to: ["1/2", "-√3/2"], name: "b", end: "终点 (1/2, −√3/2)", role: "given" },
            { id: "sum", from: [0, 0], to: [1, 0], name: "a+b", end: "终点 (1, 0)", role: "result", tag: "|a+b|=1" },
            { id: "diff", from: [0, 0], to: [0, "√3"], name: "a−b", end: "终点 (0, √3)", role: "result", tag: "|a−b|=√3" },
          ],
          angles: [
            { id: "ab", at: [0, 0], a: "a", b: "b", label: "120°" },
          ],
          notes: [
            { id: "dot", text: "a·b=−1/2", role: "result" },
          ],
        },
        steps: [
          step("两边平方，把模长化成数量积", [
            text("教材里 |u|²=u·u。"),
            math("|a+b|^{2}=|a|^{2}+|b|^{2}+2a\\cdot b=1"),
            math("|a-b|^{2}=|a|^{2}+|b|^{2}-2a\\cdot b=3"),
            text("两式相减：4 a·b = 1−3 = −2，所以 a·b=−1/2。这一问的选项在不同转载里顺序不一样，数值是 −1/2。"),
            text("方向题目没给。图上取 |a|=|b|=1 的一种放法：a 的终点是 (1/2, √3/2)，b 的终点是 (1/2, −√3/2)，夹角 120°。换一个方向，数量积仍是 −1/2。"),
          ], { show: ["a", "b", "ab"] }),
          step("把 a+b 和 a−b 画出来", [
            text("同一放法下，a+b 的终点是 (1, 0)，模长 1；a−b 的终点是 (0, √3)，模长 √3。红箭头是这两个运算结果。"),
          ], {
            show: ["a", "b", "ab", "sum", "diff", "dot"],
            labelShift: {
              "angle:ab": [-118, 4],
              "tag:sum": [44, 0],
              "tag:diff": [140, -30],
              "end:a": [-44, 4],
            },
          }),
        ],
      },
      {
        id: "2026-hyperbola", paper: "2026-ii", no: null, type: "single", score: 5, topic: "双曲线",
        conic: "hyperbola2026",
        stem: "双曲线 C：x²/a² − y²/b² = 1（a>0，b>0）过点 (1, 0) 和 (√7/2, 3)，则渐近线方程为（ ）",
        options: ["y=±3√2 x", "y=±2√3 x", "y=±(√3/6) x", "y=±(√2/6) x"],
        answer: "B",
        figureNote: "红点是题目给出的 (1, 0) 和 (√7/2, 3)。金色虚线是渐近线，旁边标了 y=±2√3 x。",
        steps: [
          step("用顶点定 a²", [
            text("点 (1, 0) 在双曲线上，所以 1/a²=1，a²=1。焦点在 x 轴上，渐近线是 y=±(b/a)x。"),
          ], {
            line: "none",
            show: { foci: false, vertices: false, directrix: false, asymptote: false, triangle: false, line: false, chord: false, points: false },
            marks: [{ x: "1", y: "0", name: "(1, 0)", dx: 8, dy: -16 }],
            labelAsymptotes: false,
            highlight: ["curve", "marks"],
          }),
          step("代入另一个点", [
            text("把 (√7/2, 3) 代入：7/4 − 9/b² = 1，于是 9/b²=3/4，b²=12。"),
          ], {
            line: "none",
            show: { foci: false, vertices: false, directrix: false, asymptote: false, triangle: false, line: false, chord: false, points: false },
            marks: [
              { x: "1", y: "0", name: "(1, 0)", dx: 8, dy: -16 },
              { x: "√7/2", y: "3", name: "(√7/2, 3)", dx: 14, dy: 22 },
            ],
            labelAsymptotes: false,
            highlight: ["curve", "marks"],
          }),
          step("写出渐近线", [
            math("y=\\pm\\sqrt{12}\\,x=\\pm 2\\sqrt{3}\\,x"),
          ], {
            line: "none",
            show: { foci: false, vertices: false, directrix: false, asymptote: true, triangle: false, line: false, chord: false, points: false },
            marks: [
              { x: "1", y: "0", name: "(1, 0)", dx: 8, dy: -16 },
              { x: "√7/2", y: "3", name: "(√7/2, 3)", dx: 14, dy: 22 },
            ],
            labelAsymptotes: true,
            highlight: ["curve", "marks", "asymptote"],
          }),
        ],
      },
      {
        id: "2026-seq", paper: "2026-ii", no: null, type: "blank", score: 5, topic: "数列",
        stem: "Sₙ 为等差数列 {aₙ} 的前 n 项和。若 a₁=−1，a₄=5，则 S₆ = ______。",
        answer: "24",
        figureNote: "条形是 aₙ 或 Sₙ，数值标在条上。aₙ 的公差是 2。红色的 S₆=24。",
        board: {
          kind: "bars",
          series: [
            {
              id: "a", name: "aₙ",
              bars: [
                { n: 1, label: "−1", value: -1 }, { n: 2, label: "1", value: 1 },
                { n: 3, label: "3", value: 3 }, { n: 4, label: "5", value: 5 },
                { n: 5, label: "7", value: 7 }, { n: 6, label: "9", value: 9 },
              ],
            },
            {
              id: "s", name: "Sₙ",
              bars: [
                { n: 1, label: "−1", value: -1 }, { n: 2, label: "0", value: 0 },
                { n: 3, label: "3", value: 3 }, { n: 4, label: "8", value: 8 },
                { n: 5, label: "15", value: 15 }, { n: 6, label: "24", value: 24 },
              ],
            },
          ],
        },
        steps: [
          step("先求公差", [
            text("a₄−a₁=3d，所以 5−(−1)=3d，d=2。"),
            text("于是 aₙ=−1+(n−1)·2=2n−3。图上 a₁=−1，a₄=5，后面两项 a₅=7、a₆=9。"),
          ], { series: "a", highlight: [1, 4] }),
          step("再用求和公式", [
            math("S_n=\\dfrac{n}{2}\\big(2a_1+(n-1)d\\big)=n(n-2)"),
            text("S₆=6×4=24。也可以用 S₆=6/2·(a₁+a₆)，a₆=−1+10=9，3×8=24。"),
          ], { series: "s", highlight: [6] }),
        ],
      },
      {
        id: "2026-exp", paper: "2026-ii", no: null, type: "blank", score: 5, topic: "指数函数",
        algebra: "hook",
        stem: "若 f(x)=2ˣ + 2^(2−x) − m 有两个零点，则 m 的取值范围是 ______。有的转载把第二项写成 2^(−x)，那一版的答案不同；这里按 2^(2−x) 演算。",
        answer: "m>4",
        steps: [step("换元后看成对勾函数", [
          text("令 t=2ˣ>0，则 2^(2−x)=4/t。方程变成 t+4/t=m。"),
          text("由基本不等式，t+4/t ≥ 2√(t·4/t)=4，等号当 t=2，即 x=1 时取到。图上的最低点是 (1, 4)。"),
          text("y=m 和这条曲线有两个交点，就要 m>4。m=4 时只有一个零点，不能写进范围。"),
        ])],
      },
      {
        id: "2026-triangle", paper: "2026-ii", no: null, type: "written", score: 15, topic: "解三角形",
        stem: "在 △ABC 中，cos B=3/4，且 cos²(A+C)+sin A sin C=1。（1）证明 △ABC 是钝角三角形；（2）若面积为 √7/4，求周长。",
        answer: "周长 3+√2",
        figureNote: "B 放在原点，BC 在 x 轴上。金色虚线是 A 到 BC 延长线的高。边是 1、√2、2，钝角在 C。",
        board: {
          kind: "triangle",
          points: { A: ["3/2", "√7/2"], B: [0, 0], C: [1, 0] },
          sides: [
            { id: "a", a: "B", b: "C", label: "1" },
            { id: "b", a: "A", b: "C", label: "√2" },
            { id: "c", a: "A", b: "B", label: "2" },
          ],
          angles: [
            { id: "B", at: "B", label: "cos B=3/4" },
            { id: "C", at: "C", label: "钝角", role: "result" },
          ],
          aux: [
            { id: "ext", from: "C", to: ["3/2", 0] },
            { id: "h", from: "A", to: ["3/2", 0], label: "√7/2" },
          ],
          right: [{ id: "foot", at: ["3/2", 0], u: [0, 1], v: [-1, 0] }],
          notes: [{ id: "peri", text: "周长 3+√2", role: "result" }],
        },
        steps: [
          step("先用内角和把 A+C 换成 B", [
            text("A+B+C=π，所以 A+C=π−B，cos(A+C)=−cos B=−3/4。"),
            text("代入已知：cos²B + sin A sin C = 1，于是 sin A sin C = sin²B。cos B=3/4>0，B 是锐角，sin B=√7/4，sin²B=7/16。"),
          ], { show: ["B"] }),
          step("看 cos A cos C 的符号", [
            text("和差公式：cos(A−C)=2 sin A sin C + cos(A+C)=2·(7/16)+(−3/4)=1/8。"),
            math("\\cos A\\cos C=\\dfrac{\\cos(A+C)+\\cos(A-C)}{2}=\\dfrac{-3/4+1/8}{2}=-\\dfrac{5}{16}<0"),
            text("三角形里两个角不能同时是钝角，所以 A、C 里恰好有一个是钝角。△ABC 是钝角三角形。"),
          ], { show: ["B", "C"] }),
          step("用面积求三边", [
            text("面积 (1/2)ac sin B = √7/4。sin B=√7/4，所以 (1/2)ac·√7/4=√7/4，ac=2。"),
            text("由正弦定理 a=2R sin A，c=2R sin C，ac=4R²·(7/16)=2，得 R²=8/7。"),
            text("b=2R sin B=√2。再由 a+c=2R(sin A+sin C)，化成半角以后得 a+c=3。a、c 是 t²−3t+2=0 的两根，即 1 和 2。"),
            math("a+b+c=3+\\sqrt{2}"),
            text("核对：边 1、√2、2。cos C=(1+2−4)/(2·1·√2)=−√2/4<0，钝角在 C，和（1）一致。"),
            text("虚线是 A 向 BC 延长线作的高，长度是 c sin B=2·√7/4=√7/2。垂足在 BC 外面，所以钝角在 C。面积 (1/2)·1·√7/2=√7/4。"),
          ], { show: ["B", "C", "a", "b", "c", "h", "ext", "foot", "peri"] }),
        ],
      },
      {
        id: "2026-deriv", paper: "2026-ii", no: null, type: "written", score: 17, topic: "导数",
        algebra: "deriv2026",
        stem: "已知 f(x)=x eˣ + a x + b，曲线 y=f(x) 在点 (0, f(0)) 处的切线为 y=−2x+1。（1）求 a、b。第（2）（3）问是含参不等式，这里先把切线和函数画出来。",
        answer: "a=−3，b=1",
        steps: [step("切点给出函数值，斜率给出导数值", [
          text("f(0)=b。切线过 (0, 1)，所以 b=1。"),
          math("f'(x)=e^{x}+xe^{x}+a"),
          text("切线斜率是 −2，所以 f'(0)=1+a=−2，a=−3。"),
          math("f(x)=xe^{x}-3x+1"),
          text("图上红线就是 y=−2x+1。后面两问要讨论 x>0 时的不等式，先看清这条切线和极小值在切点右侧。"),
        ])],
      },
      {
        id: "2025-1", paper: "2025-ii", no: 1, type: "single", score: 5, topic: "统计",
        stem: "样本数据 2，8，14，16，20 的平均数为（ ）",
        options: ["8", "9", "12", "18"],
        answer: "C",
        steps: [step("平均数是总和除以个数", [
          math("\\bar{x}=\\dfrac{2+8+14+16+20}{5}=\\dfrac{60}{5}=12"),
        ])],
      },
      {
        id: "2025-2", paper: "2025-ii", no: 2, type: "single", score: 5, topic: "复数",
        stem: "已知 z=1+i，则 1/(z−1) = （ ）",
        options: ["−i", "i", "−1", "1"],
        answer: "A",
        steps: [step("先代入，再除以 i", [
          text("z−1=i。1/i = −i，因为 i·(−i)=−i²=1。"),
          math("\\dfrac{1}{z-1}=-i"),
        ])],
      },
      {
        id: "2025-3", paper: "2025-ii", no: 3, type: "single", score: 5, topic: "集合",
        stem: "已知集合 A={−4,0,1,2,8}，B={x | x³=x}，则 A∩B = （ ）",
        options: ["{0,1,2}", "{1,2,8}", "{2,8}", "{0,1}"],
        answer: "D",
        steps: [step("解方程再取公共元素", [
          text("x³−x=x(x−1)(x+1)=0，所以 B={−1,0,1}。"),
          text("A 里出现的是 0 和 1。−4、2、8 都不在 B 里。"),
          math("A\\cap B=\\{0,1\\}"),
        ])],
      },
      {
        id: "2025-4", paper: "2025-ii", no: 4, type: "single", score: 5, topic: "不等式",
        algebra: "ineq2025",
        stem: "不等式 (x−4)/(x−1) ≥ 2 的解集是（ ）",
        options: ["{x | −2≤x≤1}", "{x | x≤−2}", "{x | −2≤x<1}", "{x | x>1}"],
        answer: "C",
        steps: [step("移项通分，分母不能是 0", [
          text("x≠1。移项："),
          math("\\dfrac{x-4}{x-1}-2=\\dfrac{-x-2}{x-1}\\ge 0"),
          text("等价于 (x+2)/(x−1) ≤ 0，并且 x≠1。数轴上 −2 和 1 把直线分成三段，负的一段是 −2≤x<1。"),
          text("图上浅色是 (x+2)/(x−1)≤0 的部分，x=1 是间断，不能取等。"),
        ])],
      },
      {
        id: "2025-5", paper: "2025-ii", no: 5, type: "single", score: 5, topic: "解三角形",
        stem: "在 △ABC 中，BC=2，AC=1+√3，AB=√6，则 ∠A = （ ）",
        options: ["45°", "60°", "120°", "135°"],
        answer: "A",
        figureNote: "三边是 BC=2、AC=1+√3、AB=√6。红色的 45° 是 ∠A。金色虚线是 C 到 AB 的高。",
        board: {
          kind: "triangle",
          points: {
            A: [0, 0],
            B: ["√6", 0],
            C: ["(√2+√6)/2", "(√2+√6)/2"],
          },
          sides: [
            { id: "a", a: "B", b: "C", label: "2" },
            { id: "b", a: "A", b: "C", label: "1+√3" },
            { id: "c", a: "A", b: "B", label: "√6" },
          ],
          angles: [
            { id: "A", at: "A", label: "45°", role: "result" },
          ],
          aux: [
            { id: "h", from: "C", to: ["(√2+√6)/2", 0] },
          ],
          right: [
            { id: "foot", at: ["(√2+√6)/2", 0], u: [0, 1], v: [-1, 0] },
          ],
        },
        steps: [
          step("先标出三边", [
            text("a=BC=2，b=AC=1+√3，c=AB=√6。角 A 的对边是 BC。"),
          ], { show: ["a", "b", "c"] }),
          step("余弦定理，角 A 的对边是 BC", [
            math("\\cos A=\\dfrac{b^{2}+c^{2}-a^{2}}{2bc}=\\dfrac{(1+\\sqrt{3})^{2}+6-4}{2(1+\\sqrt{3})\\sqrt{6}}=\\dfrac{\\sqrt{2}}{2}"),
            text("A 是三角形内角，所以 A=45°。虚线是 C 到 AB 的高，直角在垂足。"),
          ], { show: ["a", "b", "c", "A", "h", "foot"] }),
        ],
      },
      {
        id: "2025-6", paper: "2025-ii", no: 6, type: "single", score: 5, topic: "抛物线",
        conic: "parabola2025",
        stem: "抛物线 C：y²=2px（p>0）的焦点为 F，点 A 在 C 上。过 A 作准线的垂线，垂足为 B。若直线 BF 的方程为 y=−2x+2，则 |AF| = （ ）",
        options: ["3", "4", "5", "6"],
        answer: "C",
        steps: [step("先用直线定出 p，再用焦半径", [
          text("焦点 F=(p/2, 0)，准线 x=−p/2。直线 y=−2x+2 过 (1, 0)，而 F 在 BF 上，所以 F=(1, 0)，p=2。方程是 y²=4x。"),
          text("B 是 A 在准线上的垂足，所以 B 与 A 纵坐标相同。直线斜率为 −2，设 A=(x₀, y₀)，则 B=(−1, y₀)，斜率 (0−y₀)/(1−(−1))=−y₀/2=−2，得 y₀=4。"),
          text("A 在抛物线上：16=4x₀，x₀=4。焦半径 |AF|=x₀+p/2=4+1=5。"),
          text("图上的直线是 BF，不是要求的线段 AF。不要把这条直线截出的弦长当成答案。"),
        ])],
      },
      {
        id: "2025-7", paper: "2025-ii", no: 7, type: "single", score: 5, topic: "数列",
        stem: "记 Sₙ 为等差数列 {aₙ} 的前 n 项和。若 S₃=6，S₅=−5，则 S₆ = （ ）",
        options: ["−20", "−15", "−10", "−5"],
        answer: "B",
        figureNote: "先标出已知的 S₃=6、S₅=−5，再看 aₙ 的公差 −3，最后 S₆=−15。",
        board: {
          kind: "bars",
          series: [
            {
              id: "given", name: "Sₙ",
              axis: [1, 2, 3, 4, 5, 6],
              bars: [
                { n: 3, label: "6", value: 6 },
                { n: 5, label: "−5", value: -5 },
              ],
            },
            {
              id: "a", name: "aₙ",
              bars: [
                { n: 1, label: "5", value: 5 }, { n: 2, label: "2", value: 2 },
                { n: 3, label: "−1", value: -1 }, { n: 4, label: "−4", value: -4 },
                { n: 5, label: "−7", value: -7 }, { n: 6, label: "−10", value: -10 },
              ],
            },
            {
              id: "s", name: "Sₙ",
              bars: [
                { n: 1, label: "5", value: 5 }, { n: 2, label: "7", value: 7 },
                { n: 3, label: "6", value: 6 }, { n: 4, label: "2", value: 2 },
                { n: 5, label: "−5", value: -5 }, { n: 6, label: "−15", value: -15 },
              ],
            },
          ],
        },
        steps: [
          step("用 Sₙ 的公式列方程组", [
            text("S₃=3(a₁+d)=6，所以 a₁+d=2。S₅=5(a₁+2d)=−5，所以 a₁+2d=−1。"),
          ], { series: "given", highlight: [3, 5] }),
          step("解出公差和首项", [
            text("相减得 d=−3，a₁=5。aₙ=5+(n−1)(−3)=8−3n。"),
          ], { series: "a", highlight: [1] }),
          step("求 S₆", [
            text("S₆=6/2·(2·5+5·(−3))=3·(10−15)=−15。"),
          ], { series: "s", highlight: [6] }),
        ],
      },
      {
        id: "2025-8", paper: "2025-ii", no: 8, type: "single", score: 5, topic: "三角",
        stem: "已知 0<α<π，cos(α/2)=√5/5，则 sin(α−π/4) = （ ）",
        options: ["√2/10", "√2/5", "3√2/10", "7√2/10"],
        answer: "D",
        steps: [step("先求 sin(α/2)，再求 sin α、cos α", [
          text("α/2 在 (0, π/2) 内，正弦为正。sin(α/2)=√(1−1/5)=2/√5。"),
          math("\\sin\\alpha=2\\sin\\dfrac{\\alpha}{2}\\cos\\dfrac{\\alpha}{2}=\\dfrac{4}{5},\\quad \\cos\\alpha=\\dfrac{1}{5}-\\dfrac{4}{5}=-\\dfrac{3}{5}"),
          math("\\sin\\left(\\alpha-\\dfrac{\\pi}{4}\\right)=\\dfrac{\\sqrt{2}}{2}\\left(\\dfrac{4}{5}+\\dfrac{3}{5}\\right)=\\dfrac{7\\sqrt{2}}{10}"),
        ])],
      },
      {
        id: "2025-9", paper: "2025-ii", no: 9, type: "multi", score: 6, topic: "数列",
        stem: "记 Sₙ 为等比数列 {aₙ} 的前 n 项和，公比 q>0。若 S₃=7，a₃=1，则（ ）",
        options: ["q=1/2", "a₅=1/9", "S₅=8", "aₙ+Sₙ=8"],
        answer: "AD",
        optionFigs: [
          {
            verdict: "对", ink: "navy", caption: "公比 q=1/2，蓝条按 1/2 缩小",
            board: { kind: "bars", series: [{ id: "a", name: "aₙ", bars: [
              { n: 1, label: "4", value: 4 }, { n: 2, label: "2", value: 2 }, { n: 3, label: "1", value: 1 },
              { n: 4, label: "1/2", value: "1/2" }, { n: 5, label: "1/4", value: "1/4" },
            ] }] },
            view: { series: "a" },
          },
          {
            verdict: "错", ink: "red", caption: "a₅=1/4，不是 1/9",
            board: { kind: "bars", series: [{ id: "a", name: "aₙ", bars: [
              { n: 1, label: "4", value: 4 }, { n: 2, label: "2", value: 2 }, { n: 3, label: "1", value: 1 },
              { n: 4, label: "1/2", value: "1/2" }, { n: 5, label: "1/4", value: "1/4" },
            ] }] },
            view: { series: "a", highlight: [5] },
          },
          {
            verdict: "错", ink: "red", caption: "S₅=31/4，金色虚线 8 在它上面",
            board: { kind: "bars", series: [{ id: "s", name: "Sₙ", guide: { y: 8, label: "8" }, bars: [
              { n: 1, label: "4", value: 4 }, { n: 2, label: "6", value: 6 }, { n: 3, label: "7", value: 7 },
              { n: 4, label: "15/2", value: "15/2" }, { n: 5, label: "31/4", value: "31/4" },
            ] }] },
            view: { series: "s", highlight: [5] },
          },
          {
            verdict: "对", ink: "navy", caption: "每一项 aₙ+Sₙ 都是 8",
            board: { kind: "bars", series: [{ id: "sum", name: "aₙ+Sₙ", bars: [
              { n: 1, label: "8", value: 8 }, { n: 2, label: "8", value: 8 }, { n: 3, label: "8", value: 8 },
              { n: 4, label: "8", value: 8 }, { n: 5, label: "8", value: 8 },
            ] }] },
            view: { series: "sum" },
          },
        ],
        figureNote: "aₙ 的公比是 1/2，a₅=1/4，不是 1/9。Sₙ 在金色虚线 8 的下面，S₅=31/4。aₙ+Sₙ=8。",
        board: {
          kind: "bars",
          series: [
            {
              id: "a", name: "aₙ",
              bars: [
                { n: 1, label: "4", value: 4 }, { n: 2, label: "2", value: 2 },
                { n: 3, label: "1", value: 1 }, { n: 4, label: "1/2", value: "1/2" },
                { n: 5, label: "1/4", value: "1/4" },
              ],
            },
            {
              id: "s", name: "Sₙ",
              bars: [
                { n: 1, label: "4", value: 4 }, { n: 2, label: "6", value: 6 },
                { n: 3, label: "7", value: 7 }, { n: 4, label: "15/2", value: "15/2" },
                { n: 5, label: "31/4", value: "31/4" },
              ],
              guide: { y: 8, label: "8" },
            },
          ],
        },
        steps: [
          step("由 a₃ 和 S₃ 解公比", [
            text("a₃=a₁ q²=1。S₃=a₁+a₁q+a₁q²=a₁(1+q)+1=7，所以 a₁(1+q)=6。"),
            text("a₁=1/q²，于是 (1+q)/q²=6，6q²−q−1=0，(3q+1)(2q−1)=0。q>0，所以 q=1/2，a₁=4。"),
            text("a₅=4·(1/2)⁴=1/4，不是 1/9。", "red"),
          ], { series: "a", highlight: [3, 5] }),
          step("看前 n 项和", [
            text("S₅=4·(1−(1/2)⁵)/(1/2)=31/4，不是 8。", "red"),
            text("Sₙ=8(1−2^(−n))，aₙ=2^(3−n)，所以 aₙ+Sₙ=8 对每个 n 都成立。选 A、D。金色虚线是 8，S₅ 在它下面。", "navy"),
          ], { series: "s", highlight: [3, 5] }),
        ],
      },
      {
        id: "2025-10", paper: "2025-ii", no: 10, type: "multi", score: 6, topic: "函数",
        algebra: "odd2025",
        stem: "已知 f(x) 是定义在 R 上的奇函数，且当 x>0 时 f(x)=(x²−3)eˣ+2，则（ ）",
        options: ["f(0)=0", "当 x<0 时，f(x)=−(x²−3)e^(−x)−2", "f(x)≥2 当且仅当 x≥√3", "x=−1 是 f(x) 的极大值点"],
        answer: "ABD",
        optionFigs: [
          {
            verdict: "对", ink: "navy", caption: "奇函数过原点，f(0)=0",
            board: { kind: "plot", xmin: -2, xmax: 2, curves: [{ id: "odd" }], marks: [{ x: 0, y: 0, label: "f(0)=0" }] },
          },
          {
            verdict: "对", ink: "navy", caption: "左半边就是 −(x²−3)e^{−x}−2",
            board: { kind: "plot", xmin: -2.2, xmax: 0.4, curves: [{ id: "oddLeft" }], marks: [{ x: -1, y: "odd", label: "x=−1" }] },
          },
          {
            verdict: "错", ink: "red", caption: "f(−1)=2e−2>2，−1 不在 x≥√3 里",
            board: {
              kind: "plot", xmin: -2, xmax: 2.2, curves: [{ id: "odd" }],
              guides: [{ axis: "y", at: 2, label: "y=2" }, { axis: "x", at: "√3", label: "x=√3" }],
              marks: [{ x: -1, y: "odd", label: "2e−2", role: "result" }],
            },
          },
          {
            verdict: "对", ink: "red", caption: "x=1 的极小对称到 x=−1 的极大",
            board: {
              kind: "plot", xmin: -2, xmax: 2, curves: [{ id: "odd" }],
              marks: [
                { x: -1, y: "odd", label: "极大", role: "result" },
                { x: 1, y: "odd", label: "极小" },
              ],
            },
          },
        ],
        steps: [
          step("奇函数先定 f(0) 和左半边", [
            text("f(0)=−f(0)，所以 f(0)=0。A 对。", "navy"),
            text("x<0 时令 t=−x>0，f(x)=−f(t)=−(x²−3)e^(−x)−2。B 对。"),
          ]),
          step("右半边求导，再翻到左边", [
            text("x>0 时 f'(x)=(x²+2x−3)eˣ=(x+3)(x−1)eˣ。正半轴上只有 x=1 使导数为 0，并且左负右正，是极小值。"),
            text("奇函数的图象关于原点对称，x=1 的极小对应 x=−1 的极大。D 对。", "red"),
            text("x>0 时 f(x)≥2 等价于 x≥√3。但 f(−1)=2e−2>2，而 −1 不在 x≥√3 里。C 的“当且仅当”不成立。", "red"),
            text("坐标系里画的是 x>0 的表达式，切线取在极小值点 x=1。左半边要用奇函数翻过去，不能把这张图当成整个 f。"),
          ]),
        ],
      },
      {
        id: "2025-12", paper: "2025-ii", no: 12, type: "blank", score: 5, topic: "向量",
        stem: "已知 a=(x, 1)，b=(x−1, 2x)，且 a ⊥ (a−b)，则 |a| = ______。",
        answer: "√2",
        figureNote: "a 的终点是 (1, 1)，b 的终点是 (0, 2)。红箭头是 a−b=(1, −1)，和 a 的夹角是 90°。|a|=√2。",
        board: {
          kind: "vector",
          vectors: [
            { id: "a", from: [0, 0], to: [1, 1], name: "a", end: "终点 (1, 1)", role: "given" },
            { id: "b", from: [0, 0], to: [0, 2], name: "b", end: "终点 (0, 2)", role: "given" },
            { id: "diff", from: [0, 0], to: [1, -1], name: "a−b", end: "终点 (1, −1)", role: "result" },
          ],
          angles: [
            { id: "perp", at: [0, 0], a: "a", b: "diff", label: "90°", square: true, role: "result" },
          ],
          notes: [
            { id: "mod", text: "|a|=√2", role: "result" },
          ],
        },
        steps: [
          step("垂直就是数量积为 0", [
            text("a−b=(1, 1−2x)。a·(a−b)=x·1+1·(1−2x)=1−x=0，所以 x=1。"),
            text("于是 a=(1, 1)，b=(0, 2)，a−b=(1, −1)。红箭头和 a 垂直。"),
          ], { show: ["a", "b", "diff", "perp"] }),
          step("代回去求模长", [
            math("|a|=\\sqrt{1^{2}+1^{2}}=\\sqrt{2}"),
          ], { show: ["a", "b", "diff", "perp", "mod"] }),
        ],
      },
      {
        id: "2025-13", paper: "2025-ii", no: 13, type: "blank", score: 5, topic: "导数",
        algebra: "fill2025",
        stem: "若 x=2 是函数 f(x)=(x−1)(x−2)(x−a) 的极值点，则 f(0) = ______。",
        answer: "−4",
        steps: [step("极值点处导数为 0，先定 a", [
          text("把 f 看成 (x−2)·(x−1)(x−a)。在 x=2 处，导数等于后面那个因式在 x=2 的值。"),
          math("f'(2)=(2-1)(2-a)=2-a"),
          text("极值点要求 f'(2)=0，所以 a=2。于是 f(x)=(x−1)(x−2)²，f(0)=−4。"),
          text("图上 x=2 是极小值，切线是横轴；x=4/3 是极大值。f(0)=−4 在纵轴上。"),
        ])],
      },
      {
        id: "2025-14", paper: "2025-ii", no: 14, type: "blank", score: 5, topic: "立体几何",
        solid: "cylinder/measure",
        solidKnown: { r: "4", h: "9" },
        solidBalls: "offset",
        stem: "一个底面半径为 4 cm、高为 9 cm 的封闭圆柱形容器（壁厚不计）内放两个半径相等的铁球，铁球半径的最大值是 ______ cm。",
        answer: "2.5",
        figureNote: "圆柱容器底面半径 4 cm、高 9 cm。里面两个半径相等的铁球画的是最大半径 r=2.5 cm 时的错位放法：下球贴底面和左侧，上球贴顶面和右侧，两球外切。绿色虚线连接两个球心，圆点是切点。虚线轮廓是被侧壁或另一个球挡住的部分。",
        steps: [step("两球错开放置，半径才能最大", [
          text("设铁球半径为 r。半径最大时，两球错开：下球贴底面和一侧，上球贴顶面和另一侧，两球外切。图上画的就是 r=2.5 时的这个位置。"),
          text("这时两球心的高度差是 9−2r，水平距离是 8−2r，球心距等于 2r。"),
          math("(8-2r)^{2}+(9-2r)^{2}=(2r)^{2}"),
          text("展开得 4r²−68r+145=0，即 (2r−5)(2r−29)=0，所以 r=2.5 或 r=14.5。r=14.5 超过容器尺寸，舍去。"),
          text("检验 r=2.5：高度差 9−5=4，水平距离 8−5=3，球心距 √(3²+4²)=5=2r，正好外切。"),
        ], { known: { r: "4", h: "9" }, solidStep: 0 }),
        step("和竖直叠放、水平并排比较", [
          text("两球沿轴线竖直叠放时，总高度 4r≤9，r≤9/4=2.25。"),
          text("两球在同一高度水平并排时，4r≤8，r≤2。"),
          text("错开放置得到 r=2.5，比 2.25 和 2 都大，所以铁球半径的最大值是 2.5 cm。"),
        ], { known: { r: "4", h: "9" }, solidStep: 0 })],
      },
      {
        id: "2025-15", paper: "2025-ii", no: 15, type: "written", score: 13, topic: "三角",
        algebra: "cos2025",
        stem: "已知 f(x)=cos(2x+φ)（0≤φ<π），f(0)=1/2。（1）求 φ；（2）设 g(x)=f(x)+f(x−π/6)，求 g(x) 的值域和单调区间。",
        answer: "φ=π/3；值域 [−√3, √3]",
        steps: [
          step("用 f(0) 定 φ", [
            math("f(0)=\\cos\\varphi=\\dfrac{1}{2},\\quad 0\\le\\varphi<\\pi"),
            text("所以 φ=π/3。"),
          ]),
          step("和角化成一个余弦", [
            text("g(x)=cos(2x+π/3)+cos(2x+π/3−π/3)=cos(2x+π/3)+cos(2x)。"),
            math("g(x)=2\\cos\\left(2x+\\dfrac{\\pi}{6}\\right)\\cos\\dfrac{\\pi}{6}=\\sqrt{3}\\cos\\left(2x+\\dfrac{\\pi}{6}\\right)"),
            text("值域是 [−√3, √3]。"),
            text("令 t=2x+π/6。cos t 在 [2kπ, (2k+1)π] 上递减，对应 x∈[kπ−π/12, kπ+5π/12]；在 [(2k+1)π, (2k+2)π] 上递增，对应 x∈[kπ+5π/12, (k+1)π−π/12]，k∈Z。图上画的是化简后的 g。"),
          ]),
        ],
      },
      {
        id: "2025-16", paper: "2025-ii", no: 16, type: "written", score: 15, topic: "椭圆",
        conic: "ellipse2025",
        motion: "line",
        stem: "椭圆 C：x²/a² + y²/b² = 1（a>b>0）的离心率为 √2/2，长轴长为 4。（1）求 C 的方程；（2）过点 (0, −2) 的直线交 C 于 A、B，O 为原点。若 △OAB 的面积为 √2，求 |AB|。",
        answer: "方程 x²/4 + y²/2 = 1；|AB|=√5",
        steps: [
          step("求出椭圆方程", [
            text("长轴长 4，所以 2a=4，a=2，a²=4。离心率 e=c/a=√2/2，所以 c=√2，c²=2。"),
            math("b^{2}=a^{2}-c^{2}=2,\\quad \\dfrac{x^{2}}{4}+\\dfrac{y^{2}}{2}=1"),
            text("焦点是 (±√2, 0)。图上红点是焦点。", "red"),
            text("蓝点是顶点。", "navy"),
          ], {
            line: "none",
            show: { foci: true, vertices: true, directrix: false, asymptote: false, triangle: false },
            highlight: ["curve", "foci", "vertices"],
          }),
          step("斜率不存在的直线先单独看", [
            text("点 (0, −2) 在 y 轴上。若斜率不存在，直线就是 x=0。"),
            text("它和椭圆交于 (0, √2)、(0, −√2)。这两点和原点都在 y 轴上，三角形面积是 0，不符合题意。"),
          ], {
            line: { mode: "vertical", x: 0 },
            show: { foci: false, vertices: false, directrix: false, asymptote: false, triangle: false, line: true, chord: true, points: true },
            highlight: ["line", "chord", "points"],
          }),
          step("设直线，把面积写成 k 的式子", [
            text("于是设斜率为 k，直线写成 y=kx−2。点 P(0, −2) 标在图上。"),
            text("代入椭圆，去分母后得到 (1+2k²)x²−8kx+4=0。判别式 Δ=16(2k²−1)。要有两个不同交点，就要 k²>1/2。"),
            math("|x_{1}-x_{2}|=\\dfrac{4\\sqrt{2k^{2}-1}}{1+2k^{2}}"),
            text("直线在 y 轴上的截距是 −2，所以 △OAB 的面积恰好等于 |x₁−x₂|。这一步依赖截距是 −2。令面积为 √2。"),
          ], {
            line: "none",
            show: { foci: false, vertices: true, directrix: false, asymptote: false, triangle: false },
            marks: [{ x: 0, y: -2, name: "P" }],
            highlight: ["curve", "marks"],
          }),
          step("解出斜率，两条直线都要留下", [
            text("两边都是正数，平方以后得到 (2k²−3)²=0，所以 k²=3/2。此时 2k²−1=2>0，确实有两个交点。代回平方前的式子，没有增根。"),
            math("k=\\pm\\dfrac{\\sqrt{6}}{2}"),
            text("两条直线的弦长一样。图上实线是 k>0 的一条，淡红虚线是另一条。浅色区域是 △OAB。", "red"),
          ], {
            line: { mode: "area" },
            alt: true,
            show: { foci: false, vertices: false, directrix: false, asymptote: false, triangle: true, line: true, chord: true, points: true },
            highlight: ["line", "alt", "triangle", "points"],
          }),
          step("求弦长", [
            text("面积条件已经推出 |x₁−x₂|=√2。弦长公式是 |AB|=√(1+k²)·|x₁−x₂|。"),
            math("|AB|=\\sqrt{1+\\dfrac{3}{2}}\\cdot\\sqrt{2}=\\sqrt{5}"),
            text("所以弦长是 √5。", "red"),
            text("焦点没有被这条直线的结论用到，不要在卷子上写多余的焦点弦公式。"),
          ], {
            line: { mode: "area" },
            show: { foci: false, vertices: false, directrix: false, asymptote: false, triangle: true, line: true, chord: true, points: true },
            highlight: ["chord", "points"],
          }),
        ],
      },
      {
        id: "2025-18", paper: "2025-ii", no: 18, type: "written", score: 17, topic: "导数",
        algebra: "ln2025",
        stem: "已知 f(x)=ln(1+x)−x+(1/2)x²−k x³，其中 0<k<1/3。（1）证明：f(x) 在 (0, +∞) 上有唯一极值点和唯一零点。",
        answer: "极值点 x=1/(3k)−1，其右侧还有唯一零点",
        steps: [
          step("先看这个允许值下的函数", [
            text("0<k<1/3。图上取 k=1/6，此时极值点会落在 x=1。证明本身不依赖这个具体的 k。"),
            math("f(x)=\\ln(1+x)-x+\\dfrac{1}{2}x^{2}-\\dfrac{1}{6}x^{3}"),
            text("先只看曲线。它从原点附近慢慢抬起。"),
          ], {
            xmin: -0.35, xmax: 1.35, yAbs: 0.06,
            showZeros: false, showExtrema: false, showTangent: false,
            highlight: { curve: true },
          }),
          step("求导，符号只由一次因式决定", [
            math("f'(x)=\\dfrac{1}{1+x}-1+x-3kx^{2}=\\dfrac{x^{2}(1-3k-3kx)}{1+x}"),
            text("x>0 时分母和 x² 都为正。0<k<1/3，所以 1−3k>0。令 1−3k−3kx=0，得唯一正根 x₁=1/(3k)−1。"),
            text("k=1/6 时 x₁=1。绿线是导数，金色虚线标在 x=1，红点是这个极值点。"),
          ], {
            xmin: -0.35, xmax: 1.35, yAbs: 0.08,
            showZeros: false, showExtrema: true, showTangent: false,
            extremumKind: "极大",
            g: "deriv", guideX: 1,
            highlight: { extremum: 1 },
          }),
          step("极值点左侧递增，右侧递减", [
            text("0<x<x₁ 时 f'>0，x>x₁ 时 f'<0。x₁ 是唯一极值点，而且是极大值点。"),
            text("把窗口拉长，就能看见过了 x=1 以后曲线向下。"),
          ], {
            xmin: -0.35, xmax: 2.4, yAbs: 0.5,
            showZeros: false, showExtrema: true, showTangent: false,
            extremumKind: "极大",
            guideX: 1,
            highlight: { extremum: 1, curve: true },
          }),
          step("右侧还有唯一零点", [
            text("f(0)=0。从 0 增加到 f(x₁)>0，再减到 −∞（−k x³ 起主导）。所以 (x₁, +∞) 上还有唯一零点。"),
            text("图上圈出的蓝点就是这个零点。第（2）问是比较这个极值点和零点，这里没有把那一问的不等式展开。"),
          ], {
            xmin: -0.35, xmax: 2.4, yAbs: 0.5,
            showZeros: true, showExtrema: true, showTangent: false,
            extremumKind: "极大",
            guideX: 1,
            highlight: { zero: "last", extremum: 1 },
          }),
        ],
      },
      {
        id: "2025-19", paper: "2025-ii", no: 19, type: "written", score: 17, topic: "概率",
        stem: "甲、乙打乒乓球，每球甲胜的概率为 p（1/2<p<1），乙胜的概率为 q，p+q=1，各球相互独立。pₖ 表示打完 k 个球后甲至少领先乙 2 分的概率。（1）求 p₃、p₄（用 p 表示）；（2）若 (p₄−p₃)/(q₄−q₃)=4，求 p。qₖ 是乙至少领先 2 分的概率。",
        answer: "p₃=p³，p₄=p³(4−3p)，p=2/3",
        figureNote: "上面是分布列，下面的条形和表里是同一组概率。红色是甲至少领先 2 分的取值。p=2/3 时 p₄=16/27。",
        board: {
          kind: "prob",
          stages: {
            three: {
              title: "打完 3 球，甲胜 w 场",
              colHead: "w",
              rowHead: "P",
              cols: ["0", "1", "2", "3"],
              cells: ["q³", "3pq²", "3p²q", "p³"],
              highlight: [3],
              note: "w−(3−w)≥2 只有 w=3，所以 p₃=p³",
            },
            four: {
              title: "打完 4 球，甲胜 W 场，p=2/3",
              colHead: "W",
              rowHead: "P",
              cols: ["0", "1", "2", "3", "4"],
              cells: ["1/81", "8/81", "24/81", "32/81", "16/81"],
              nums: ["1/81", "8/81", "24/81", "32/81", "16/81"],
              highlight: [3, 4],
              note: "p₃=8/27，p₄=16/27，q₃=1/27，q₄=1/9",
            },
          },
        },
        steps: [
          step("把领先两分翻译成胜场数", [
            text("打完 3 球，甲胜 w 场。w−(3−w)≥2，即 w≥3。只有三场全胜，p₃=p³。"),
            text("打完 4 球，w−(4−w)≥2，即 w≥3。四场全胜是 p⁴；胜三场是 C(4,3) p³ q=4 p³(1−p)。"),
            math("p_4=p^{4}+4p^{3}(1-p)=p^{3}(4-3p)"),
          ], { stage: "three" }),
          step("乙的概率把 p 换成 q", [
            text("q₃=q³，q₄=q³(4−3q)。于是 p₄−p₃=3 p³ q，q₄−q₃=3 q³ p。"),
            math("\\dfrac{p_4-p_3}{q_4-q_3}=\\dfrac{p^{2}}{q^{2}}=4"),
            text("p、q 为正，p/q=2。又 p+q=1，所以 p=2/3，q=1/3。第（3）问是比较相邻的 pₖ−qₖ，这里没有展开。"),
            text("p=2/3 时，4 球里甲胜场数的分布列是 1/81、8/81、24/81、32/81、16/81。至少领先 2 分是后两格，p₄=48/81=16/27。q₃=1/27，q₄=1/9。"),
          ], { stage: "four" }),
        ],
      },
      {
        id: "2024-19", paper: "2024-ii", no: 19, type: "written", score: 17, topic: "双曲线",
        conic: "hyperbola2024",
        motion: "seq",
        stem: "双曲线 C：x²−y²=m（m>0），点 P₁(5, 4) 在 C 上。0<k<1。过 Pₙ₋₁ 作斜率为 k 的直线，与 C 的左支交于 Qₙ₋₁，Pₙ 是 Qₙ₋₁ 关于 y 轴的对称点。（1）若 k=1/2，求 x₂、y₂。",
        answer: "x₂=3，y₂=0",
        steps: [step("代入求 m，再联立斜率 1/2 的直线", [
          text("P₁ 在曲线上：25−16=m，m=9。曲线是 x²−y²=9。"),
          text("过 (5, 4)、斜率为 1/2 的直线：y=(1/2)x+3/2。"),
          math("x^{2}-\\left(\\dfrac{x}{2}+\\dfrac{3}{2}\\right)^{2}=9\\Rightarrow x^{2}-2x-15=0"),
          text("根是 x=5 和 x=−3。左支上的交点 Q₁=(−3, 0)。关于 y 轴的对称点 P₂=(3, 0)。"),
          text("所以 x₂=3，y₂=0。图上红点走到 P₂(3, 0)。", "red"),
          text("按同一条规则再走一步：过 P₂(3, 0)、斜率 1/2 的直线交左支于 Q₂(−5, −4)，对称后得到 P₃(5, −4)。连续运动把这些点连起来，浅色是已经走过的线段。"),
          text("第（2）（3）问是证明 {xₙ−yₙ} 为等比数列，以及相邻三角形面积相等，这里只完成第（1）问，并按规则多画了 P₃。"),
        ])],
      },
    ],
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
