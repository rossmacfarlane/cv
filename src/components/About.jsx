import { cvData } from '../data/cvData';
import { PDF_FILE, PDF_URL, onPdfClick } from '../utils/cvPdf';
import { yearOf, yearsBetween } from '../utils/dates';
import Icon from './Icon';
import Section from './Section';

const MOBILE = ['React Native', 'Android Development', 'iOS Development', 'Kotlin', 'Android'];
const CORE_SHOWN = 8;

const About = () => {
  const { about, experience, coreSkills } = cvData;
  const firstJob = experience.reduce((a, b) => (a.startDate < b.startDate ? a : b));
  const current = experience.find((job) => job.endDate === 'Present');
  const currentRole = current?.roles?.[0];
  const firstMobile = experience
    .filter((job) => job.technologies?.some((t) => MOBILE.includes(t)))
    .reduce((a, b) => (!a || b.startDate < a.startDate ? b : a), null);

  const stats = [
    { value: yearOf(firstJob.startDate), label: 'Writing code since' },
    current && { value: `${yearsBetween(current.startDate, 'Present')} yrs`, label: `At ${current.company}` },
    currentRole && { value: yearOf(currentRole.startDate), label: `${currentRole.position.replace(/ Software/, '')} since` },
  ].filter(Boolean);

  // The quick read for a busy recruiter: what, where, with what, and how to get in touch.
  const glance = [
    current && {
      label: 'Now',
      value: `${currentRole?.position ?? about.title} at ${current.company}`,
    },
    {
      label: 'Experience',
      value: `${yearsBetween(firstJob.startDate, 'Present')} years${
        firstMobile ? `, ${yearsBetween(firstMobile.startDate, 'Present')} of them on mobile` : ''
      }`,
    },
    about.focus && { label: 'Focus', value: about.focus },
    about.lookingFor && { label: 'Open to', value: about.lookingFor },
    { label: 'Based in', value: `${about.location} (UK time)` },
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

      <div className="glance" aria-labelledby="glance-title">
        <h3 id="glance-title" className="glance-title">
          At a glance
        </h3>
        <dl className="glance-list">
          {glance.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
          <div>
            <dt>Core stack</dt>
            <dd>
              <ul className="glance-stack">
                {coreSkills.slice(0, CORE_SHOWN).map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
        <div className="glance-actions">
          <a className="glance-button primary" href={PDF_URL} download={PDF_FILE} onClick={onPdfClick}>
            <Icon name="download" /> Download PDF
          </a>
          <a className="glance-button" href={`mailto:${about.email}`}>
            <Icon name="mail" /> Email me
          </a>
        </div>
      </div>
    </Section>
  );
};

export default About;
