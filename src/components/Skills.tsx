const skills = [
  ["Languages", "Python, TypeScript, JavaScript, Java, C++, C, SQL"],
  ["Machine learning", "PyTorch, TensorFlow, Hugging Face, LangChain, LangGraph, RAG, fine-tuning, computer vision, NLP"],
  ["Frontend", "React, Vite, HTML, CSS, Tailwind, Redux, Figma"],
  ["Backend", "Node.js, Express, FastAPI, REST APIs, MongoDB, PostgreSQL, SQLAlchemy"],
  ["Data science", "pandas, NumPy, PySpark, scikit-learn, Matplotlib, statistics, feature engineering"],
  ["Infrastructure & testing", "AWS, Linux, Docker, Git, Cypress, Vitest, pytest"],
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
