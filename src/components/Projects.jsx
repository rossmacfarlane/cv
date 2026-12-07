import { cvData } from '../data/cvData';
import Icon from './Icon';
import Section from './Section';

const Projects = () => {
  const { projects = [] } = cvData;
  if (projects.length === 0) return null;

  return (
    <Section id="projects" title="Projects">
      <ul className="projects">
        {projects.map((project) => (
          <li key={project.id} className="project">
            <h3 className="project-name">{project.name}</h3>
            <p className="project-description">{project.description}</p>
            {project.technologies?.length > 0 && (
              <p className="tech">
                {project.technologies.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </p>
            )}
            {(project.url || project.github) && (
              <p className="project-links">
                {project.url && (
                  <a href={project.url} target="_blank" rel="noopener noreferrer">
                    Live <Icon name="arrow" size={12} />
                  </a>
                )}
                {project.github && (
                  <a href={project.github} target="_blank" rel="noopener noreferrer">
                    Code <Icon name="arrow" size={12} />
                  </a>
                )}
              </p>
            )}
          </li>
        ))}
      </ul>
    </Section>
  );
};

export default Projects;
