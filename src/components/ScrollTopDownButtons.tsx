import React, { useCallback, useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export const ScrollTopDownButtons: React.FC = () => {
  const [canScroll, setCanScroll] = useState(false);
  const [atTop, setAtTop] = useState(true);

  const updateScrollState = useCallback(() => {
    const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    const innerHeight = window.innerHeight || document.documentElement.clientHeight || 0;
    const scrollHeight = Math.max(
      document.body.scrollHeight,
      document.documentElement.scrollHeight
    );

    setCanScroll(scrollHeight > innerHeight + 80);
    setAtTop(scrollY <= 40);
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateScrollState);
      observer.observe(document.body);
    }

    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
      observer?.disconnect();
    };
  }, [updateScrollState]);

  if (!canScroll || atTop) {
    return null;
  }

  const scrollToTop = () => {
    const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';
    window.scrollTo({ top: 0, behavior });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Scroll to top"
      title="Scroll to top"
      className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 w-10 h-10 rounded-full bg-[#F6C445] hover:bg-[#e5b334] text-[#004F50] border border-[#004F50]/15 shadow-[0_8px_20px_rgba(0,79,80,0.24)] flex items-center justify-center transition-all focus:outline-none focus:ring-2 focus:ring-[#005B5B] no-print"
    >
      <ArrowUp className="w-4 h-4" />
    </button>
  );
};
