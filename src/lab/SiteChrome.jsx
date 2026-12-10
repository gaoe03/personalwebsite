import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

export const portfolioNavLinks = [
  { label: 'Projects', href: '/#projects' },
  { label: 'Experience', href: '/#experience' },
  { label: 'Interests', href: '/#interests' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/#contact' },
];

// Follows the pointer by closing 35% of the gap each frame, so it keeps up
// without the drag of a spring.
const CURSOR_FOLLOW = 0.35;

export const CustomCursor = () => {
  const reducedMotion = useReducedMotion();
  const cursorRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [overAction, setOverAction] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointer.matches || reducedMotion) return undefined;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let frame = 0;
    let placed = false;

    const place = () => {
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }
    };
    const follow = () => {
      currentX += (targetX - currentX) * CURSOR_FOLLOW;
      currentY += (targetY - currentY) * CURSOR_FOLLOW;
      place();
      frame = Math.abs(targetX - currentX) > 0.1 || Math.abs(targetY - currentY) > 0.1
        ? requestAnimationFrame(follow)
        : 0;
    };

    const handleMove = (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!placed) {
        // Start on the pointer instead of flying in from the corner.
        currentX = targetX;
        currentY = targetY;
        placed = true;
        place();
      }
      if (!frame) frame = requestAnimationFrame(follow);
      setVisible(true);
    };
    const handleTarget = (event) => {
      setOverAction(Boolean(event.target.closest('a, button, [data-cursor-action]')));
    };
    const handleLeave = () => setVisible(false);

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('pointerover', handleTarget, { passive: true });
    document.documentElement.addEventListener('mouseleave', handleLeave);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('pointerover', handleTarget);
      document.documentElement.removeEventListener('mouseleave', handleLeave);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={cursorRef}
      className={`lab-custom-cursor${overAction ? ' is-action' : ''}`}
      style={{ opacity: visible ? 1 : 0 }}
      aria-hidden="true"
    >
      <span />
    </div>
  );
};

export const SiteNav = ({ links = portfolioNavLinks, trailingLink }) => (
  <nav className={`lab-nav${trailingLink ? ' has-actions' : ''}`} aria-label="Primary">
    <a href="/" className="lab-brand">
      <img src="/favicon.png" alt="" />
      Ethan Gao
    </a>
    <div className="lab-nav-links">
      {links.map((link) => <a key={link.label} href={link.href}>{link.label}</a>)}
    </div>
    {trailingLink && (
      <div className="lab-nav-actions">
        <a href={trailingLink.href} className="lab-original">{trailingLink.label}</a>
      </div>
    )}
  </nav>
);
