export interface Project {
  id: string;
  number: string;
  title: string;
  category: string;
  tagline: string;
  description: string;
  problem: string;
  solution: string;
  technologies: string[];
  metrics: { label: string; value: string }[];
  repoUrl: string;
  liveUrl?: string;
  accent: string;
}

export interface SystemStage {
  step: string;
  name: string;
  label: string;
  heading: string;
  description: string;
  deliverable: string;
  tech: string[];
}

export interface Experiment {
  id: string;
  number: string;
  title: string;
  category: string;
  status: "CONCEPT" | "EXPERIMENT" | "PROTOTYPE";
  description: string;
  takeaway: string;
  tags: string[];
}

export interface Experience {
  role: string;
  company: string;
  period: string;
  focus: string[];
  description: string;
  tags: string[];
}

export interface SkillCategory {
  category: string;
  description: string;
  skills: string[];
}

export interface Education {
  institution: string;
  location: string;
  degree: string;
  specialization: string;
  period: string;
}

export interface Certification {
  title: string;
  issuer: string;
  year: string;
  badge?: string;
}

export const CHAPTERS = [
  { id: "hero", number: "01", label: "INTRO", title: "THE INFINITE HORIZON" },
  { id: "discovery", number: "02", label: "DISCOVERY", title: "THE DISCOVERY" },
  { id: "work", number: "03", label: "WORK", title: "THE WORK" },
  { id: "system", number: "04", label: "SYSTEM", title: "THE SYSTEM" },
  { id: "experiments", number: "05", label: "EXPERIMENTS", title: "THE EXPERIMENTS" },
  { id: "person", number: "06", label: "PERSON", title: "THE PERSON" },
  { id: "horizon", number: "07", label: "NEXT", title: "THE NEXT HORIZON" },
];

export const PROJECTS: Project[] = [
  {
    id: "ev-charger",
    number: "01",
    title: "EV Charger Operations Platform",
    category: "DISTRIBUTED SYSTEMS & IOT",
    tagline: "High-throughput operational telemetry & charger management infrastructure",
    description:
      "A production-grade operations backend and interactive dashboard built to monitor, manage, and dispatch maintenance workflows for widespread electric vehicle charging networks.",
    problem:
      "Charging station operators suffer from fragmented telemetry across disparate hardware protocols, leading to undetected hardware downtime, missed SLA thresholds, and manual ticketing.",
    solution:
      "Engineered a resilient NestJS + TypeORM backend connected to PostgreSQL (Neon), featuring live simulated OCPP telemetry feeds, automated fault detection, ticket lifecycle tracking, and authenticated role-based interfaces.",
    technologies: ["Next.js", "NestJS", "TypeORM", "PostgreSQL", "Neon", "TypeScript"],
    metrics: [
      { label: "PROTOCOL", value: "OCPP 2.0.1" },
      { label: "TELEMETRY", value: "Simulated Feed" },
      { label: "DATA STORE", value: "Serverless Postgres" },
    ],
    repoUrl: "https://github.com/SiddSynth/EV-Charger-Operations-Platform",
    liveUrl: "https://ev-charger-operations-platform-gijy.vercel.app/",
    accent: "from-violet-500/20 via-purple-500/10 to-transparent",
  },
  {
    id: "querymate",
    number: "02",
    title: "QueryMate — AI Business Intelligence Platform",
    category: "NATURAL LANGUAGE BI & SQL SYNTHESIS",
    tagline: "Natural language query translation for 100K+ transactions across 9 relational tables",
    description:
      "Conversational business intelligence system that turns unformatted business questions into syntactically verified SQL queries, running queries against 100K+ transactions to surface dynamic charts.",
    problem:
      "Non-technical stakeholders and product leads often wait days for data engineering teams to answer ad-hoc metric attribution questions, slowing strategic decision velocity.",
    solution:
      "Built a natural language-to-SQL platform allowing non-technical users to query 100K+ e-commerce transactions without writing SQL. Integrated 9 relational tables into a unified SQLite database and used Google Gemini to generate SQL and summarize results.",
    technologies: ["Google Gemini API", "SQLite", "Python", "LangChain", "DuckDB", "React"],
    metrics: [
      { label: "DATA VOLUME", value: "100K+ Transactions" },
      { label: "DATA SCHEMA", value: "9 Relational Tables" },
      { label: "QUERY INTERFACE", value: "Natural Language" },
    ],
    repoUrl: "https://github.com/SiddSynth/querymate-ai-business-intelligence",
    accent: "from-indigo-500/20 via-violet-500/10 to-transparent",
  },
  {
    id: "finance-analyst",
    number: "03",
    title: "Agentic RAG Financial Assistant",
    category: "AGENTIC RAG & SEC ANALYSIS",
    tagline: "Hybrid retrieval and cooldown-managed reasoning agent for dense 10-K, 10-Q & 8-K filings",
    description:
      "An autonomous financial intelligence assistant that parses multi-page earnings releases, SEC disclosures, and financial statements to deliver cross-verified numerical analysis.",
    problem:
      "Standard vector-only RAG pipelines collapse when reading dense tabular financial filings, misaligning numbers across fiscal quarters, hallucinating balance sheet metrics, and hitting API rate limits.",
    solution:
      "Ingested 129 MB of financial PDFs (10-K, 10-Q, 8-K) and split them into 1,308 chunks. Built a hybrid retriever combining BM25 keyword matching with ChromaDB vector search and LangChain. Added an agent that routes queries and manages API cooldowns.",
    technologies: ["Python", "LangChain", "Hugging Face", "ChromaDB", "BM25", "FastAPI"],
    metrics: [
      { label: "DATA INGESTION", value: "129 MB (1,308 Chunks)" },
      { label: "RETRIEVAL", value: "BM25 + Vector Search" },
      { label: "SOURCE MATERIAL", value: "SEC Filings" },
    ],
    repoUrl: "https://github.com/SiddSynth/agentic-rag-financial-analyst",
    accent: "from-cyan-500/20 via-violet-500/10 to-transparent",
  },
  {
    id: "govone",
    number: "04",
    title: "GovOne — Vernacular Civic AI",
    category: "CIVIC AI & MULTILINGUAL NLP",
    tagline: "Unified multilingual discovery gateway for Indian government welfare schemes",
    description:
      "A citizen-first conversational gateway helping citizens discover and verify eligibility for central and state government welfare schemes in English, Hindi, and Hinglish.",
    problem:
      "Citizens miss out on vital welfare benefits and subsidies because criteria are locked inside complex bureaucratic circulars spread across 80+ isolated department portals.",
    solution:
      "Developed an open conversational portal utilizing Multilingual SBERT and Qdrant vector spaces, allowing colloquial, speech-first search and automatic eligibility matching for schemes like PM Surya Ghar and KUSUM.",
    technologies: ["Next.js", "FastAPI", "Qdrant", "Multilingual SBERT", "Python"],
    metrics: [
      { label: "LANGUAGES", value: "English · Hindi · Hinglish" },
      { label: "VECTOR STORE", value: "Qdrant Vector DB" },
      { label: "DISCOVERY", value: "Semantic Search" },
    ],
    repoUrl: "https://github.com/SiddSynth/GovOne",
    liveUrl: "https://gov-one-seven.vercel.app/",
    accent: "from-purple-500/20 via-pink-500/10 to-transparent",
  },
  {
    id: "superstore-analytics",
    number: "05",
    title: "Sales Analytics & Forecasting Dashboard",
    category: "MACHINE LEARNING & RETAIL BI",
    tagline: "$2.30M retail transaction analysis, $25.7K loss mitigation & ML sales forecasting",
    description:
      "A comprehensive business analytics and predictive forecasting platform dissecting multi-year commercial operations to uncover hidden margin drains and project revenue trends.",
    problem:
      "Gross sales figures masked severe negative profit margins across regional sub-categories; uncontrolled discounting up to 80% led to an undetected $25.7K loss in Texas operations.",
    solution:
      "Analyzed a $2.30M retail sales dataset with 9,994 records across 4 regions using Python and Pandas. Built predictive machine learning models (Linear Regression, Random Forest, Prophet) and designed an interactive Power BI dashboard tracking sales, profit margins, and regional performance.",
    technologies: ["Python", "Pandas", "Scikit-learn", "Prophet", "Power BI", "SQL"],
    metrics: [
      { label: "DATASET SCOPE", value: "$2.30M (9,994 Records)" },
      { label: "LOSS MITIGATION", value: "$25.7K Loss in Texas" },
      { label: "FORECASTING", value: "Random Forest · Prophet" },
    ],
    repoUrl: "https://github.com/SiddSynth",
    accent: "from-blue-500/20 via-violet-500/10 to-transparent",
  },
  {
    id: "ai-sentinel",
    number: "06",
    title: "AI Sentinel",
    category: "CONVERSATIONAL AI EVALUATION",
    tagline: "Test conversational agents before they go live",
    description: "An independent prototype that simulates difficult customer conversations and helps teams evaluate agent responses before deployment.",
    problem: "An agent can handle routine requests and still fail when a customer asks for a policy exception or changes direction mid-conversation.",
    solution: "Run multi-turn scenarios with simulated customer personas, review failures across safety, policy compliance, and response quality, then export a validation report.",
    technologies: ["Python", "Google Gemini"],
    metrics: [
      { label: "SCENARIOS", value: "Simulated Customers" },
      { label: "EVALUATION", value: "Multi-Turn Dialogues" },
      { label: "OUTPUT", value: "PDF Report" },
    ],
    repoUrl: "https://github.com/SiddSynth/AI-Sentinal",
    liveUrl: "https://drive.google.com/file/d/1lhV2aC5osRzm2ORcVOYxeR_nVM6qbjfb/view?usp=sharing",
    accent: "from-violet-500/20 via-purple-500/10 to-transparent",
  },
  {
    id: "podcast-os",
    number: "07",
    title: "Podcast OS",
    category: "AI TOOLS FOR PODCAST PRODUCTION",
    tagline: "From guest research to the clips worth keeping",
    description: "A production workspace for researching guests, drafting interview questions, searching transcripts, and finding candidate clips.",
    problem: "Podcast teams often piece together episode prep and post-production across separate documents, transcripts, and tools.",
    solution: "Bring guest research, transcript search, clip discovery, and sponsor outreach into one workspace backed by a FastAPI service.",
    technologies: ["Next.js", "FastAPI", "LangChain", "Google Gemini", "ChromaDB"],
    metrics: [
      { label: "PRE-PRODUCTION", value: "Guest Research" },
      { label: "POST-PRODUCTION", value: "Transcript Search" },
      { label: "EDITORIAL TOOLS", value: "Clip Discovery" },
    ],
    repoUrl: "https://github.com/SiddSynth/Podcast-OS",
    accent: "from-indigo-500/20 via-violet-500/10 to-transparent",
  },
];

export const SYSTEM_STAGES: SystemStage[] = [
  {
    step: "01",
    name: "IDEA",
    label: "INPUT",
    heading: "Dissect the Core Constraint",
    description:
      "Every project begins by cutting through speculative noise. I isolate the foundational bottleneck—latency, fragmented data, or inaccessible knowledge—and formulate the concrete engineering objective.",
    deliverable: "System Thesis & Architecture Charter",
    tech: ["Constraint Mapping", "Domain Synthesis", "User Flow Modeling"],
  },
  {
    step: "02",
    name: "DATA",
    label: "PROCESS",
    heading: "Structure & Ingestion Pipelines",
    description:
      "Real intelligence requires immaculate data contracts. I design normalized relational schemas, vector indexing spaces, or ingestion buses that guarantee zero-loss data flow.",
    deliverable: "Relational / Vector Data Models",
    tech: ["PostgreSQL", "TypeORM", "Qdrant", "ChromaDB"],
  },
  {
    step: "03",
    name: "EXPERIMENT",
    label: "REASON",
    heading: "Algorithmic Exploration & Benchmarking",
    description:
      "I don't blindly reach for monolithic LLMs when a fast vector lookup or SQL optimization solves the problem in 5ms. I test heuristics, retrieval strategies, and evaluate latency boundaries.",
    deliverable: "Benchmarked Logic & Retrieval Pipeline",
    tech: ["BM25", "SBERT", "Prompt Chains", "DuckDB"],
  },
  {
    step: "04",
    name: "MODEL",
    label: "BUILD",
    heading: "Intelligent Agent & System Formulation",
    description:
      "Connecting model reasoning with deterministic software components. Tool calls, schema verification, memory persistence, and guardrails convert probabilistic models into dependable software engines.",
    deliverable: "Validated Agent Workflows & API Endpoints",
    tech: ["LangChain", "Gemini API", "FastAPI", "NestJS"],
  },
  {
    step: "05",
    name: "PRODUCT",
    label: "ITERATE",
    heading: "Reactive Editorial Interfaces",
    description:
      "Software should be tactile and compelling. I craft high-craft, hardware-accelerated user interfaces with responsive feedback, graceful fallback states, and editorial visual hierarchy.",
    deliverable: "Full-Stack Interactive Experience",
    tech: ["Next.js (App Router)", "TypeScript", "Tailwind CSS", "GSAP"],
  },
  {
    step: "06",
    name: "IMPACT",
    label: "SHIP",
    heading: "Hardening, Deployment & Observability",
    description:
      "Zero-downtime containerized deployments, edge distribution, error tracing, and performance monitoring. Software is only truly finished when it is running smoothly in production.",
    deliverable: "Production Cloud Deployment",
    tech: ["Vercel Edge", "Docker", "CI/CD Actions", "Sentry"],
  },
];

export const EXPERIMENTS: Experiment[] = [
  {
    id: "gamevault",
    number: "01",
    title: "GameVault",
    category: "PRODUCT ARCHITECTURE",
    status: "CONCEPT",
    description:
      "A spatial video game curation and telemetry library concept featuring interactive release timelines, developer pedigree trees, and ambient soundscapes.",
    takeaway: "Exploring non-grid layout architectures for large interactive media collections.",
    tags: ["Next.js", "Spatial UI", "Game Data", "Motion"],
  },
  {
    id: "gen-ui",
    number: "02",
    title: "Generative UI Schemas",
    category: "AI & INTERACTION",
    status: "EXPERIMENT",
    description:
      "Dynamic rendering of interactive UI components directly from structured JSON payloads emitted by language models during multi-turn analytical chat.",
    takeaway: "Eliminating static response bubbles in conversational intelligence tools.",
    tags: ["LLM Tool Calling", "React 19", "Schema Parsing", "Zod"],
  },
  {
    id: "agent-swarms",
    number: "03",
    title: "Local Agent Micro-Swarms",
    category: "SYSTEMS EXPERIMENT",
    status: "PROTOTYPE",
    description:
      "Orchestration of lightweight local language models (Ollama / Qwen) executing parallel subtasks: research, citation checking, and code syntax validation.",
    takeaway: "Local privacy-first agent execution without cloud API dependency.",
    tags: ["Ollama", "Python", "AsyncIO", "Local LLM"],
  },
  {
    id: "scroll-canvas",
    number: "04",
    title: "Sub-Millisecond Scroll Scrub",
    category: "INTERACTION CRAFT",
    status: "PROTOTYPE",
    description:
      "Exploring low-level hardware decoder behavior and GPU vsync synchronization for 120fps video and canvas scrubbing on ProMotion screens.",
    takeaway: "Pushing the boundaries of web animation performance beyond standard video controls.",
    tags: ["GSAP", "Canvas 2D", "RAF Loops", "WebGL"],
  },
];

export const EXPERIENCES: Experience[] = [
  {
    role: "Data Analyst Intern",
    company: "Excelerate",
    period: "Jul 2025 – Aug 2025 (Remote)",
    focus: [
      "SQL & PostgreSQL",
      "500K+ Transactions",
      "Tableau Dashboards",
      "15+ KPIs",
      "A/B Testing (+12%)",
      "Automated Reporting (~40%)",
    ],
    description:
      "Analyzed 500K+ transactional records using SQL and PostgreSQL, delivering insights across sales, marketing, and operations. Built Tableau dashboards tracking 15+ KPIs, reducing manual reporting effort by ~40% and enabling faster reporting. Performed A/B testing and automated analytics workflows using Python and SQL, contributing to a 12% improvement in campaign conversion.",
    tags: ["SQL", "PostgreSQL", "Tableau", "Python", "A/B Testing", "KPI Tracking"],
  },
  {
    role: "Data Science Intern",
    company: "EcoTech Services",
    period: "Sep 2025 – Oct 2025 (Remote)",
    focus: [
      "Python & Scikit-learn",
      "Feature Engineering",
      "Hyperparameter Tuning",
      "Predictive Modeling",
      "Exploratory Data Analysis",
      "Model Evaluation",
    ],
    description:
      "Developed and evaluated machine learning models using Python and Scikit-learn, applying feature engineering and hyperparameter tuning to improve model performance. Performed data preprocessing, exploratory data analysis (EDA), and rigorous model evaluation to build reliable predictive models.",
    tags: ["Python", "Scikit-learn", "Pandas", "EDA", "Hyperparameter Tuning", "Predictive Modeling"],
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    category: "PROGRAMMING & DATABASES",
    description: "Core languages, relational schemas, query optimization & data stores",
    skills: ["Python", "SQL", "PostgreSQL", "MySQL", "SQLite", "DuckDB"],
  },
  {
    category: "DATA ANALYSIS & BI",
    description: "Executive dashboards, KPI attribution & exploratory analysis",
    skills: ["Power BI", "Tableau", "Excel", "Google Looker Studio", "Pandas", "NumPy"],
  },
  {
    category: "MACHINE LEARNING",
    description: "Predictive algorithms, hyperparameter tuning & feature engineering",
    skills: [
      "Scikit-learn",
      "XGBoost",
      "Random Forest",
      "Regression",
      "Feature Engineering",
      "Hyperparameter Tuning",
      "Model Evaluation",
    ],
  },
  {
    category: "APPLIED AI & RAG",
    description: "Retrieval-augmented generation, language models & vector stores",
    skills: [
      "LangChain",
      "Retrieval-Augmented Generation (RAG)",
      "ChromaDB",
      "Hugging Face Transformers",
      "Google Gemini API",
      "OpenAI API",
      "BM25 Search",
    ],
  },
  {
    category: "SOFTWARE & TOOLS",
    description: "Version control, API design & modern full-stack web architectures",
    skills: ["Git", "GitHub", "FastAPI", "Next.js", "TypeScript", "Tailwind CSS", "Docker"],
  },
];

export const EDUCATION: Education = {
  institution: "Babu Banarasi Das University",
  location: "Lucknow, India",
  degree: "B.Tech in Computer Science",
  specialization: "Artificial Intelligence",
  period: "Sep 2022 – Jun 2026",
};

export const CERTIFICATIONS: Certification[] = [
  {
    title: "Google Developer Program (Premium Tier)",
    issuer: "Google Cloud Innovator · Gemini Enterprise Agent Ready",
    year: "2025",
    badge: "GOOGLE CLOUD",
  },
  {
    title: "Infosys Data Analytics Training",
    issuer: "SQL, Data Analysis, Reporting & Business Intelligence",
    year: "2025",
    badge: "INFOSYS",
  },
  {
    title: "Python for Data Science",
    issuer: "Babu Banarasi Das University",
    year: "2025",
    badge: "ACADEMIC",
  },
];

export const PROFILE = {
  name: "Siddharth Sharma",
  shortName: "Siddharth",
  monogram: "SS",
  phone: "+91-8957359343",
  degree: "B.Tech in Computer Science (Artificial Intelligence)",
  institution: "Babu Banarasi Das University, Lucknow, India",
  gradYear: "Sep 2022 – Jun 2026",
  status: "Open for Data, AI & Software Engineering Roles · Immediate Availability",
  headline: "Turning ideas into intelligent experiences.",
  subheadline: "I build thoughtful technology at the intersection of data, intelligence and design.",
  bio: "Data professional skilled in Python, SQL, Machine Learning, and Power BI, with hands-on experience turning real-world data into actionable insights and predictive solutions. Experienced in data analysis, visualization, feature engineering, model evaluation, and building AI-powered applications using Generative AI and RAG.",
  email: "siddharthsharma0633@gmail.com",
  linkedin: "https://www.linkedin.com/in/siddharth633/",
  github: "https://github.com/SiddSynth",
  portfolioUrl: "https://siddsynth.github.io",
  resumeUrl: "/resume.pdf",
};
