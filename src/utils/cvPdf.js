import { cvData } from '../data/cvData';

// The downloadable CV. It's made from the classic page's print layout when the
// site is built (see scripts/pdf/make-cv-pdf.mjs), so it always matches the site.
export const PDF_FILE = `${cvData.about.name.replace(/\s+/g, '-')}-CV.pdf`;
export const PDF_URL = `${import.meta.env.BASE_URL}${PDF_FILE}`;

/** "https://www.linkedin.com/in/someone/" → "linkedin.com/in/someone" */
export const prettyUrl = (url) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
