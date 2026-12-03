import { experiences } from '../data';

export function Experience() {
  return (
    <section id="experience" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-gray-900 mb-12 text-center">
            工作經歷
          </h2>
          <div className="space-y-8">
            {experiences.map((exp) => (
              <div
                key={exp.id}
                className="border-l-4 border-blue-500 pl-6 py-4 hover:border-blue-600 transition-colors"
              >
                <div className="mb-2">
                  <h3 className="text-2xl font-semibold text-gray-900">
                    {exp.title}
                  </h3>
                  <p className="text-lg text-gray-700 mt-1">{exp.company}</p>
                  <p className="text-gray-600 mt-1">{exp.period}</p>
                </div>
                <ul className="space-y-2 mt-4">
                  {exp.description.map((item, index) => (
                    <li key={index} className="text-gray-700 flex items-start gap-2">
                      <span className="text-blue-500 mt-1">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                {exp.technologies && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {exp.technologies.map((tech, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
