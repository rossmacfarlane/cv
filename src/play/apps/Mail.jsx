import { useState } from 'react';
import { cvData } from '../../data/cvData';
import { feedback } from '../feedback';

const Mail = () => {
  const { about } = cvData;
  const [subject, setSubject] = useState('Hello from your CV');
  const [body, setBody] = useState('');

  const send = (e) => {
    e.preventDefault();
    feedback('send');
    const params = new URLSearchParams({ subject, body });
    // URLSearchParams uses "+" for spaces, which some mail apps show literally.
    window.location.href = `mailto:${about.email}?${params.toString().replace(/\+/g, '%20')}`;
  };

  return (
    <form className="mail" onSubmit={send}>
      <label className="mail-row">
        <span className="muted">To:</span>
        <input type="text" value={about.email} readOnly />
      </label>
      <label className="mail-row">
        <span className="muted">Subject:</span>
        <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} />
      </label>
      <textarea
        className="mail-body"
        placeholder="Write your message…"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        aria-label="Message"
        rows={8}
      />
      <button type="submit" className="mail-send">Send ✉️</button>
      <p className="muted mail-note">Opens your email app with this message ready to go.</p>

      <div className="mail-links">
        <a href={about.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
        <a href={about.github} target="_blank" rel="noreferrer">GitHub ↗</a>
      </div>
    </form>
  );
};

export default Mail;
