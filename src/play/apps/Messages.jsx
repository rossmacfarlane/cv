import { useEffect, useRef, useState } from 'react';
import { cvData } from '../../data/cvData';
import { getAssetUrl } from '../../utils/logoUtils';
import { prefersReducedMotion } from '../utils';
import { unlock } from '../../utils/achievements';
import { feedback } from '../feedback';

const { about, experience, skills } = cvData;
const currentJob = experience.find((job) => job.endDate === 'Present') ?? experience[0];
const firstName = about.name.split(' ')[0];

// Split the summary into sentences so it arrives as several short messages.
const summarySentences = about.summary.match(/[^.!?]+[.!?]+/g)?.map((s) => s.trim()) ?? [about.summary];

const INTRO = [
  { text: `Hi! I'm ${firstName} 👋` },
  { text: `${about.title} at ${currentJob.company}, based in Scotland 🏴󠁧󠁢󠁳󠁣󠁴󠁿` },
  ...summarySentences.slice(1).map((text) => ({ text })),
  { text: 'Ask me anything below 👇' },
];

// Quick-reply questions and Ross's answers.
const QUESTIONS = [
  {
    id: 'day',
    ask: 'What do you do day to day?',
    reply: [
      { text: currentJob.roles?.[0]?.description ?? currentJob.description },
      ...(currentJob.roles?.[0]?.achievements ?? currentJob.achievements ?? [])
        .slice(0, 2)
        .map((text) => ({ text })),
    ],
  },
  {
    id: 'where',
    ask: 'Where have you worked?',
    reply: [
      {
        text: `${experience.length} places so far, from ${experience.at(-1).company} to ${currentJob.company}.`,
        action: { label: 'Open Career', app: 'career' },
      },
    ],
  },
  {
    id: 'best',
    ask: 'What are you best at?',
    reply: [
      { text: `Mostly ${skills.frameworks.slice(0, 2).join(' and ')}, written in ${skills.languages.slice(0, 2).join(' and ')}.` },
      { text: 'Tap any skill to see where I used it.', action: { label: 'Open Skills', app: 'skills' } },
    ],
  },
  {
    id: 'contact',
    ask: 'How can I get in touch?',
    reply: [{ text: 'Drop me an email, I reply quickly 📬', action: { label: 'Open Mail', app: 'mail' } }],
  },
];

const typingTime = (text) => 450 + Math.min(text.length * 14, 1200);
const fromRoss = (msg) => ({ ...msg, from: 'ross' });

// Keep the conversation for a while, so reopening Messages carries on
// where you left off instead of starting again.
const SAVE_KEY = 'play-messages';
const KEEP_FOR_MS = 10 * 60 * 1000;

const loadChat = () => {
  try {
    const saved = JSON.parse(sessionStorage.getItem(SAVE_KEY));
    if (saved && Date.now() - saved.savedAt < KEEP_FOR_MS) return saved;
  } catch {
    // Storage can be blocked (e.g. private browsing); just start fresh.
  }
  return null;
};

const saveChat = (transcript, asked) => {
  try {
    sessionStorage.setItem(SAVE_KEY, JSON.stringify({ transcript, asked, savedAt: Date.now() }));
  } catch {
    // Not saving is fine; the chat just starts fresh next time.
  }
};

// Show a typing indicator, then each message, one after another.
const queueMessages = (list, timers, setTyping, setMessages) => {
  let delay = 300;
  list.forEach((msg) => {
    timers.push(setTimeout(() => setTyping(true), delay));
    delay += typingTime(msg.text);
    timers.push(
      setTimeout(() => {
        setTyping(false);
        setMessages((m) => [...m, fromRoss(msg)]);
        feedback('message');
      }, delay),
    );
    delay += 200;
  });
};

const Messages = ({ openApp }) => {
  const reduced = prefersReducedMotion();
  const [saved] = useState(loadChat);
  // Everything that has been said, including replies still being "typed".
  // Saved as a whole, so leaving mid-reply still shows the reply next time.
  const [startingTranscript] = useState(() => saved?.transcript ?? INTRO.map(fromRoss));
  const transcript = useRef(startingTranscript);
  const [messages, setMessages] = useState(saved || reduced ? startingTranscript : []);
  const [typing, setTyping] = useState(false);
  const [asked, setAsked] = useState(saved?.asked ?? []);
  const timers = useRef([]);
  const endRef = useRef(null);

  // Ross "types" each message in turn.
  const say = (list) => {
    if (reduced) setMessages((m) => [...m, ...list.map(fromRoss)]);
    else queueMessages(list, timers.current, setTyping, setMessages);
  };

  useEffect(() => {
    const pending = timers.current;
    saveChat(transcript.current, saved?.asked ?? []);
    if (!saved && !reduced) queueMessages(INTRO, pending, setTyping, setMessages);
    return () => {
      pending.forEach(clearTimeout);
      pending.length = 0;
    };
  }, [reduced, saved]);

  useEffect(() => {
    // Scroll only the app, not the whole page.
    const scroller = endRef.current?.closest('.app-body');
    scroller?.scrollTo({ top: scroller.scrollHeight, behavior: reduced ? 'auto' : 'smooth' });
  }, [messages, typing, reduced]);

  const introDone = messages.length >= INTRO.length;
  const busy = typing || !introDone;
  const ask = (question) => {
    const mine = { from: 'me', text: question.ask };
    const nowAsked = [...asked, question.id];
    transcript.current = [...transcript.current, mine, ...question.reply.map(fromRoss)];
    saveChat(transcript.current, nowAsked);
    setAsked(nowAsked);
    if (nowAsked.length === QUESTIONS.length) unlock('chatty');
    setMessages((m) => [...m, mine]);
    feedback('send');
    say(question.reply);
  };

  const photo = getAssetUrl(about.profilePicture);

  return (
    <div className="chat">
      <div className="chat-contact">
        {photo && <img src={photo} alt="" />}
        <span>{about.name}</span>
      </div>

      <ol className="chat-log" aria-live="polite">
        {messages.map((msg, i) => (
          <li key={i} className={`bubble ${msg.from}`}>
            {msg.text}
            {msg.action && (
              <button type="button" className="bubble-action" onClick={() => openApp(msg.action.app)}>
                {msg.action.label} →
              </button>
            )}
          </li>
        ))}
        {typing && (
          <li className="bubble ross typing" aria-label={`${firstName} is typing`}>
            <span />
            <span />
            <span />
          </li>
        )}
        <li ref={endRef} className="chat-end" aria-hidden="true" />
      </ol>

      <div className="quick-replies">
        {QUESTIONS.filter((q) => !asked.includes(q.id)).map((q) => (
          <button type="button" key={q.id} onClick={() => ask(q)} disabled={busy}>
            {q.ask}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Messages;
