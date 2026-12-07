import { cvData } from '../data/cvData';
import { formatDuration, formatRange, yearOf } from '../utils/dates';
import OrgLogo from './OrgLogo';
import Section from './Section';

// Short jobs from before this year are grouped under "Earlier".
const EARLIER_BEFORE = 2010;

const Tech = ({ list }) =>
  list?.length > 0 && (
    <p className="tech">
      {list.map((tech) => (
        <span key={tech}>{tech}</span>
      ))}
    </p>
  );

const Dates = ({ start, end }) => (
  <p className="dates">
    {formatRange(start, end)} <span className="duration">· {formatDuration(start, end)}</span>
  </p>
);

const Bullets = ({ items }) =>
  items?.length > 0 && (
    <ul className="bullets">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );

/** A company where Ross had several roles, shown as a progression. */
const MultiRoleJob = ({ job }) => (
  <>
    <div className="job-head">
      <OrgLogo name={job.company} logo={job.logo} />
      <div>
        <h3 className="job-title">{job.company}</h3>
        <p className="job-org">{job.location}</p>
        <Dates start={job.startDate} end={job.endDate} />
      </div>
    </div>
    {job.description && <p className="job-summary">{job.description}</p>}
    <ol className="roles">
      {job.roles.map((role) => (
        <li key={role.position} className="role">
          <h4 className="role-title">{role.position}</h4>
          <Dates start={role.startDate} end={role.endDate} />
          {role.description && <p className="role-summary">{role.description}</p>}
          <Bullets items={role.achievements} />
        </li>
      ))}
    </ol>
    <Tech list={job.technologies} />
  </>
);

const SingleRoleJob = ({ job }) => (
  <>
    <div className="job-head">
      <OrgLogo name={job.company} logo={job.logo} />
      <div>
        <h3 className="job-title">{job.position}</h3>
        <p className="job-org">
          {job.company}
          {job.location && <span> · {job.location}</span>}
        </p>
        <Dates start={job.startDate} end={job.endDate} />
      </div>
    </div>
    {job.achievements?.length ? <Bullets items={job.achievements} /> : <p className="job-summary">{job.description}</p>}
    <Tech list={job.technologies} />
  </>
);

const Experience = () => {
  const jobs = [...cvData.experience].sort((a, b) => b.startDate.localeCompare(a.startDate));
  const main = jobs.filter((job) => yearOf(job.endDate) > EARLIER_BEFORE);
  const earlier = jobs.filter((job) => yearOf(job.endDate) <= EARLIER_BEFORE);

  return (
    <Section id="experience" title="Experience">
      <ol className="jobs">
        {main.map((job) => (
          <li key={job.id} className="job">
            {job.roles?.length > 0 ? <MultiRoleJob job={job} /> : <SingleRoleJob job={job} />}
          </li>
        ))}
      </ol>

      {earlier.length > 0 && (
        <div className="earlier">
          <h3 className="earlier-title">Earlier</h3>
          <ul>
            {earlier.map((job) => (
              <li key={job.id}>
                <OrgLogo name={job.company} logo={job.logo} small />
                <div>
                  <p className="earlier-role">
                    {job.position} <span>· {job.company}</span>
                  </p>
                  <p className="earlier-meta">
                    {formatRange(job.startDate, job.endDate)} · {job.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
};

export default Experience;
