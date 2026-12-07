import { useState } from 'react';
import { cvData } from '../../data/cvData';
import { getCompanyInitials, getCompanyLogo } from '../../utils/logoUtils';
import { formatDuration, formatRange } from '../utils';

const Logo = ({ name, logo }) => {
  const url = getCompanyLogo(name, logo);
  return url ? (
    <img className="job-logo" src={url} alt="" />
  ) : (
    <span className="job-logo job-logo-initials">{getCompanyInitials(name)}</span>
  );
};

const Career = () => {
  const [openId, setOpenId] = useState(cvData.experience[0]?.id);

  return (
    <ol className="career-list">
      {cvData.experience.map((job) => {
        const open = openId === job.id;
        return (
          <li key={job.id} className={`job ${open ? 'open' : ''}`}>
            <button
              type="button"
              className="job-summary"
              onClick={() => setOpenId(open ? null : job.id)}
              aria-expanded={open}
            >
              <Logo name={job.company} logo={job.logo} />
              <span className="job-heading">
                <strong>{job.position}</strong>
                <span>{job.company}</span>
                <span className="muted">
                  {formatRange(job.startDate, job.endDate)} · {formatDuration(job.startDate, job.endDate)}
                </span>
              </span>
              <span className="chevron" aria-hidden="true">›</span>
            </button>

            {open && (
              <div className="job-details">
                <p>{job.description}</p>
                {job.roles ? (
                  job.roles.map((role) => (
                    <div key={role.position} className="job-role">
                      <p className="job-role-title">
                        {role.position}
                        <span className="muted"> · {formatRange(role.startDate, role.endDate)}</span>
                      </p>
                      <ul>
                        {role.achievements.map((a) => (
                          <li key={a}>{a}</li>
                        ))}
                      </ul>
                    </div>
                  ))
                ) : (
                  <ul>
                    {job.achievements?.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                )}
                <div className="chips">
                  {job.technologies?.map((t) => (
                    <span key={t} className="chip">{t}</span>
                  ))}
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
};

export default Career;
