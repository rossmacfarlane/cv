import { useState } from 'react';
import { cvData } from '../../data/cvData';
import { hueFor } from '../utils';

const initials = (name) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('');

const Projects = () => {
  const [openId, setOpenId] = useState(null);
  const project = cvData.projects.find((p) => p.id === openId);

  return (
    <div className="projects">
      <div className="project-grid">
        {cvData.projects.map((p) => {
          const hue = hueFor(p.name);
          return (
            <button
              type="button"
              key={p.id}
              className={`project-card ${openId === p.id ? 'selected' : ''}`}
              onClick={() => setOpenId(openId === p.id ? null : p.id)}
              aria-pressed={openId === p.id}
            >
              <span
                className="project-cover"
                style={{ background: `linear-gradient(135deg, hsl(${hue} 80% 60%), hsl(${(hue + 50) % 360} 70% 40%))` }}
                aria-hidden="true"
              >
                {initials(p.name)}
              </span>
              <span className="project-name">{p.name}</span>
            </button>
          );
        })}
      </div>

      {project && (
        <div className="sheet" role="status">
          <button type="button" className="sheet-close" onClick={() => setOpenId(null)} aria-label="Close">
            ×
          </button>
          <p className="sheet-title">{project.name}</p>
          <p>{project.description}</p>
          <div className="chips">
            {project.technologies.map((t) => (
              <span key={t} className="chip">{t}</span>
            ))}
          </div>
          <div className="sheet-links">
            {project.url && (
              <a href={project.url} target="_blank" rel="noreferrer">Visit site ↗</a>
            )}
            {project.github && (
              <a href={project.github} target="_blank" rel="noreferrer">Code on GitHub ↗</a>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;
