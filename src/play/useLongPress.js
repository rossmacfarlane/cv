import { useEffect, useRef } from 'react';

const HOLD_MS = 550;
const MOVE_LIMIT = 10;

/**
 * Press and hold (or right-click, or the keyboard's menu key) to call
 * `onLongPress`. Spread the result onto the element. The click that ends a
 * long press is swallowed, so it doesn't also open whatever was held.
 */
export const useLongPress = (onLongPress) => {
  const timer = useRef(null);
  const fired = useRef(false);
  const start = useRef(null);
  const pressing = useRef(false);

  const cancel = () => {
    clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => cancel, []);

  const fire = () => {
    cancel();
    if (fired.current) return;
    fired.current = true;
    onLongPress();
  };

  return {
    onPointerDown: (e) => {
      if (e.button !== 0) return;
      pressing.current = true;
      fired.current = false;
      start.current = { x: e.clientX, y: e.clientY };
      cancel();
      timer.current = setTimeout(fire, HOLD_MS);
    },
    onPointerMove: (e) => {
      if (!timer.current || !start.current) return;
      if (Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > MOVE_LIMIT) cancel();
    },
    onPointerUp: () => {
      pressing.current = false;
      cancel();
    },
    onPointerLeave: cancel,
    onPointerCancel: () => {
      pressing.current = false;
      cancel();
    },
    // Right-click on a computer; also stops the phone's own long-press menu.
    onContextMenu: (e) => {
      e.preventDefault();
      // A finger still held down means this is the phone's own long press,
      // which may already have fired. Otherwise it's a right-click.
      if (!pressing.current) fired.current = false;
      fire();
    },
    onClickCapture: (e) => {
      if (!fired.current) return;
      e.preventDefault();
      e.stopPropagation();
      fired.current = false;
    },
  };
};
