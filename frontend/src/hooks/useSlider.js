import { useEffect, useState } from "react";

// منطق مشترک اسلایدرها: اسلاید فعلی، جابه‌جایی و چرخش خودکار
// (با نگه‌داشتن ماوس یا فوکوس متوقف می‌شود و «کاهش حرکت» سیستم را رعایت می‌کند)
function useSlider(count, interval = 6000) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // اگر تعداد اسلایدها کم شود، اسلاید فعلی خارج از محدوده نماند
  useEffect(() => {
    setIndex((i) => Math.min(i, Math.max(count - 1, 0)));
  }, [count]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (paused || reduce || count < 2) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), interval);
    return () => clearInterval(timer);
  }, [paused, count, interval]);

  const go = (n) => setIndex((n + count) % count);

  const pauseHandlers = {
    onMouseEnter: () => setPaused(true),
    onMouseLeave: () => setPaused(false),
    onFocus: () => setPaused(true),
    onBlur: () => setPaused(false),
  };

  return { index, go, pauseHandlers };
}

export default useSlider;
