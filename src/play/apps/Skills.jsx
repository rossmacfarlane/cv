import { useState } from 'react';
import { cvData } from '../../data/cvData';
import { whereUsed } from '../utils';

const CATEGORY_NAMES = {
  languages: 'Languages',
  frameworks: 'Frameworks',
  tools: 'Tools',
  other: 'Other',
};

const Skills = ({ openApp }) => {
  const [selected, setSelected] = useState(null);
  const used = selected ? whereUsed(selected) : null;

  return (
    <div className="skills">
      <p className="muted">Tap a skill to see where I used it.</p>

      {Object.entries(cvData.skills).map(([category, list]) => (
        <section key={category} className="skill-group">
          <h2>{CATEGORY_NAMES[category] ?? category}</h2>
          <div className="chips">
            {list.map((skill) => (
              <button
                type="button"
                key={skill}
                className={`chip chip-button ${selected === skill ? 'selected' : ''}`}
                onClick={() => setSelected(selected === skill ? null : skill)}
                aria-pressed={selected === skill}
              >
                {skill}
              </button>
            ))}
          </div>
        </section>
      ))}

      {selected && (
        <div className="sheet" role="status">
          <button type="button" className="sheet-close" onClick={() => setSelected(null)} aria-label="Close">
            ×
          </button>
          <p className="sheet-title">{selected}</p>
          {used.jobs.length || used.projects.length ? (
            <>
              {used.jobs.map((job) => (
                <p key={job.id}>💼 {job.position} at {job.company}</p>
              ))}
              {used.projects.map((project) => (
                <p key={project.id}>🚀 {project.name}</p>
              ))}
              {used.jobs.length > 0 && (
                <button type="button" className="link-button" onClick={() => openApp('career')}>
                  Open Career →
                </button>
              )}
            </>
          ) : (
            <p className="muted">Picked up along the way.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default Skills;
