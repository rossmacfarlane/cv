import { cvData } from '../data/cvData';
import { yearOf, yearsBetween } from '../utils/dates';
import Section from './Section';

const About = () => {
  const { about, experience } = cvData;
  const firstJob = experience.reduce((a, b) => (a.startDate < b.startDate ? a : b));
  const current = experience.find((job) => job.endDate === 'Present');
  const currentRole = current?.roles?.[0];

  const stats = [
    { value: yearOf(firstJob.startDate), label: 'Writing code since' },
    current && { value: `${yearsBetween(current.startDate, 'Present')} yrs`, label: `At ${current.company}` },
    currentRole && { value: yearOf(currentRole.startDate), label: `${currentRole.position.replace(/ Software/, '')} since` },
  ].filter(Boolean);

  return (
    <Section id="about" title="About">
      <p className="lead">{about.summary}</p>
      <dl className="stats">
        {stats.map(({ value, label }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
};

export default About;
