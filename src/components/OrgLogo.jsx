import { useState } from 'react';
import { getCompanyInitials, getCompanyLogo } from '../utils/logoUtils';

/** A company or university logo, or its initials if the image won't load. */
const OrgLogo = ({ name, logo, small = false }) => {
  const [failed, setFailed] = useState(false);
  const url = getCompanyLogo(name, logo);
  const className = small ? 'org-logo small' : 'org-logo';

  if (!url || failed) {
    return (
      <span className={`${className} initials`} aria-hidden="true">
        {getCompanyInitials(name)}
      </span>
    );
  }
  return (
    <span className={className}>
      <img src={url} alt="" loading="lazy" onError={() => setFailed(true)} />
    </span>
  );
};

export default OrgLogo;
