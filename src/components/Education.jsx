import { cvData } from '../data/cvData';
import { formatRange } from '../utils/dates';
import OrgLogo from './OrgLogo';
import Section from './Section';

const Education = () => {
  const { education = [] } = cvData;
  if (education.length === 0) return null;

  return (
    <Section id="education" title="Education">
      <ol className="jobs">
        {education.map((item) => (
          <li key={item.id} className="job">
            <div className="job-head">
              <OrgLogo name={item.institution} logo={item.logo} />
              <div>
                <h3 className="job-title">
                  {item.degree}
                  {item.field && ` ${item.field}`}
                </h3>
                <p className="job-org">
                  {item.institution}
                  {item.location && <span> · {item.location}</span>}
                </p>
                <p className="dates">{formatRange(item.startDate, item.endDate)}</p>
              </div>
            </div>
            {item.description && <p className="job-summary">{item.description}</p>}
          </li>
        ))}
      </ol>
    </Section>
  );
};

export default Education;
