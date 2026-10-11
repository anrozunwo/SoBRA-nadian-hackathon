# 🎙️ SoBRA — New Research Walkthrough Narration Script
**Total Target Duration:** ~2 Minutes (120 Seconds)  
**Tone:** Professional, clear, authoritative AI-for-Science product tour  
**Pacing:** ~130–140 words/min (English) | ~240–260 chars/min (Chinese)

---

### Timeline Overview
| Timestamp | Phase | On-Screen Action | Focus |
| :--- | :--- | :--- | :--- |
| **0:00 – 0:15** | **Intro** | Home / Landing Page | Problem statement & core premise |
| **0:15 – 0:35** | **Step 1: Focus** | Area Gallery & Question Field | Area selection & specific question definition |
| **0:35 – 0:55** | **Step 2: Scope** | Subtopic, Metrics, Temp & Years | Multi-dimensional constraint filtering |
| **0:55 – 1:15** | **Step 3: Depth** | Depth Cards (Quick / Standard / Deep) | Paper volume & extraction depth budget |
| **1:15 – 1:35** | **Step 4: Review** | Review Plan Table & Launch Button | Parameter validation & task dispatch |
| **1:35 – 2:00** | **Step 5: Output** | Progress Timeline ➔ Final Results Tabs | Multi-provider pipeline & evidence report |

---

## 🎬 Bilingual Narration Script (Scene by Scene)

---

### [0:00 – 0:15] Introduction: The Challenge & The Entry Point
**画面演示 (On-Screen Action):**
> 鼠标从首页 Hero 区域平滑移动，展示 "AI-for-Science · Sodium-ion batteries" 标识，点击 **"Start Focused Research" (开始专题研究)** 按钮进入配置向导。

* **English Narration:**  
  *"Keeping up with rapid breakthroughs in sodium-ion battery research is overwhelming. General chatbots often hallucinate chemistry data. SoBRA changes that by turning a focused battery question into a fully verified, evidence-backed scientific report. Let's create a new research run from scratch."*
* **中文旁白:**  
  *“钠离子电池领域的文献爆发式增长，通用大模型经常产生化学数据幻觉。SoBRA 通过严谨的证据链，将一个聚焦的电池研究问题转化为全溯源的科研报告。让我们一起来创建一项全新的专题研究。”*
* **本步解析 (Step Analysis):**
  * **操作 (Action):** 点击“开始专题研究”进入 `/configure` 向导。
  * **目标 (Goal):** 确立专注模式，告别开放式盲目聊天。
  * **产出 (Output):** 初始化草稿配置状态。

---

### [0:15 – 0:35] Step 1: Define Focus (研究重点)
**画面演示 (On-Screen Action):**
> 选中 **"Anode Materials" (负极材料)** 卡片，在研究问题框中直接键入或选中预设基准问题：“*What synthesis temperature maximizes initial Coulombic efficiency in hard carbon?*”。

* **English Narration:**  
  *"Step one is Focus. We start by selecting one of eight dedicated domains—here, Anode Materials. Then, we define a precise scientific question, either by typing our own or choosing a curated benchmark question. This anchors our boundaries so the engine never strays outside sodium-ion chemistry."*
* **中文旁白:**  
  *“第一步是确立重点。首先在八大预设专业方向中选择，例如‘负极材料’。接着确定一个明确的科研问题，可以直接输入，也可以选用官方精选问题。这一步为检索锚定了清晰的科学边界，杜绝无关文献干扰。”*
* **本步解析 (Step Analysis):**
  * **操作 (Action):** 选择研究领域（如负极、正极、电解液/SEI等），确定研究问题（≥8个字符校验）。
  * **目标 (Goal):** 锁定研究议题，构建针对钠电领域的语义检索基底。
  * **产出 (Output):** 验证通过的研究主题与核心问题描述。

---

### [0:35 – 0:55] Step 2: Set Scope (研究范围与对比指标)
**画面演示 (On-Screen Action):**
> 点击下一步进入 Scope。子方向选中 **"Hard carbon" (硬碳)**；勾选指标 **ICE (首次库仑效率)** 与 **Specific Capacity (比容量)**；滑动年份滑块至 **2019–2025**，设定温度区间。

* **English Narration:**  
  *"Step two is Scope. Here, we narrow down the subtopic to Hard Carbon and select target metrics like Initial Coulombic Efficiency and Specific Capacity. We can also filter publication years, temperature windows, and study types. This builds the exact extraction schema for cross-paper comparisons."*
* **中文旁白:**  
  *“第二步是限定范围。将子方向聚焦至‘硬碳’，并勾选关心的对比指标，如首次库仑效率与比容量。同时可以滑动调节发表年份、测试温度与文献类型。这直接定义了后续横向数据对比的标准抽取矩阵。”*
* **本步解析 (Step Analysis):**
  * **操作 (Action):** 组合筛选子方向、数值对比指标、温度与年份跨度、文献类型与开放获取偏好。
  * **目标 (Goal):** 过滤噪音文献，统一实验条件维度，确保提取出的数值具有可比性。
  * **产出 (Output):** 多维文献过滤条件及结构化数据抽取模板（Extraction Schema）。

---

### [0:55 – 1:15] Step 3: Choose Research Depth (研究深度)
**画面演示 (On-Screen Action):**
> 点击下一步进入 Depth。鼠标悬停对比 Quick、Standard、Deep 三种模式，点击选中 **"Standard" (标准研究，分析 35–50 篇论文)**。

* **English Narration:**  
  *"Step three is Depth. We choose between Quick, Standard, or Deep research. 'Standard' surveys 35 to 50 deduplicated papers, extracting core synthesis conditions and electrochemical results within a few minutes. It gives us the sweet spot between processing speed and rigorous literature coverage."*
* **中文旁白:**  
  *“第三步是选择研究深度。系统提供快速、标准与深度三种层级。选择‘标准模式’将精读 35 至 50 篇去重文献，并在数分钟内完成合成工艺与电化学参数抽取，兼顾分析广度与交付效率。”*
* **本步解析 (Step Analysis):**
  * **操作 (Action):** 评估时间与分析规模预算，选定研究深度层级。
  * **目标 (Goal):** 平衡服务端多智能体抽取成本与分析覆盖率。
  * **产出 (Output):** 文献收集配额目标及全流程执行预算。

---

### [1:15 – 1:35] Step 4: Review Plan & Launch (方案审核与任务下发)
**画面演示 (On-Screen Action):**
> 页面跳转至 `/review` 页面。展示完整的结构化配置汇总表格，核对发起人姓名，随后点击高亮的 **"Start Research" (启动研究)** 按钮。

* **English Narration:**  
  *"Next, we land on the Review Plan screen. Before running server-side jobs, SoBRA presents a consolidated summary table. We verify our metrics, scope limits, and researcher attribution. Once satisfied, one click on 'Start Research' dispatches our task to the asynchronous background pipeline."*
* **中文旁白:**  
  *“进入方案审核页面。在调用后端流水线前，SoBRA 将生成一份完整的结构化清单。核对对比指标、研究范围与署名人信息，确认无误后点击‘启动研究’，任务立即提交至后台异步执行。”*
* **本步解析 (Step Analysis):**
  * **操作 (Action):** 全盘复核参数列表，签名并下发后台流水线任务。
  * **目标 (Goal):** 确保研究参数精准无误，防止算力与 API 资源浪费。
  * **产出 (Output):** 服务端创建独立的研究项目实例，生成唯一 `project_id`。

---

### [1:35 – 2:00] Step 5: Pipeline & Results (执行与结构化产出)
**画面演示 (On-Screen Action):**
> 展示实时流水线进度条（多源检索 ➔ DOI 去重 ➔ 深度抽取 ➔ 报告合成）。画面切换至最终结果页，快速扫过：**实验对比表格 (Comparison Table)**、**参数趋势散点图 (Trends)**、**研究空白 (Gaps)** 及 **带 DOI 原始证据 (Evidence)**。

* **English Narration:**  
  *"The backend simultaneously queries Semantic Scholar, Crossref, and OpenAlex, deduplicating papers by DOI. Within moments, the finalized report is ready: featuring structured experimental comparison tables, temperature-to-capacity trend charts, identified research gaps, and traceable DOI citations on every claim. Pure science, zero hallucinations."*
* **中文旁白:**  
  *“服务端同时并发检索多个学术数据库，按 DOI 智能去重并深度解析。数分钟后报告生成：包含结构化实验横向对比表、温度与容量趋势图、尚未探索的研究空白，且每一条结论都附带文献 DOI 原文追溯。严谨实证，杜绝虚构。”*
* **本步解析 (Step Analysis):**
  * **操作 (Action):** 后台自动完成检索、质检、解析；前端实时呈现交互式多维分析报告。
  * **目标 (Goal):** 交付具备科研级证据纪律（Evidence Discipline）的钠电综述报告。
  * **产出 (Output):** 包含摘要、实验对比、趋势分析、学术分歧、研究空白与逐条引用证据的完整报告。

---

## 📋 演示者速查备忘卡 (Presenter Cue Card)

| 阶段 / 步骤 | 耗时 | 核心动作说明 | 关键解说词提炼 (Keywords) |
| :--- | :--- | :--- | :--- |
| **0. Entry (入口)** | 15s | 点击 Start Focused Research | 钠电专属 (Dedicated to Sodium-ion)、拒绝幻觉 |
| **1. Focus (重点)** | 20s | 选材料领域 + 输入/选择问题 | 8大专业方向、锚定科学问题边界 |
| **2. Scope (范围)** | 20s | 定子方向 + 挑指标 + 划年份/温度 | 硬碳、ICE/比容量、构建横向对比矩阵 |
| **3. Depth (深度)** | 20s | 选 Standard 标准模式 | 35–50篇精读、平衡广度与生成速度 |
| **4. Review (审核)** | 20s | 核对汇总表 ➔ 启动研究 | 结构化配置核验、一键下发后台异步任务 |
| **5. Results (成果)** | 25s | 展示进度条 ➔ 结果各 Tab 切换 | 多源检索、实验对比表、趋势图、DOI逐条可溯源 |