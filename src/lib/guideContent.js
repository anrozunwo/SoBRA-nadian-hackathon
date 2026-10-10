import { useI18n } from "@/lib/i18n";

/**
 * Long-form guide copy. UI labels stay in the i18n dictionary; this module holds
 * the guide's prose in both languages so the two versions never drift apart.
 * Numbers, material names and units are never translated — they mirror what the
 * report shows, which is the language of the source text.
 */
const GUIDE = {
  en: {
    exampleNote: "Illustrative example, hand-made for this guide — not output from one of your own runs.",
    nav: [
      { id: "start", label: "Overview" },
      { id: "how", label: "How it works" },
      { id: "setup", label: "Configure a run" },
      { id: "report", label: "The report" },
      { id: "labels", label: "Evidence labels" },
      { id: "charts", label: "Reading charts" },
      { id: "craft", label: "Better questions" },
      { id: "faq", label: "FAQ" },
    ],
    hero: {
      eyebrow: "Getting started",
      title: "The SoBRA guide",
      body: "SoBRA turns one focused sodium-ion question into a structured, source-traced literature report. This guide covers the whole workflow — configuration, the pipeline, every report section and the evidence rules behind them. It is interactive throughout: click the examples as you go.",
      meta: ["≈ 6 minute read", "8 pipeline stages", "8 report sections", "Interactive examples"],
      start: "Start focused research",
      replay: "Replay the tour",
      jump: "Jump to the report sections",
    },
    start: {
      title: "What SoBRA is",
      body: "SoBRA is a focused research instrument, not a chat window. It runs one investigation at a time and reports what the literature actually states.",
      cards: [
        {
          title: "Focused mode only",
          body: "You configure the investigation first: area, question, metrics, range and depth. Questions outside sodium-ion battery research are refused rather than answered vaguely.",
        },
        {
          title: "Evidence-labelled",
          body: "Every statement carries one of three labels — fact, inference or hypothesis — plus a confidence level, so you always know what was reported and what was derived.",
        },
        {
          title: "Traceable by design",
          body: "Each claim keeps its papers: title, authors, year, DOI and the evidence text it was drawn from. Nothing enters a report without a source.",
        },
      ],
      flowTitle: "From one question to one report",
      flow: [
        { title: "You configure", body: "Area, question, metrics, range and depth — assembled into a plan you review before anything runs." },
        { title: "SoBRA runs the pipeline", body: "Search, deduplicate, rank, extract and analyse, server-side, inside a single job." },
        { title: "You read the report", body: "Summary, comparison table, trends, contradictions, gaps, opportunities and the evidence behind each one." },
      ],
      flowNote: "A run keeps going while you are elsewhere: the report waits in your research log.",
      honestyTitle: "The honesty rule",
      honestyBody: "If the extracted data cannot support a statement, SoBRA writes “Insufficient evidence to conclude” instead of filling the gap. Empty cells and missing charts are results, not failures.",
    },
    how: {
      title: "How the pipeline works",
      body: "One request runs one job with eight stages. Click any stage to see what it does and what comes out of it.",
      getLabel: "You get",
      note: "The split matters: the language model writes explanations, while statistics, charts and labels are computed in code from the extracted values.",
      stages: [
        {
          title: "Research scope validated",
          what: "Your configuration is checked as a sodium-ion research request: area, question and filters must hang together. An out-of-scope request is refused here.",
          meta: "Nothing has reached a literature provider at this point.",
          get: ["Validated scope", "Provider plan"],
        },
        {
          title: "Search strategy generated",
          what: "English query variants are generated from your question, area and metrics. These exact strings are what the literature providers are searched with.",
          meta: "Query logic stays in English for API compatibility, whatever language you read in.",
          get: ["3–5 query variants", "Filters from your config"],
        },
        {
          title: "Literature discovered",
          what: "Semantic Scholar, Crossref and OpenAlex are queried in batches, and every response is cached so the same paper is never fetched twice.",
          meta: "If a provider is unreachable, the run continues with the others.",
          get: ["Raw provider results", "Per-provider notes"],
        },
        {
          title: "Papers deduplicated and ranked",
          what: "Records are merged by DOI, or by normalised title + year + first author when there is none, then ranked for relevance to your question, area and access preference.",
          meta: "Only the highest-ranked papers continue to extraction.",
          get: ["One deduplicated corpus", "Relevance ranking"],
        },
        {
          title: "Experimental data extracted",
          what: "For each selected paper, SoBRA reads the available text and records structured values: material, synthesis conditions, electrolyte, test temperature and performance metrics. A value is stored only when the text states it.",
          meta: "Never estimated, never interpolated — missing stays empty.",
          get: ["One record per paper", "Verbatim evidence excerpt"],
        },
        {
          title: "Relationships analysed",
          what: "The records are pooled: findings are written, cross-paper patterns are computed as statistics, and every item is labelled and attached to its sources.",
          meta: "Charts are computed from real values, never drawn by the language model.",
          get: ["Labelled findings", "Comparisons and trends"],
        },
        {
          title: "Research gaps detected",
          what: "The corpus is inspected for what is absent: rarely studied materials, narrow parameter ranges, measurements nobody reports and unresolved conflicts.",
          meta: "A gap must be grounded in the extracted records.",
          get: ["Categorised gaps", "Supporting papers"],
        },
        {
          title: "Research opportunities generated",
          what: "Testable directions are proposed from the findings and gaps — each with why it matters, the existing evidence, what is unknown and a suggested experiment.",
          meta: "Always proposed, never presented as a finished result.",
          get: ["Proposed directions", "Suggested experiments"],
        },
      ],
    },
    setup: {
      title: "Configure a run",
      body: "Configuration is a three-step form: focus, scope, depth. Nothing reaches the literature until you review the plan and start. The preview below is live — pick an area and watch the configuration fill in.",
      previewTitle: "Live preview",
      previewArea: "Research area",
      previewSubtopics: "Typical subtopics",
      previewMetrics: "Default metrics",
      previewScope: "Estimated scope at standard depth",
      previewQuestion: "Example question",
      previewNote: "This is the draft SoBRA would pre-fill for you.",
      useArea: "Start from this area",
      fieldsTitle: "Every field, explained",
      fieldsBody: "Click a field to see what it changes about the run.",
      fieldWhat: "What it changes",
      fieldTip: "How to choose",
      depthTitle: "Choosing a depth",
      depthBody: "Depth decides how much literature is searched and how many papers are extracted in depth. More is not automatically better: a deep run takes longer, and is worth it when you need coverage across a whole material family.",
      depthBest: "Best for",
      depth: {
        quick: "A first look, or a narrow question where an overview is enough.",
        standard: "Most investigations: enough papers to compare conditions and spot trends.",
        deep: "A review-level sweep, contradiction hunting, or mapping a whole material family.",
      },
      fields: [
        { id: "area", title: "Research area", what: "Sets the vocabulary of the search and the analysis: which families, conditions and metrics count as relevant.", tip: "Start with the part of the system you care about; you can widen later." },
        { id: "question", title: "Research question", what: "Drives query generation, ranking and the analysis. Everything else is filtered against this sentence.", tip: "Name the material, the condition and the property you are asking about." },
        { id: "subtopic", title: "Material / subtopic", what: "Narrows the corpus to one material family, such as hard carbon or Prussian blue.", tip: "Leave it on “Any” when you want to compare families." },
        { id: "metrics", title: "Performance metrics", what: "Which performance metrics the extraction and the comparison focus on.", tip: "Pick two to four. Fewer metrics mean tighter comparisons." },
        { id: "temperature", title: "Temperature range", what: "The cell test temperature the investigation focuses on — decisive for low-temperature work.", tip: "Use a range such as −20–0 °C for low-temperature questions." },
        { id: "years", title: "Publication date range", what: "Limits the publication window used for discovery and ranking.", tip: "2018–2026 by default; widen it for well-established materials." },
        { id: "type", title: "Research type", what: "Which kinds of paper count: experimental, review, computational, characterization or mechanistic.", tip: "Add reviews for a broad map, keep experiments for numbers." },
        { id: "access", title: "Open access preference", what: "How open-access status affects ranking; “Open access only” restricts the corpus itself.", tip: "Choose “Open access only” if you intend to read the full texts." },
        { id: "depth", title: "Research depth", what: "How many papers are discovered, and how many are extracted in depth.", tip: "Standard, unless you have a specific reason." },
      ],
    },
    report: {
      title: "Inside the research report",
      body: "The report has eight sections. Click one to see what it contains — the panels below are hand-made examples, so you know what to expect before your first run.",
      hint: "Click a section:",
      purpose: "What it does",
      lookFor: "What to look for",
      exampleLabel: "Example",
      tabs: {
        summary: {
          purpose: "Statements about what the pooled literature shows, each labelled and linked to the papers behind it.",
          lookFor: "The labels and the confidence: a high-confidence finding is one that at least five independent papers agree on.",
          example: {
            findings: [
              { label: "FACT", confidence: "high", statement: "Across the analysed hard-carbon experiments, carbonisation temperature is the most frequently reported synthesis condition, clustering around 1300 °C.", sources: 6 },
              { label: "INFERENCE", confidence: "medium", statement: "Reported capacity retention varies widely between electrolyte systems, suggesting the electrolyte remains a main source of cycle-life differences.", sources: 4 },
            ],
          },
        },
        literature: {
          purpose: "The size and shape of the analysed corpus: papers, publication timeline, most reported materials and experimental conditions.",
          lookFor: "Holes in the data. If the timeline thins out after 2024, or a single material appears again and again, that is a lead worth following.",
          example: {
            papers: 42,
            span: "2019–2025",
            timeline: [
              { label: "2019", value: 2, count: 2 },
              { label: "2020", value: 3, count: 3 },
              { label: "2021", value: 5, count: 5 },
              { label: "2022", value: 8, count: 8 },
              { label: "2023", value: 10, count: 10 },
              { label: "2024", value: 9, count: 9 },
              { label: "2025", value: 5, count: 5 },
            ],
            materials: ["Hard carbon (sucrose-derived)", "Hard carbon (biomass)", "Prussian white", "O3-type layered oxide"],
            note: "Only values that appear in the extracted records are counted — nothing is inferred from titles alone.",
          },
        },
        comparison: {
          purpose: "A sortable table of experimental values, exactly as each paper reports them.",
          lookFor: "Empty cells. They mean the available text of that paper did not state the value — not that the value is zero.",
          example: {
            rows: [
              { material: "Hard carbon (sucrose-derived)", category: "anode", synthesis: 1300, electrolyte: "1 M NaPF6 in EC/DEC", temperature: 25, capacity: 305, ice: 87, retention: 92, cycles: 200, source: "2024" },
              { material: "Hard carbon (biomass)", category: "anode", synthesis: 1200, electrolyte: "1 M NaClO4 in EC/PC", temperature: 25, capacity: 290, ice: 84, retention: 88, cycles: 100, source: "2023" },
              { material: "Prussian white", category: "cathode", synthesis: 140, electrolyte: "1 M NaClO4 in EC/PC", temperature: 25, capacity: 118, ice: 92, retention: null, cycles: null, source: "2022" },
              { material: "O3-type layered oxide", category: "cathode", synthesis: 900, electrolyte: null, temperature: 25, capacity: 128, ice: 80, retention: 78, cycles: 50, source: "2021" },
            ],
          },
        },
        trends: {
          purpose: "Relationships between parameters and performance, drawn only where the extracted records contain enough comparable values.",
          lookFor: "The sample size (n) and the correlation (r). Few points or an r near zero means the pattern is too thin to act on.",
          example: {
            title: "Carbonisation temperature vs initial Coulombic efficiency",
            statement: "Across 7 reported experiments, initial Coulombic efficiency shows a positive association with carbonisation temperature (Pearson r = 0.99, n = 7). This is a cross-paper association between reported values, not a demonstrated cause.",
            xLabel: "carbonisation temperature (°C)",
            yLabel: "initial Coulombic efficiency (%)",
            r: 0.99,
            points: [
              { x: 1000, y: 78, label: "Hard carbon" },
              { x: 1100, y: 80, label: "Hard carbon" },
              { x: 1200, y: 83, label: "Hard carbon" },
              { x: 1300, y: 84, label: "Hard carbon" },
              { x: 1400, y: 86, label: "Hard carbon" },
              { x: 1500, y: 88, label: "Hard carbon" },
              { x: 1600, y: 89, label: "Hard carbon" },
            ],
          },
        },
        contradictions: {
          purpose: "Only the places where the referenced papers genuinely disagree.",
          lookFor: "The conditions on each side. Disagreements usually come from different electrolytes, loadings or test protocols rather than from a real scientific conflict.",
          example: {
            items: [
              {
                statement: "Papers disagree on whether an ether-based electrolyte improves low-temperature capacity retention in hard-carbon anodes: one reports a clear gain, another reports faster fading than carbonate electrolytes under the same rate.",
                confidence: "medium",
                sources: [
                  { year: 2024, venue: "J. Power Sources", title: "Low-temperature sodium storage in ether-based electrolytes", text: "The ether-based cell retained 78 % of its room-temperature capacity at −20 °C, against 61 % for the carbonate reference." },
                  { year: 2023, venue: "Electrochim. Acta", title: "Interfacial stability of ether electrolytes on hard carbon", text: "Under 2C cycling the ether electrolyte showed faster capacity decay than the carbonate baseline above 40 cycles." },
                ],
              },
            ],
          },
        },
        gaps: {
          purpose: "Underexplored materials, narrow parameter ranges, missing measurements and unresolved conflicts.",
          lookFor: "The category and how many papers back it. A gap supported by one or two papers is a gap worth verifying yourself before planning around it.",
          example: {
            items: [
              { title: "Electrode loading is rarely reported", statement: "Only 3 of 42 analysed papers state an electrode loading, so specific capacity values cannot be normalised across the corpus.", category: "missing_measurements", confidence: "high", sources: 42 },
              { title: "Soft carbon is underexplored", statement: "Soft carbon appears in 5 records against 21 for hard carbon, and never under low-temperature conditions.", category: "underexplored_material", confidence: "medium", sources: 5 },
            ],
          },
        },
        opportunities: {
          purpose: "Proposed next research directions, each motivated by the analysed evidence.",
          lookFor: "The “what is unknown” line — it names the part of the proposal you actually have to test.",
          example: {
            items: [
              {
                title: "Normalise hard-carbon comparisons by electrode loading",
                why: "Specific capacity is only comparable across papers when the loading is known; most papers leave it unreported.",
                evidence: "Capacity values in the corpus range from 250 to 330 mAh/g while loading is stated in only three records.",
                unknown: "Whether the spread in reported capacity is caused by loading, precursor or measurement protocol.",
                experiment: "Re-test three precursors at a fixed loading and rate, reporting the loading explicitly.",
                confidence: "medium",
              },
            ],
          },
        },
        evidence: {
          purpose: "Every claim traced back to its paper: authors, year, venue, DOI and the evidence text it came from.",
          lookFor: "The evidence excerpt itself. If the quoted sentence does not really support the statement, treat that statement with suspicion.",
          example: {
            claim: {
              statement: "Across the analysed experiments, higher carbonisation temperatures are associated with higher initial Coulombic efficiency (r = 0.99, n = 7).",
              label: "INFERENCE",
              confidence: "medium",
            },
            sources: [
              { year: 2024, venue: "J. Power Sources", doi: "10.1016/j.jpowsour.2024.00000", title: "Sucrose-derived hard carbon for sodium-ion anodes", authors: "L. Chen, M. Yamada, R. Osei", text: "The sample carbonised at 1300 °C delivered an initial Coulombic efficiency of 87 % at 30 mA/g." },
              { year: 2021, venue: "Carbon", doi: "10.1016/j.carbon.2021.00000", title: "Carbonisation temperature effects on hard-carbon anodes", authors: "A. Novak, S. Iqbal", text: "Raising the pyrolysis temperature from 1000 to 1500 °C increased the initial Coulombic efficiency from 78 % to 88 %." },
            ],
          },
        },
      },
    },
    labels: {
      title: "Fact, inference, hypothesis",
      body: "Three labels, never interchangeable. SoBRA assigns the label from how a statement was produced, not from how confident it sounds.",
      tryIt: "Click a label to see where it applies:",
      cards: {
        FACT: {
          body: "Explicitly reported by a source.",
          when: "A value or observation is stated in a paper and recorded without change.",
          example: "Hard carbon carbonised at 1300 °C reached 87 % initial Coulombic efficiency.",
          where: "Comparison table, literature overview",
        },
        INFERENCE: {
          body: "Derived by analysing multiple sources.",
          when: "A pattern is computed across papers: a trend, a correlation, a grouped mean.",
          example: "Across the analysed experiments, higher carbonisation temperatures are associated with higher initial Coulombic efficiency (r = 0.99, n = 7) — an association, not a cause.",
          where: "Trends, grouped comparisons, literature overview",
        },
        HYPOTHESIS: {
          body: "A proposed direction generated by the system — not an established scientific fact.",
          when: "A next research direction or a suggested experiment is proposed from the evidence.",
          example: "Proposed: test whether a 1200–1400 °C carbonisation window raises ICE in biomass-derived hard carbon while holding the electrolyte constant.",
          where: "Gaps and opportunities",
        },
      },
      confidenceTitle: "How confidence is set",
      confidenceBody: "Confidence describes how much support a statement has, not how strong the underlying experiment was.",
      confidence: [
        { level: "high", rule: "The same direction appears in five or more independent papers." },
        { level: "medium", rule: "Two to four papers agree, or the pattern is consistent but thin." },
        { level: "low", rule: "A single paper, or a very small sample. Treat it as a lead to check." },
      ],
      missingTitle: "When the evidence is missing",
      missingBody: "SoBRA writes “Insufficient evidence to conclude” and leaves the cell empty. It never estimates, interpolates, or fills a table with plausible-looking numbers.",
    },
    charts: {
      title: "Reading the charts",
      body: "Charts are drawn only when the extracted records contain enough comparable values — and every point is a value a paper actually reported.",
      scatterTitle: "Scatter: a relationship between two reported values",
      scatterPoints: [
        "Each dot is one reported experiment from one paper.",
        "A dot's position comes straight from that paper's numbers.",
        "The r value describes how tightly the dots follow a line.",
        "The relationship is an association between separately reported values — never proof of cause.",
      ],
      scatterExampleTitle: "Example — carbonisation temperature vs initial Coulombic efficiency",
      barTitle: "Bar: grouped reported values",
      barPoints: [
        "Each bar groups records that share a condition, such as a material family.",
        "Bar height is the mean of the values reported in those papers.",
        "The count shows how many records sit behind the bar.",
        "Group means are raw averages, not normalised comparisons.",
      ],
      barExampleTitle: "Example — reported specific capacity by material family",
      barExample: [
        { label: "Hard carbon", value: 305, count: 12 },
        { label: "Soft carbon", value: 280, count: 5 },
        { label: "Layered oxide", value: 125, count: 8 },
        { label: "Prussian white", value: 105, count: 6 },
        { label: "Polyanionic", value: 95, count: 4 },
      ],
      emptyTitle: "Why a chart can be missing",
      emptyBody: "With fewer than four comparable values, SoBRA explains why instead of drawing a chart. An empty section means the literature — or the extracted text — does not support that plot. It is a finding, not a failure.",
      causeTitle: "Association is not causation",
      causeBody: "Papers report values under their own conditions: different precursors, electrolytes, loadings and test protocols. SoBRA therefore writes “is associated with” and never “causes”, and asks you to treat every chart as a lead rather than a conclusion.",
    },
    craft: {
      title: "Asking better questions",
      body: "The question drives query generation, ranking and the whole analysis. One that names a material, a condition and a property gets a sharper report.",
      weakLabel: "Weaker",
      strongLabel: "Sharper",
      whyLabel: "Why",
      pairs: [
        {
          weak: "Tell me about sodium-ion batteries.",
          strong: "What factors most strongly affect initial Coulombic efficiency of hard-carbon anodes?",
          why: "The sharp version names the material (hard carbon), the metric (ICE) and the direction of the question.",
        },
        {
          weak: "Is sodium better than lithium?",
          strong: "How does the low-temperature capacity retention of hard-carbon anodes compare with graphite at −20 °C?",
          why: "The sharp version names two systems, one condition and one metric — papers can actually answer it.",
        },
        {
          weak: "Improve my battery.",
          strong: "Which electrolyte additives are reported to improve cycle retention in carbonate electrolytes for sodium-ion cells?",
          why: "The sharp version fixes the component, the outcome and the comparison space.",
        },
      ],
      checklistTitle: "A quick checklist",
      checklist: [
        "Name the material or component you care about.",
        "Name the property to compare: capacity, ICE, retention or rate.",
        "Name the condition if it matters: temperature, electrolyte or C-rate.",
        "Keep it to one question — split a compound question into two runs.",
        "Prefer a comparison (“which…”, “how does X compare with Y”) over a broad topic.",
      ],
      workflowTitle: "A typical workflow",
      workflow: [
        "Start with a quick run to see what the literature looks like.",
        "Read the literature and comparison sections, and note which records are empty.",
        "Widen the range or drop a filter, then re-run at standard or deep.",
        "Use gaps and opportunities to choose the next experiment.",
      ],
    },
    faq: {
      title: "Questions that come up",
      body: "Short answers to the things researchers ask most.",
      items: [
        { q: "How many papers will a run analyse?", a: "It depends on your configuration and on what the providers return: quick targets 10–15 papers, standard 30–50 and deep 75–100, with only the top-ranked papers extracted in depth. The report always states how many papers were really analysed." },
        { q: "Does SoBRA read full texts?", a: "Not in this version. Extraction uses the available text — title, abstract and metadata — and every source is marked “full text not retrieved”. A value that appears only in a paper's full text will show as missing." },
        { q: "What if a literature provider is down?", a: "The run continues with the remaining providers and the run notes record which ones answered. A seeded corpus of real sodium-ion papers backs demo runs, so results stay available." },
        { q: "Can I leave the page while it runs?", a: "Yes. The job runs server-side and the live view is only a window into it. When it finishes, the report appears in your research log." },
        { q: "Why is a table cell empty?", a: "Because the available text of that paper did not state the value. Empty cells are never estimated." },
        { q: "Why is a chart missing?", a: "Fewer than four comparable values were extracted. SoBRA explains the reason instead of drawing an unsupported plot." },
        { q: "What does “insufficient evidence to conclude” mean?", a: "The extracted records cannot support that topic at all. It is an honest result — and often a research gap in itself." },
        { q: "Can I re-run or continue a question?", a: "Yes: open a report and reuse its configuration, or start a new focused question. Literature responses are cached, so re-running is cheap." },
        { q: "Can I work in Chinese?", a: "Yes. The interface and the generated analysis both follow your language setting. Search queries stay in English for API compatibility, and material names and units are never translated." },
      ],
    },
    cta: {
      title: "Ready to run your first investigation?",
      body: "You always review the plan before anything is sent. Start with a standard run on an example question, then read the report section by section.",
      start: "Start focused research",
      replay: "Replay the tour",
      log: "Open the research log",
    },
  },

  zh: {
    exampleNote: "本页示例为指南手工编写，并非你自己运行的输出。",
    nav: [
      { id: "start", label: "总览" },
      { id: "how", label: "工作方式" },
      { id: "setup", label: "配置一次运行" },
      { id: "report", label: "报告解读" },
      { id: "labels", label: "证据标签" },
      { id: "charts", label: "读懂图表" },
      { id: "craft", label: "提问技巧" },
      { id: "faq", label: "常见问题" },
    ],
    hero: {
      eyebrow: "快速上手",
      title: "SoBRA 使用指南",
      body: "SoBRA 把一个大研究问题转化为结构化、可溯源的文献报告。本指南覆盖完整流程——配置、流水线、每个报告板块，以及背后的证据规则。全篇都可交互：看到示例就点一下。",
      meta: ["约 6 分钟阅读", "8 个流水线阶段", "8 个报告板块", "可交互示例"],
      start: "开始专题研究",
      replay: "重看引导",
      jump: "跳转到报告板块",
    },
    start: {
      title: "SoBRA 是什么",
      body: "SoBRA 是一台专注的研究仪器，而不是聊天窗口：它一次只跑一项研究，只报告文献真正写出的内容。",
      cards: [
        {
          title: "仅限专题模式",
          body: "你会先配置好研究：方向、问题、指标、年份区间与深度。超出钠离子电池研究范围的问题会被明确拒绝，而不是含糊作答。",
        },
        {
          title: "证据有标签",
          body: "每条结论都带三种标签之一——事实、推论或假设，并给出置信度，让你清楚哪些是文献报告、哪些是系统推导。",
        },
        {
          title: "天生可溯源",
          body: "每条结论都保留支撑文献：标题、作者、年份、DOI 与所依据的证据原文。没有来源的内容不会进入报告。",
        },
      ],
      flowTitle: "从一个问题到一份报告",
      flow: [
        { title: "你完成配置", body: "研究方向、问题、指标、年份区间与深度，先汇总成方案供你确认，之后才开始运行。" },
        { title: "SoBRA 运行流水线", body: "检索、去重、排序、抽取与分析，全部在服务端一个任务内完成。" },
        { title: "你阅读报告", body: "摘要、实验对比表、趋势、矛盾、研究空白、研究方向，以及每条结论背后的证据。" },
      ],
      flowNote: "运行期间你可以去忙别的：报告会留在研究记录里等你回来。",
      honestyTitle: "诚实原则",
      honestyBody: "如果抽取到的数据无法支撑某个结论，SoBRA 会直接写“证据不足，无法得出结论”，而不会填补空缺。空单元格与缺失的图表都是结果，不是故障。",
    },
    how: {
      title: "流水线如何运作",
      body: "一次请求就是一个任务，包含八个阶段。点击任意阶段，查看它做了什么、产出什么。",
      getLabel: "产出",
      note: "这个分工很关键：语言模型负责撰写解释文字，而统计、图表与标签都由代码根据抽取数值计算得出。",
      stages: [
        {
          title: "研究范围已校验",
          what: "系统把你的配置当作一项钠离子电池研究请求来校验：研究方向、研究问题与筛选条件必须彼此成立。超出范围的请求会在这里被拒绝。",
          meta: "此时还没有向任何文献源发出请求。",
          get: ["可执行的研究范围", "文献源调用计划"],
        },
        {
          title: "检索策略已生成",
          what: "根据你的问题、研究方向与指标生成英文检索词变体——真正发送给文献源的就是这些检索词。",
          meta: "检索逻辑固定使用英文以兼容各文献源 API，与你的阅读语言无关。",
          get: ["3–5 组检索词", "由配置生成的筛选条件"],
        },
        {
          title: "文献已检索",
          what: "批量请求 Semantic Scholar、Crossref 与 OpenAlex，所有返回结果都会被缓存，同一篇论文不会重复抓取。",
          meta: "若某个文献源不可用，任务会用其余文献源继续。",
          get: ["原始检索结果", "各文献源状态说明"],
        },
        {
          title: "论文去重与排序",
          what: "按 DOI 合并论文；没有 DOI 时按“规范化标题 + 年份 + 第一作者”合并，再根据与研究问题、研究方向与开放获取偏好的相关性排序。",
          meta: "只有排序靠前的论文会进入深度抽取。",
          get: ["去重后的唯一语料", "相关性排序"],
        },
        {
          title: "正在抽取实验数据",
          what: "对每篇入选论文，SoBRA 读取可用文本，抽取结构化数值：材料、合成条件、电解液、测试温度与性能指标。只有文本中明确写出的数值才会被记录。",
          meta: "不估算、不插值——缺失就留空。",
          get: ["每篇论文一条记录", "原文证据片段"],
        },
        {
          title: "正在分析相互关系",
          what: "汇总全部抽取记录：撰写结论、用统计方法计算跨论文规律，并为每条内容标注证据标签与来源。",
          meta: "图表由真实数值计算得出，绝不由语言模型绘制。",
          get: ["带标签的结论", "对比与趋势"],
        },
        {
          title: "正在检测研究空白",
          what: "检查语料中缺了什么：研究极少的材料、覆盖狭窄的参数区间、无人报告的测量，以及尚未解决的冲突。",
          meta: "空白必须由抽取记录支撑。",
          get: ["带分类的研究空白", "支撑文献"],
        },
        {
          title: "正在生成研究方向",
          what: "基于结论与空白提出可验证的方向——每条都包含意义、已有证据、未知之处与建议实验。",
          meta: "只作为建议提出，绝不当作已完成的结果。",
          get: ["研究方向建议", "建议实验设计"],
        },
      ],
    },
    setup: {
      title: "配置一次运行",
      body: "配置分三步：研究主题、检索范围、研究深度。在你确认方案并启动之前，不会向文献源发出任何请求。下面的预览是可交互的：选一个方向，看配置如何自动填充。",
      previewTitle: "实时预览",
      previewArea: "研究方向",
      previewSubtopics: "典型子方向",
      previewMetrics: "默认指标",
      previewScope: "标准深度下的预计文献规模",
      previewQuestion: "示例问题",
      previewNote: "这就是 SoBRA 会为你预填的配置草稿。",
      useArea: "以此方向开始",
      fieldsTitle: "每个字段的作用",
      fieldsBody: "点击字段，查看它会如何影响这次运行。",
      fieldWhat: "它会改变什么",
      fieldTip: "如何选择",
      depthTitle: "如何选择深度",
      depthBody: "深度决定检索多少文献、多少篇论文会被深度抽取。不是越深越好：深度运行耗时更长，适合需要覆盖整个材料体系的场景。",
      depthBest: "适合场景",
      depth: {
        quick: "先看个大概，或问题很窄、只需概览。",
        standard: "大多数研究：论文量足够对比条件并发现趋势。",
        deep: "综述级别的大范围梳理、寻找矛盾，或摸清整个材料体系。",
      },
      fields: [
        { id: "area", title: "研究方向", what: "决定检索与分析所用的词汇体系：哪些材料体系、条件与指标会被视为相关。", tip: "从你最关心的一部分体系开始，之后再放宽。" },
        { id: "question", title: "研究问题", what: "驱动检索词生成、排序与全部分析。其他设置都围绕这句话产生作用。", tip: "写清材料、条件与你想了解的属性。" },
        { id: "subtopic", title: "材料 / 子方向", what: "把语料收窄到某一类材料，例如硬碳或普鲁士蓝。", tip: "想对比不同材料体系时保持“不限”。" },
        { id: "metrics", title: "性能指标", what: "抽取与对比聚焦哪些性能指标。", tip: "选 2–4 项。指标越少，对比越集中。" },
        { id: "temperature", title: "温度范围", what: "研究关注的电池测试温度——低温研究尤其关键。", tip: "低温问题可用 −20–0 °C 这类区间。" },
        { id: "years", title: "发表年份范围", what: "限定文献检索与排序使用的时间窗口。", tip: "默认 2018–2026；成熟材料可以放宽。" },
        { id: "type", title: "研究类型", what: "哪些类型的论文算数：实验、综述、计算、表征、机理。", tip: "想要全局图景就加综述；想要具体数值就选实验。" },
        { id: "access", title: "开放获取偏好", what: "开放获取状态如何影响排序；“仅开放获取”会限制语料本身。", tip: "如果你打算自己读原文，选“仅开放获取”。" },
        { id: "depth", title: "研究深度", what: "检索多少篇论文，以及多少篇会被深度抽取。", tip: "没有特别理由就用标准。" },
      ],
    },
    report: {
      title: "研究报告里有什么",
      body: "报告包含八个板块。点击任意板块，看看里面是什么——下面的示例为手工编写，方便你在第一次运行前就知道会看到什么。",
      hint: "点击板块：",
      purpose: "它做什么",
      lookFor: "重点关注",
      exampleLabel: "示例",
      tabs: {
        summary: {
          purpose: "用几条带标签的结论概括汇总文献说明了什么，并链接到支撑文献。",
          lookFor: "标签与置信度：高置信度结论通常由五篇以上独立论文支持。",
          example: {
            findings: [
              { label: "FACT", confidence: "high", statement: "在已分析的硬碳实验中，碳化温度是报告最频繁的合成条件，且集中在 1300 °C 附近。", sources: 6 },
              { label: "INFERENCE", confidence: "medium", statement: "不同电解液体系之间的容量保持率差异明显，说明电解液仍是循环寿命差异的主要来源之一。", sources: 4 },
            ],
          },
        },
        literature: {
          purpose: "展示已分析语料的规模与形态：论文数量、发表时间分布、报告最多的材料与实验条件。",
          lookFor: "数据中的空洞。如果 2024 年之后论文明显变少，或某种材料被反复报告，这就是值得追的线索。",
          example: {
            papers: 42,
            span: "2019–2025",
            timeline: [
              { label: "2019", value: 2, count: 2 },
              { label: "2020", value: 3, count: 3 },
              { label: "2021", value: 5, count: 5 },
              { label: "2022", value: 8, count: 8 },
              { label: "2023", value: 10, count: 10 },
              { label: "2024", value: 9, count: 9 },
              { label: "2025", value: 5, count: 5 },
            ],
            materials: ["Hard carbon (sucrose-derived)", "Hard carbon (biomass)", "Prussian white", "O3-type layered oxide"],
            note: "只统计抽取记录中真实出现的数值，绝不根据标题推测。",
          },
        },
        comparison: {
          purpose: "把每篇论文的实验数值整理成一张可排序的表，完全按原文报告。",
          lookFor: "空格。它表示该论文的可用文本没有给出这个数值，而不是数值为零。",
          example: {
            rows: [
              { material: "Hard carbon (sucrose-derived)", category: "anode", synthesis: 1300, electrolyte: "1 M NaPF6 in EC/DEC", temperature: 25, capacity: 305, ice: 87, retention: 92, cycles: 200, source: "2024" },
              { material: "Hard carbon (biomass)", category: "anode", synthesis: 1200, electrolyte: "1 M NaClO4 in EC/PC", temperature: 25, capacity: 290, ice: 84, retention: 88, cycles: 100, source: "2023" },
              { material: "Prussian white", category: "cathode", synthesis: 140, electrolyte: "1 M NaClO4 in EC/PC", temperature: 25, capacity: 118, ice: 92, retention: null, cycles: null, source: "2022" },
              { material: "O3-type layered oxide", category: "cathode", synthesis: 900, electrolyte: null, temperature: 25, capacity: 128, ice: 80, retention: 78, cycles: 50, source: "2021" },
            ],
          },
        },
        trends: {
          purpose: "在抽取记录中存在足够可比数值的参数组合上，绘制参数与性能之间的关系。",
          lookFor: "样本量（n）与相关系数（r）。点太少、r 接近 0，说明规律太薄，不足以据此行动。",
          example: {
            title: "碳化温度与首次库仑效率的关系",
            statement: "在 7 条已报告实验中，首次库仑效率与碳化温度呈正相关（Pearson r = 0.99，n = 7）。这是跨论文报告数值之间的相关性，并非已证实的因果关系。",
            xLabel: "碳化温度 (°C)",
            yLabel: "首次库仑效率 (%)",
            r: 0.99,
            points: [
              { x: 1000, y: 78, label: "Hard carbon" },
              { x: 1100, y: 80, label: "Hard carbon" },
              { x: 1200, y: 83, label: "Hard carbon" },
              { x: 1300, y: 84, label: "Hard carbon" },
              { x: 1400, y: 86, label: "Hard carbon" },
              { x: 1500, y: 88, label: "Hard carbon" },
              { x: 1600, y: 89, label: "Hard carbon" },
            ],
          },
        },
        contradictions: {
          purpose: "只列出所引用论文之间真实存在的分歧。",
          lookFor: "分歧双方的条件。矛盾通常来自电解液、极片负载或测试流程不同，而不是真正的科学冲突。",
          example: {
            items: [
              {
                statement: "关于醚类电解液能否改善硬碳负极的低温容量保持率，所引用论文结论不一致：一篇报告明显提升，另一篇在相同倍率下报告衰减快于碳酸酯电解液。",
                confidence: "medium",
                sources: [
                  { year: 2024, venue: "J. Power Sources", title: "Low-temperature sodium storage in ether-based electrolytes", text: "The ether-based cell retained 78 % of its room-temperature capacity at −20 °C, against 61 % for the carbonate reference." },
                  { year: 2023, venue: "Electrochim. Acta", title: "Interfacial stability of ether electrolytes on hard carbon", text: "Under 2C cycling the ether electrolyte showed faster capacity decay than the carbonate baseline above 40 cycles." },
                ],
              },
            ],
          },
        },
        gaps: {
          purpose: "研究不足的材料、覆盖狭窄的参数区间、缺失的测量，以及尚未解决的冲突。",
          lookFor: "分类与支撑文献数量。只有一两篇支撑的空白，值得你先自行确认再据此规划。",
          example: {
            items: [
              { title: "极片负载很少被报告", statement: "42 篇已分析论文中只有 3 篇给出极片负载，因此各篇报告的比容量无法在语料内统一折算。", category: "missing_measurements", confidence: "high", sources: 42 },
              { title: "软碳研究明显不足", statement: "软碳仅出现在 5 条记录中，而硬碳有 21 条，且软碳从未在低温条件下被测试。", category: "underexplored_material", confidence: "medium", sources: 5 },
            ],
          },
        },
        opportunities: {
          purpose: "提出可验证的后续研究方向，每条都由已分析证据支撑。",
          lookFor: "“未知之处”一栏——它才是这项建议中真正需要你去验证的部分。",
          example: {
            items: [
              {
                title: "按极片负载统一硬碳对比口径",
                why: "只有在负载已知时，不同论文报告的比容量才真正可比，而多数论文并未报告负载。",
                evidence: "语料中的比容量在 250–330 mAh/g 之间分布，但只有三条记录写明了负载。",
                unknown: "这种容量差异究竟来自负载、前驱体，还是测量流程。",
                experiment: "在固定负载与倍率下重测三种前驱体，并明确报告负载数值。",
                confidence: "medium",
              },
            ],
          },
        },
        evidence: {
          purpose: "把报告中每条结论追溯到来源论文：作者、年份、期刊、DOI 与所依据的证据原文。",
          lookFor: "证据原文本身。如果引用的原句并不能支撑该结论，就应对这条结论保持怀疑。",
          example: {
            claim: {
              statement: "在已分析实验中，较高的碳化温度与较高的首次库仑效率相关（r = 0.99，n = 7）。",
              label: "INFERENCE",
              confidence: "medium",
            },
            sources: [
              { year: 2024, venue: "J. Power Sources", doi: "10.1016/j.jpowsour.2024.00000", title: "Sucrose-derived hard carbon for sodium-ion anodes", authors: "L. Chen, M. Yamada, R. Osei", text: "The sample carbonised at 1300 °C delivered an initial Coulombic efficiency of 87 % at 30 mA/g." },
              { year: 2021, venue: "Carbon", doi: "10.1016/j.carbon.2021.00000", title: "Carbonisation temperature effects on hard-carbon anodes", authors: "A. Novak, S. Iqbal", text: "Raising the pyrolysis temperature from 1000 to 1500 °C increased the initial Coulombic efficiency from 78 % to 88 %." },
            ],
          },
        },
      },
    },
    labels: {
      title: "事实、推论与假设",
      body: "这三个标签互不替代。SoBRA 依据“结论是如何产生的”来标注，而不是听它有多确定。",
      tryIt: "点击标签，查看它适用的场景：",
      cards: {
        FACT: {
          body: "由文献明确报告。",
          when: "某个数值或观察直接来自论文，原样记录。",
          example: "碳化温度 1300 °C 的硬碳，首次库仑效率达到 87%。",
          where: "实验对比表、文献概览",
        },
        INFERENCE: {
          body: "由多篇文献分析推导得出。",
          when: "跨论文计算出的规律：趋势、相关性、分组均值。",
          example: "在已分析实验中，较高的碳化温度与较高的首次库仑效率相关（r = 0.99，n = 7）——是相关性，不是原因。",
          where: "趋势、分组对比、文献概览",
        },
        HYPOTHESIS: {
          body: "由系统生成的建议方向——并非既定科学事实。",
          when: "基于证据提出后续研究方向或建议实验。",
          example: "建议：在保持电解液一致的前提下，验证生物质硬碳的 1200–1400 °C 碳化区间能否提高首次库仑效率。",
          where: "研究空白与研究方向",
        },
      },
      confidenceTitle: "置信度如何确定",
      confidenceBody: "置信度描述的是支持强度，而不是实验本身的质量。",
      confidence: [
        { level: "high", rule: "同一方向出现在五篇以上独立论文中。" },
        { level: "medium", rule: "两到四篇论文一致，或规律一致但样本偏薄。" },
        { level: "low", rule: "仅一篇论文，或样本极少。把它当作待验证的线索。" },
      ],
      missingTitle: "当证据缺失时",
      missingBody: "SoBRA 会写明“证据不足，无法得出结论”，并把单元格留空。它从不估算、插值，也不用看似合理的数字补表。",
    },
    charts: {
      title: "如何读懂图表",
      body: "只有抽取记录中存在足够可比数值时才会绘图——而且每个点都来自论文真实报告的数值。",
      scatterTitle: "散点图：两个报告数值之间的关系",
      scatterPoints: [
        "每个点 = 某篇论文报告的一次实验。",
        "点的位置直接来自该论文报告的数值。",
        "r 值描述这些点沿直线排列的紧密程度。",
        "这种关系是各自报告数值之间的相关性，不等于因果。",
      ],
      scatterExampleTitle: "示例——碳化温度与首次库仑效率",
      barTitle: "柱状图：分组后的报告数值",
      barPoints: [
        "每根柱 = 具有相同条件的一组记录，例如同类材料。",
        "柱高 = 这些论文报告数值的平均值。",
        "计数表示柱后有多少条记录。",
        "分组均值只是简单平均，并非标准化对比。",
      ],
      barExampleTitle: "示例——按材料类别统计的比容量",
      barExample: [
        { label: "Hard carbon", value: 305, count: 12 },
        { label: "Soft carbon", value: 280, count: 5 },
        { label: "Layered oxide", value: 125, count: 8 },
        { label: "Prussian white", value: 105, count: 6 },
        { label: "Polyanionic", value: 95, count: 4 },
      ],
      emptyTitle: "为什么有些图表没有出现",
      emptyBody: "可比数值少于四条时，SoBRA 会说明原因，而不是画图。空的板块意味着文献（或抽取到的文本）不支持这张图——它是一个发现，不是故障。",
      causeTitle: "相关性不等于因果",
      causeBody: "每篇论文的条件都不同：前驱体、电解液、极片负载与测试流程各异。因此 SoBRA 只写“与……相关”，绝不写“导致”，并建议把每张图当作待验证的线索，而不是结论。",
    },
    craft: {
      title: "如何提出更好的问题",
      body: "问题决定检索词、排序与全部分析。写清材料、条件与属性的问题，会得到更聚焦的报告。",
      weakLabel: "较弱的问法",
      strongLabel: "更聚焦的问法",
      whyLabel: "原因",
      pairs: [
        {
          weak: "介绍一下钠离子电池。",
          strong: "哪些因素对硬碳负极的首次库仑效率影响最大？",
          why: "聚焦版点明了材料（硬碳）、指标（首次库仑效率）与提问方向（哪些因素影响它）。",
        },
        {
          weak: "钠电池是不是比锂电池好？",
          strong: "在 −20 °C 下，硬碳负极与石墨的低温容量保持率相比如何？",
          why: "聚焦版给出了两个体系、一个条件和一个指标——文献真的能回答。",
        },
        {
          weak: "帮我改进电池。",
          strong: "在碳酸酯电解液中，哪些添加剂被报告能改善钠离子电池的循环保持率？",
          why: "聚焦版限定了组分、结果与对比范围。",
        },
      ],
      checklistTitle: "快速自查",
      checklist: [
        "写清你关心的材料或部件。",
        "写清要对比的属性：比容量、首次库仑效率、保持率或倍率。",
        "如果条件重要，就写清条件：温度、电解液或倍率。",
        "一次只问一个问题——复合问题拆成两次运行。",
        "优先用对比式问法（“哪个…”“X 与 Y 相比如何”），而不是宽泛主题。",
      ],
      workflowTitle: "典型使用流程",
      workflow: [
        "先用“快速”深度跑一次，看看文献长什么样。",
        "阅读“文献”与“实验对比”板块，记下哪些记录是空的。",
        "放宽年份区间或去掉筛选条件，再用标准或深度重跑。",
        "用“研究空白”与“研究方向”决定下一个实验。",
      ],
    },
    faq: {
      title: "常见问题",
      body: "研究人员最常问的几个问题。",
      items: [
        { q: "一次运行会分析多少篇论文？", a: "取决于配置与文献源的实际返回：快速目标 10–15 篇、标准 30–50 篇、深度 75–100 篇，只有排序靠前的论文会被深度抽取。报告始终会写明真正分析了多少篇。" },
        { q: "SoBRA 会读全文吗？", a: "当前版本不会。抽取使用可用文本——标题、摘要与元数据，每条来源都会标注“未获取全文”。只出现在全文中的数值会显示为缺失。" },
        { q: "文献源不可用怎么办？", a: "任务会用其余文献源继续，并在运行说明中记录哪些文献源有响应。演示运行由内置的真实钠离子电池文献语料兜底，结果依然完整。" },
        { q: "运行期间可以离开页面吗？", a: "可以。任务在服务端运行，实时页面只是一个窗口。完成后报告会出现在你的研究记录里。" },
        { q: "为什么表格里是空的？", a: "因为该论文的可用文本没有给出这个数值。空缺不会被估算填补。" },
        { q: "为什么没有图表？", a: "抽取到的可比数值少于四条。SoBRA 会说明原因，而不是画一张没有依据的图。" },
        { q: "“证据不足，无法得出结论”是什么意思？", a: "抽取记录完全无法支撑该主题。这是一个诚实的结果，本身往往就是一处研究空白。" },
        { q: "可以重跑或继续同一个问题吗？", a: "可以：打开报告沿用原配置，或提出新的专题问题。文献结果已缓存，重跑成本很低。" },
        { q: "可以用中文吗？", a: "可以。界面语言与生成的分析文本都跟随你的语言设置；检索词固定使用英文以兼容各文献源 API，材料名称与单位不会翻译。" },
      ],
    },
    cta: {
      title: "准备好开始第一次研究了吗？",
      body: "启动之前总会先让你确认方案。建议用示例问题跑一次标准深度，然后逐个板块阅读报告。",
      start: "开始专题研究",
      replay: "重看引导",
      log: "查看研究记录",
    },
  },
};

export function useGuide() {
  const { language } = useI18n();
  return GUIDE[language] || GUIDE.en;
}