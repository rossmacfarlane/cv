import { useEffect, useRef, useState } from 'react';
import { unlock } from '../../utils/achievements';
import { track } from '../../utils/analytics';
import { CHAPTERS, ENDINGS, NODES, START } from './storyData';

const PLACE_KEY = 'play-story'; // where you are, for this visit
const ENDINGS_KEY = 'play-story-endings'; // endings found, kept between visits

const loadPlace = () => {
  try {
    const saved = sessionStorage.getItem(PLACE_KEY);
    return NODES[saved] ? saved : START;
  } catch {
    return START;
  }
};

const loadEndings = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(ENDINGS_KEY));
    return Array.isArray(saved) ? saved.filter((id) => ENDINGS.some((e) => e.id === id)) : [];
  } catch {
    return [];
  }
};

const save = (key, value) => {
  try {
    (key === PLACE_KEY ? sessionStorage : localStorage).setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
  } catch {
    // Not remembered; the story still works.
  }
};

const Story = ({ openApp }) => {
  const [nodeId, setNodeId] = useState(loadPlace);
  const [found, setFound] = useState(loadEndings);
  const textRef = useRef(null);
  const moved = useRef(false);
  const node = NODES[nodeId];
  const { ending } = node;

  const goTo = (id) => {
    moved.current = true;
    setNodeId(id);
    save(PLACE_KEY, id);
    const next = NODES[id].ending;
    if (next) {
      track(`story-${next.id}`, `Story ending: ${next.title}`);
      if (next.id === 'real') unlock('story');
      if (!found.includes(next.id)) {
        const nowFound = [...found, next.id];
        setFound(nowFound);
        save(ENDINGS_KEY, nowFound);
        if (nowFound.length === ENDINGS.length) unlock('multiverse');
      }
    }
  };

  // Each new page starts at the top, and screen readers start reading it.
  useEffect(() => {
    if (!moved.current) return;
    textRef.current?.closest('.app-body')?.scrollTo({ top: 0 });
    textRef.current?.focus({ preventScroll: true });
  }, [nodeId]);

  const chapterIndex = CHAPTERS.indexOf(nodeId);
  const rewindTo = node.rewind && NODES[node.rewind];

  return (
    <div className="story">
      {ending ? (
        <div className={`story-ending ${ending.id === 'real' ? 'real' : ''}`}>
          <span className="story-ending-icon" aria-hidden="true">
            {ending.icon}
          </span>
          <p className="story-the-end">{ending.id === 'real' ? 'The end… so far' : 'The end?'}</p>
          <h2 className="story-title">{ending.title}</h2>
        </div>
      ) : (
        <>
          <ol className="story-progress" aria-label={`Chapter ${chapterIndex + 1} of ${CHAPTERS.length}`}>
            {CHAPTERS.map((id, i) => (
              <li key={id} className={i < chapterIndex ? 'done' : i === chapterIndex ? 'current' : undefined} />
            ))}
          </ol>
          <p className="story-chapter">{node.chapter}</p>
        </>
      )}

      <div className="story-text" key={nodeId} ref={textRef} tabIndex={-1}>
        {node.text.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <div className="story-choices">
        {node.choices?.map((choice) => (
          <button type="button" key={choice.to} className="story-choice" onClick={() => goTo(choice.to)}>
            {choice.label}
          </button>
        ))}

        {ending?.id === 'real' && (
          <>
            <button type="button" className="story-choice primary" onClick={() => openApp('mail')}>
              ✉️ Write the next chapter with me
            </button>
            <button type="button" className="story-choice" onClick={() => openApp('career')}>
              💼 See the full career
            </button>
          </>
        )}
        {rewindTo && (
          <button type="button" className="story-choice primary" onClick={() => goTo(node.rewind)}>
            ↺ Rewind to {rewindTo.chapter.split(' · ')[0]}
          </button>
        )}
        {nodeId !== START && (
          <button type="button" className="story-restart" onClick={() => goTo(START)}>
            Start again from 2009
          </button>
        )}
      </div>

      <div className="story-endings">
        <p className="muted">
          Endings found: {found.length}/{ENDINGS.length}
        </p>
        <ul aria-label="Endings">
          {ENDINGS.map((e) => (
            <li key={e.id} title={found.includes(e.id) ? e.title : 'Not found yet'}>
              <span aria-hidden="true">{found.includes(e.id) ? e.icon : '·'}</span>
              <span className="visually-hidden">{found.includes(e.id) ? e.title : 'Not found yet'}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Story;
