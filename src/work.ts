export const resume = "/files/Abdullah_AI_resume.pdf"
export const email = "mgoher@engineering.upenn.edu"
export const profiles = [
  { name: "GitHub", url: "https://github.com/Abdullah3245" },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/abdullah-goher-801ba227b/" },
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

const bias: Story = {
  title: "Testing AI for bias",
  label: "AeternalLabs",
  summary: "Would a model make the same decision if only a person’s demographics changed? I built a system that runs both versions of a prompt across 18+ models and compares the answers.",
  paragraphs: [
    "As the first engineering hire, I built the React interface, the FastAPI gateway and the PostgreSQL audit trail. We tested decisions in more than ten regulated domains, including lending and healthcare.",
    "Running requests to eight providers in parallel made the evaluation harness 1.88× faster. I built a scoring engine that measures how far the decisions diverge and reports confidence bounds.",
    "I also grew the test suite from one test to 80 and set up GitHub Actions to check changes before they could merge.",
  ],
  tools: ["Python", "FastAPI", "React", "TypeScript", "PostgreSQL", "GitHub Actions"],
  links: { AeternalLabs: "https://aeternallabs.ai" },
}

const instruments: Story = {
  title: "Counting surgical tools",
  label: "PennAdapt",
  summary: "Glare and overlapping instruments confused our first model in the operating room. Working with clinicians, we rebuilt the training set and reached over 90% accuracy across 75 tool classes.",
  paragraphs: [
    "Our team of ten worked with Penn Medicine surgeons and nurses to identify and count instruments in real time. The first training set came from public datasets. I compared it with operating room footage and found that glare, motion blur and partial views were missing.",
    "We curated and annotated more than 1,500 images with clinicians. I retrained convolutional networks and vision transformers, and added a verification step that combines segmentation, classification and retrieval before displaying a count.",
  ],
  tools: ["PyTorch", "Computer vision", "ViT", "SAM", "RAG"],
  links: { PennAdapt: "https://pennadapt.wixsite.com/pennadapt" },
}

const mobility: Story = {
  title: "Mapping how people move",
  label: "Nomad",
  summary: "At Penn’s CSS Lab, I built a platform for mobility researchers to share datasets and algorithms. I also processed terabytes of GPS data to map crowd density for World Cup planning.",
  paragraphs: [
    "Researchers needed to extract measurements from more than 100 mobility papers by hand. I built a retrieval pipeline that reads each paper and returns the measurements as structured data.",
    "Nomad brings those resources together in a React and Express application. I built the APIs, connected MongoDB and S3, and parallelized the test suites to cut their runtime in half.",
    "For the lab’s disaster management work, I used PySpark on AWS EMR to build crowd density maps from Meta, Factori and SafeGraph data.",
  ],
  tools: ["React", "Express", "MongoDB", "AWS S3", "PySpark", "Cypress", "Vitest"],
  links: { "Visit Nomad": "https://nomad.seas.upenn.edu", "CSS Lab": "https://css.seas.upenn.edu/" },
}

export const featured = [bias, instruments, mobility]

export const roles = [
  {
    organization: "Penn CIS", role: "Teaching Assistant, Operating Systems",
    period: "Aug 2026 – Present",
    summary: "I teach recitations and help students debug their own kernels in CIS 4480/5480.",
    url: "https://www.cis.upenn.edu/~cis5480/",
  },
  {
    organization: "AeternalLabs", role: "Founding Software Engineer",
    period: "May – Sep 2026",
    summary: "As the first engineering hire, I built the evaluation platform and sped up parallel model tests by 1.88×.",
    url: bias.links!.AeternalLabs,
  },
  {
    organization: "PennAdapt", role: "Machine Learning Engineer",
    period: "Sep 2024 – Present",
    summary: "I work with Penn Medicine clinicians to identify and count surgical instruments in real time.",
    url: instruments.links!.PennAdapt,
  },
  {
    organization: "Penn CSS Lab", role: "Lead Software Engineer Intern",
    period: "May – Dec 2025",
    summary: "I built Nomad and automated data extraction from more than 100 mobility papers.",
    url: mobility.links!["CSS Lab"],
  },
  {
    organization: "Children’s Hospital of Philadelphia", role: "Full Stack Web Developer",
    period: "Nov 2024 – Aug 2025",
    summary: "I built a dashboard and 15+ forms that let clinical researchers design and update experiments themselves.",
    url: "https://www.research.chop.edu/people/birkan-tunc",
  },
]

export const projects: Story[] = [
  {
    title: "SEPTA incident recovery", label: "AI & data",
    summary: "A six-person senior design project with SEPTA and AWS. We’re building an assistant that helps operators find the right recovery procedure during service disruptions.",
    paragraphs: ["Operators have to search PDF rulebooks under time pressure. Our retrieval system surfaces the relevant passages and cites the source with each answer so the operator can check the procedure before acting."],
    tools: ["Python", "AWS", "LLMs", "RAG"],
  },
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
    title: "News source classification", label: "AI & data",
    summary: "Our team trained a classifier to distinguish Fox and NBC headlines with 91.75% accuracy.",
    paragraphs: ["We expanded the dataset from 3,800 to 17,900 headlines and fine-tuned RoBERTa and DeBERTa. The best classifier paired RoBERTa with a linear support vector machine."],
    tools: ["PyTorch", "Hugging Face", "RoBERTa", "scikit-learn"],
    links: { "View code": "https://github.com/EtienneLee/CIS-5190---Group-55", "Dataset": "https://huggingface.co/datasets/PudgySquirrel/cis5190-news-headlines" },
  },
  { ...mobility, title: "Nomad", label: "Web" },
  {
    title: "Mini Minecraft", label: "Systems",
    summary: "A procedural 3D voxel world with multithreaded terrain generation and player physics.",
    paragraphs: ["I worked on streaming chunks of terrain, collision detection, jumping and swimming. The environment uses procedural trees and plants, a day and night cycle and atmospheric fog."],
    tools: ["C++", "OpenGL", "GLSL", "Multithreading"],
  },
  {
    title: "Penn Muslim Alumni Data", label: "Web",
    summary: "An alumni directory that connected more than 200 members of Penn’s Muslim community.",
    paragraphs: ["I built structured member profiles, search, filters and job postings backed by a custom PostgreSQL schema. The project is now archived."],
    tools: ["TypeScript", "PostgreSQL", "React", "Node.js", "Heroku"],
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
  {
    title: "J to RISC-V compiler", label: "Systems",
    summary: "A compiler that translates a stack-based language into RISC-V assembly.",
    paragraphs: ["I built the parser and code generator in C. Generated functions follow the standard calling convention so they can interoperate with Clang, including arithmetic and logical operations."],
    tools: ["C", "RISC-V assembly", "Compiler design"],
  },
  {
    title: "Markov chain Twitter bot", label: "AI & data",
    summary: "A Java bot that generates tweets by learning which words tend to follow one another.",
    paragraphs: ["The generator samples from word transition probabilities. I wrote JUnit tests covering 90% of the code."],
    tools: ["Java", "Markov chains", "JUnit"],
    links: { "View code": "https://github.com/Abdullah3245/TwitterBot" },
  },
]
