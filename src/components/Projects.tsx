import { projects, type Project } from '../data';
import { Link } from '../lib/router';

function ProjectCard({ project }: { project: Project }) {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      {project.images && project.images.length > 0 ? (
        <div className="relative h-64 bg-gray-100 overflow-hidden">
          <img
            src={project.images[0]}
            alt={`${project.name} 專案截圖`}
            className="w-full h-full object-cover"
          />
        </div>
      ) : project.id === 'ai-office' ? (
        <div className="relative h-64 bg-slate-900 overflow-hidden flex items-center justify-center">
          <img
            src="/brand/logo-192.webp"
            alt="Teddy Lee logo — Pixel Office 專案"
            width={120}
            height={120}
            className="w-[120px] h-[120px]"
            decoding="async"
          />
          <div className="absolute bottom-3 left-3 right-3 text-center text-xs text-slate-300 font-mono">
            Pixel Office · 互動示範
          </div>
        </div>
      ) : (
        <div className="relative h-64 bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center">
          <div className="text-6xl text-blue-500">
            {project.category === 'app' && '📱'}
            {project.category === 'web' && '🌐'}
            {project.category === 'backend' && '⚙️'}
            {project.category === 'tool' && '🔧'}
          </div>
        </div>
      )}
      
      <div className="p-6">
        <div className="mb-3">
          <h3 className="text-2xl font-bold text-gray-900">
            {project.name}
            {project.nameEn && (
              <span className="text-lg text-gray-600 ml-2">({project.nameEn})</span>
            )}
          </h3>
          <p className="text-blue-600 font-medium mt-1">{project.tagline}</p>
        </div>
        
        <div className="space-y-2 mb-4">
          {project.description.map((desc, index) => (
            <p key={index} className="text-gray-700 text-sm">
              {desc}
            </p>
          ))}
        </div>
        
        <div className="mb-4">
          <p className="text-sm text-gray-600">
            <span className="font-semibold">角色：</span>{project.role}
          </p>
          <p className="text-sm text-gray-600">
            <span className="font-semibold">時間：</span>{project.period}
          </p>
        </div>
        
        {project.highlights && project.highlights.length > 0 && (
          <div className="mb-4">
            <h4 className="font-semibold text-gray-900 mb-2">主要成果：</h4>
            <ul className="space-y-1">
              {project.highlights.map((highlight, index) => (
                <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                  <span className="text-blue-500 mt-1">✓</span>
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        
        <div className="flex flex-wrap gap-2 mb-4">
          {project.technologies.map((tech, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
            >
              {tech}
            </span>
          ))}
        </div>
        
        <div className="flex gap-3 pt-4 border-t flex-wrap">
          {project.internalUrl && (
            <Link
              to={project.internalUrl}
              className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1 font-medium"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
              開啟互動示範
            </Link>
          )}
          {project.demoUrl && (
            <span className="text-sm text-gray-600 flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              {project.demoUrl}
            </span>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
              GitHub
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export function Projects() {
  return (
    <section id="projects" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-gray-900 mb-12 text-center">
            專案作品
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
