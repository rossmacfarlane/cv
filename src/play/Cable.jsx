import { useEffect, useState } from 'react';

// A cable drooping from the side of the laptop into the bottom of the phone.
// Positions are measured, because both sizes depend on the window size.
const Cable = ({ deskRef }) => {
  const [path, setPath] = useState(null);

  useEffect(() => {
    const desk = deskRef.current;
    if (!desk) return undefined;

    const measure = () => {
      const base = desk.querySelector('.laptop-base');
      const phone = desk.querySelector('.phone');
      if (!base || !phone || getComputedStyle(phone).display === 'none') {
        setPath(null);
        return;
      }
      const d = desk.getBoundingClientRect();
      const b = base.getBoundingClientRect();
      const p = phone.getBoundingClientRect();
      const start = { x: b.right - d.left - 4, y: b.top - d.top + b.height / 2 };
      const end = { x: p.left - d.left + p.width / 2, y: p.bottom - d.top };
      const droop = 70;
      setPath(
        `M ${start.x} ${start.y} C ${start.x + 70} ${start.y + droop}, ${end.x} ${end.y + droop}, ${end.x} ${end.y}`,
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(desk);
    // The laptop slides in, so measure again once it has settled.
    const settle = setTimeout(measure, 450);
    return () => {
      observer.disconnect();
      clearTimeout(settle);
    };
  }, [deskRef]);

  if (!path) return null;
  return (
    <svg className="cable" aria-hidden="true">
      <path d={path} />
    </svg>
  );
};

export default Cable;
