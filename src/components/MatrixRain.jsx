import { useEffect, useRef } from 'react';

// Half-width katakana and digits, like the film, plus a few code symbols.
const CHARS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789<>/{}=+*:"';
const randomChar = () => CHARS[Math.floor(Math.random() * CHARS.length)];

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * "Digital rain" on a canvas that fills its parent.
 * Each column drops a bright character, leaving a green trail that fades.
 */
const MatrixRain = ({ className = '', fontSize = 16, color = '#00ff41', head = '#d8ffe0' }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion()) return undefined;
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let drops = [];
    let lastChars = [];
    let frame = 0;
    let lastTime = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, width, height);
      const columns = Math.ceil(width / fontSize);
      // Start each column at a random height above the top, so they don't fall in a line.
      drops = Array.from({ length: columns }, (_, i) => drops[i] ?? -Math.random() * (height / fontSize));
      lastChars = Array.from({ length: columns }, (_, i) => lastChars[i] ?? randomChar());
    };

    const draw = (time) => {
      frame = requestAnimationFrame(draw);
      if (time - lastTime < 50) return; // about 20 frames a second, like the film
      lastTime = time;

      // A see-through black layer each frame makes older characters fade out.
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.fillRect(0, 0, width, height);
      ctx.font = `${fontSize}px ui-monospace, Menlo, Consolas, monospace`;

      drops.forEach((row, i) => {
        const x = i * fontSize;
        // Turn the previous bright head green, then draw a new bright head below it.
        ctx.fillStyle = color;
        ctx.fillText(lastChars[i], x, (row - 1) * fontSize);
        const char = randomChar();
        ctx.fillStyle = head;
        ctx.fillText(char, x, row * fontSize);
        lastChars[i] = char;

        drops[i] = row * fontSize > height && Math.random() > 0.975 ? 0 : row + 1;
      });
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [fontSize, color, head]);

  return <canvas ref={canvasRef} className={`matrix-rain ${className}`} aria-hidden="true" />;
};

export default MatrixRain;
