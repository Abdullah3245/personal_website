const skills = [
  ["Languages", "Python, TypeScript, JavaScript, Java, C++, C, SQL"],
  ["AI & machine learning", "PyTorch, Hugging Face, LangChain, LangGraph, RAG, structured outputs, fine-tuning, computer vision, NLP"],
  ["Frontend", "React, Vite, HTML, CSS, Tailwind, Figma"],
  ["Backend", "Node.js, Express, FastAPI, REST APIs, MongoDB, PostgreSQL, SQLAlchemy"],
  ["Data science", "pandas, NumPy, PySpark, scikit-learn, Matplotlib, statistics, feature engineering"],
  ["Tools & infrastructure", "AWS (S3, EMR, Bedrock), Docker, Linux, Git, GitHub Actions CI/CD, pytest, Vitest, Cypress, Claude Code, Codex"],
]

export default function Skills() {
  return (
    <section className="wrap section" id="skills" tabIndex={-1}>
      <h2>Skills</h2>
      <dl>
        {skills.map(([label, tools]) => (
          <div key={label}><dt>{label}</dt><dd>{tools}</dd></div>
        ))}
      </dl>
    </section>
  )
}
