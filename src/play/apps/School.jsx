import { cvData } from '../../data/cvData';
import { getCompanyInitials, getCompanyLogo } from '../../utils/logoUtils';
import { formatRange } from '../utils';

const School = () => (
  <div className="school">
    {cvData.education.map((edu) => {
      const logo = getCompanyLogo(edu.institution, edu.logo);
      return (
        <article key={edu.id} className="card">
          {logo ? (
            <img className="job-logo" src={logo} alt="" />
          ) : (
            <span className="job-logo job-logo-initials">{getCompanyInitials(edu.institution)}</span>
          )}
          <h2>{edu.degree} {edu.field}</h2>
          <p>{edu.institution}</p>
          <p className="muted">
            {edu.location} · {formatRange(edu.startDate, edu.endDate)}
          </p>
          {edu.description && <p>{edu.description}</p>}
        </article>
      );
    })}
  </div>
);

export default School;
