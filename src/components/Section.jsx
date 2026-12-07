/** A CV section with its small label heading. */
const Section = ({ id, title, children, className = '' }) => (
  <section id={id} className={`section ${className}`.trim()} aria-labelledby={`${id}-title`}>
    <h2 id={`${id}-title`} className="section-title">
      {title}
    </h2>
    {children}
  </section>
);

export default Section;
