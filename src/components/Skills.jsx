import { cvData } from '../data/cvData';
import Section from './Section';

const GROUPS = [
  { key: 'languages', label: 'Languages' },
  { key: 'frameworks', label: 'Frameworks' },
  { key: 'tools', label: 'Tools' },
  { key: 'other', label: 'Other' },
];

const Skills = () => {
  const { skills, coreSkills = [] } = cvData;
  const core = new Set(coreSkills);
  const others = GROUPS.map((group) => ({
    ...group,
    items: (skills[group.key] || []).filter((skill) => !core.has(skill)),
  })).filter((group) => group.items.length > 0);

  return (
    <Section id="skills" title="Skills">
      {coreSkills.length > 0 && (
        <>
          <h3 className="subhead">Day to day</h3>
          <ul className="chips">
            {coreSkills.map((skill) => (
              <li key={skill} className="chip">
                {skill}
              </li>
            ))}
          </ul>
        </>
      )}

      {others.length > 0 && (
        <>
          <h3 className="subhead">Also worked with</h3>
          <dl className="skill-groups">
            {others.map(({ key, label, items }) => (
              <div key={key}>
                <dt>{label}</dt>
                <dd>{items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </Section>
  );
};

export default Skills;
