export const resume = "/files/Abdullah_AI_resume.pdf"
export const email = "mgoher@engineering.upenn.edu"
export const profiles = [
  { name: "GitHub", url: "https://github.com/Abdullah3245" },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/abdullah-goher/" },
]

export interface Story {
  title: string
  label: string
  summary: string
  paragraphs: string[]
  tools: string[]
  links?: Record<string, string>
}

export type OpenStory = (story: Story) => void

const bias = {
  title: "Testing AI for bias",
  label: "AeternalLabs",
  summary: "Would a model make the same decision if only a person’s demographics changed? I built the harness that runs both versions of a prompt across 18+ models from 8 providers and checks whether the decision changes.",
  paragraphs: [
    "AI is moving into highly regulated industries like lending and healthcare. As the founding software engineer, I built the bias-testing harness from 0 to 1. It covers ten decision domains and runs on a FastAPI gateway in front of the model providers, a PostgreSQL database that stores every run, and a React front end that I restructured into modules. I worked directly with customers, research scientists and investors to define what “done” meant.",
    "I sped up the ML pipelines at least 2x with a thread pool for parallel requests, asynchronous programming, database indexing and load balancing across servers. Failures are isolated, so one slow provider never stalls a run. I also added unit and integration tests to the CI/CD pipeline, reviewed code and wrote 12+ technical documents.",
  ],
  tools: ["Python", "FastAPI", "PostgreSQL", "React", "JavaScript", "GitHub Actions"],
  links: { AeternalLabs: "https://aeternallabs.ai" },
} satisfies Story

const instruments = {
  title: "Counting surgical tools",
  label: "PennAdapt",
  summary: "Glare and overlapping instruments confused our first model in the operating room. Working with clinicians, we rebuilt the training set and reached over 90% accuracy across 75 tool classes.",
  paragraphs: [
    "Our team of ten worked with Penn Medicine surgeons and nurses to identify and count instruments in real time. I compared the public training images with operating room footage to see how glare, motion blur and overlapping tools affected the model.",
    "We curated and annotated 1,500+ images with clinicians. I retrained convolutional networks and vision transformers, and added a verification step that combines segmentation, classification and retrieval before displaying a count.",
  ],
  tools: ["PyTorch", "Computer vision", "ViT", "SAM", "RAG"],
  links: { PennAdapt: "https://www.pennadapt.com" },
} satisfies Story

const mobility = {
  title: "Mapping how people move",
  label: "NOMAD",
  summary: "At Penn’s CSS Lab, I built the backend of NOMAD, an NSF-funded platform that opens mobility data and analysis tools to researchers. I also processed multi-terabyte GPS data to map crowd density for 2026 World Cup planning.",
  paragraphs: [
    "Researchers were reading hundreds of mobility papers by hand. I integrated an advanced RAG pipeline over those papers that answers research queries accurately, with every answer cited to its source.",
    "NOMAD brings datasets, algorithms and papers together in a React and Express application. I built the APIs, connected MongoDB and S3, and made the Cypress and Vitest suites run 50% faster by running tests in parallel.",
    "For the lab’s disaster management work, I used PySpark on AWS EMR to build crowd density maps from Meta, Factori and SafeGraph data. I presented NOMAD at IC2S2 2025, the International Conference on Computational Social Science, in Sweden.",
  ],
  tools: ["React", "Express", "MongoDB", "AWS S3", "PySpark", "Cypress", "Vitest"],
  links: { "Visit NOMAD": "https://nomad.seas.upenn.edu", "CSS Lab": "https://css.seas.upenn.edu/" },
} satisfies Story

export const featured = [bias, instruments, mobility]

const septa = {
  title: "SEPTA incident assistant", label: "AI & data",
  summary: "I lead a six-person senior design team, mentored by AWS, building an AI assistant that helps SEPTA’s controllers and dispatchers find the right procedure during an incident.",
  paragraphs: [
    "The procedures live in paper binders and rule books. I worked on site at SEPTA’s Control Center and watched live shifts at the B and L line desks. Controllers would not type into a chatbot in the middle of an incident, so the design now starts from a no-typing menu of incident types, with search as a second path.",
    "I own the LLM and retrieval pipeline. The current prototype searches the procedures through an Amazon Bedrock knowledge base over S3. Every answer cites the exact passage or says the question is not covered. We are scoring it on incident scenarios for hit rate, faithfulness and citation accuracy.",
  ],
  tools: ["Python", "Amazon Bedrock", "RAG", "LLMs", "AWS S3"],
} satisfies Story

export const transit = {
  organization: "AWS + SEPTA", role: "Solutions Architect Engineer",
  period: "August 2026 – Current",
  summary: septa.summary,
  url: "#transit",
}

export const experienceStories = [
  { ...septa, label: transit.organization, title: transit.role },
  ...featured,
]

export const roles = [
  transit,
  {
    organization: "Penn CIS", role: "Teaching Assistant, Operating Systems",
    period: "Aug 2026 – Present",
    summary: "I help run a 200-student operating systems course. I teach recitations, hold weekly office hours, and run check-ins and demos for three C projects: penn-shell, PennFAT and PennOS.",
    url: "https://www.cis.upenn.edu/~cis5480/",
  },
  {
    organization: "AeternalLabs", role: "Founding Software Engineer",
    period: "May – Sep 2026",
    summary: "I built the bias-testing harness from 0 to 1 and sped up its ML pipelines at least 2x.",
    url: bias.links.AeternalLabs,
  },
  {
    organization: "PennAdapt", role: "Machine Learning Engineer",
    period: "Sep 2024 – Present",
    summary: "I work with Penn Medicine clinicians to identify and count surgical instruments in real time.",
    url: instruments.links.PennAdapt,
  },
  {
    organization: "Penn CSS Lab", role: "Lead Software Engineer Intern",
    period: "May – Dec 2025",
    summary: "I built the backend of NOMAD, an NSF-funded mobility research platform, and a cited RAG pipeline over hundreds of mobility papers.",
    url: mobility.links["CSS Lab"],
  },
  {
    organization: "Children’s Hospital of Philadelphia", role: "Full Stack Web Developer",
    period: "Nov 2024 – Aug 2025",
    summary: "I built a dashboard and 15+ forms that let clinical researchers design and update experiments themselves.",
    url: "https://www.research.chop.edu/people/birkan-tunc",
  },
]

export const projects: Story[] = [
  septa,
  {
    title: "PennOS", label: "Systems",
    summary: "Our team built a Unix-like operating system in C, from the scheduler to the shell.",
    paragraphs: ["The kernel uses priority-based round-robin scheduling. We implemented a FAT file system with mountable volumes and configurable block sizes. The shell runs on our own system calls and supports pipes, redirection and job control."],
    tools: ["C", "Concurrency", "File systems"],
  },
  {
    title: "Research Swarm", label: "AI & data",
    summary: "A research system that splits a question into parallel investigations and checks the claims before writing a cited answer.",
    paragraphs: ["A planner dispatches research branches through LangGraph. A model from a different provider reviews key claims to catch mistakes that agents using the same model might share. The system works with Claude, GPT, Gemini, Perplexity and local Ollama models."],
    tools: ["Python", "LangGraph", "LangChain", "FastAPI"],
  },
  {
    title: "AI knowledge base", label: "AI & data",
    summary: "A personal knowledge base of 700+ cross-linked pages that Claude agents write and maintain while I curate the sources and ask the questions.",
    paragraphs: ["A schema file defines three workflows. Ingest reads a new source and updates every page it touches. Query answers a question with citations back to the pages. Lint checks for contradictions, stale claims and broken links. The pages are plain Markdown in Obsidian, and Research Swarm reports feed back into it."],
    tools: ["Claude", "Obsidian", "MCP", "Markdown"],
  },
  {
    title: "News source classification", label: "AI & data",
    summary: "Our team trained a classifier to distinguish Fox and NBC headlines with 91.75% accuracy.",
    paragraphs: ["We expanded the dataset from 3,800 to 17,900 headlines and fine-tuned RoBERTa and DeBERTa. The best classifier paired RoBERTa with a linear support vector machine."],
    tools: ["PyTorch", "Hugging Face", "RoBERTa", "scikit-learn"],
    links: { "View code": "https://github.com/EtienneLee/CIS-5190---Group-55", "Dataset": "https://huggingface.co/datasets/PudgySquirrel/cis5190-news-headlines" },
  },
  { ...mobility, title: "NOMAD", label: "Web" },
  {
    title: "Safina", label: "Web",
    summary: "An interactive atlas of South Asian Islamic intellectual history, explored by map, timeline and search.",
    paragraphs: ["Safina covers 120+ scholars, 65+ major works, and 12 schools and movements across 10 regions. Each scholar page traces the chain of teaching through linked teachers and students, with names and titles in their original script."],
    tools: ["Interactive map", "Timeline", "Search"],
    links: { "Visit Safina": "https://safinasa.com" },
  },
  {
    title: "SIMTA Foods website", label: "Web",
    summary: "The export website for SIMTA Foods, a fruit pulp maker in Pakistan, with a product catalog and sample requests.",
    paragraphs: ["I built the site and integrated search engine optimization, so it ranks in the top 5 results for most of its target searches."],
    tools: ["Web design", "SEO"],
    links: { "Visit site": "https://www.simtafoods.com" },
  },
  {
    title: "Mini Minecraft", label: "Systems",
    summary: "A procedural 3D voxel world with multithreaded terrain generation and player physics.",
    paragraphs: ["I worked on streaming chunks of terrain, collision detection, jumping and swimming. The environment uses procedural trees and plants, a day and night cycle and atmospheric fog."],
    tools: ["C++", "OpenGL", "GLSL", "Multithreading"],
  },
  {
    title: "Steam data analysis", label: "AI & data",
    summary: "An analysis of more than 110,000 games to explore what predicts a game’s success.",
    paragraphs: ["I cleaned and visualized the Steam data and compared random forests, XGBoost and LightGBM to predict outcomes."],
    tools: ["Python", "pandas", "scikit-learn", "SciPy", "Matplotlib"],
    links: { "View code": "https://github.com/Abdullah3245/Steam_Data_Analysis", "Notebook": "https://colab.research.google.com/drive/1hapeUwkCeNfUn-uXfLU99tli3u7seR_M?usp=sharing" },
  },
  {
    title: "West Coast EV Explorer", label: "Web",
    summary: "A database and map for exploring electric vehicles and nearby charging stations across the West Coast.",
    paragraphs: ["I designed a normalized schema, optimized queries across 100,000+ rows with materialized views, and built APIs to find EVs by ZIP code and locate the nearest charger."],
    tools: ["PostgreSQL", "PostGIS", "Node.js", "Express", "React"],
  },
  {
    title: "AlumniConnectAI", label: "Web",
    summary: "A Chrome extension for finding alumni and identifying relevant people to connect with on LinkedIn.",
    paragraphs: ["The extension pairs alumni profile data with a matching system and integrates Stripe for premium features."],
    tools: ["React", "Vite", "Chrome Extensions", "Stripe"],
    links: { "Visit project": "https://alumniconnectai.lovable.app/", "View code": "https://github.com/Abdullah3245/AlumniConnectAI" },
  },
]
