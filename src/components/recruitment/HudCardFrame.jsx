import React, { useRef } from 'react';
import './RecruitmentPage.css';

const MAX_TILT_DEG = 1.8;

const HudCardFrame = ({
  as = 'div',
  className = '',
  ariaLabel,
  sideRails = false,
  children
}) => {
  const Container = as;
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      return;
    }

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;

    const rotateY = (px * MAX_TILT_DEG * 2).toFixed(2);
    const rotateX = (-py * MAX_TILT_DEG * 2).toFixed(2);

    el.style.setProperty('--rec-rx', `${rotateX}deg`);
    el.style.setProperty('--rec-ry', `${rotateY}deg`);
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--rec-rx', '0deg');
    el.style.setProperty('--rec-ry', '0deg');
  };

  return (
    <Container
      ref={cardRef}
      className={`rec-card ${className}`.trim()}
      aria-label={ariaLabel}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* 3D chamfered corner armor gussets */}
      <span className="rec-armor rec-armor-tl" aria-hidden="true" />
      <span className="rec-armor rec-armor-tr" aria-hidden="true" />
      <span className="rec-armor rec-armor-bl" aria-hidden="true" />
      <span className="rec-armor rec-armor-br" aria-hidden="true" />

      {/* Crisp 1px cyan corner brackets */}
      <span className="rec-corner rec-corner-tl" aria-hidden="true" />
      <span className="rec-corner rec-corner-tr" aria-hidden="true" />
      <span className="rec-corner rec-corner-bl" aria-hidden="true" />
      <span className="rec-corner rec-corner-br" aria-hidden="true" />

      {/* Recessed corner mechanical rivets */}
      <span className="rec-rivet rec-rivet-tl" aria-hidden="true" />
      <span className="rec-rivet rec-rivet-tr" aria-hidden="true" />
      <span className="rec-rivet rec-rivet-bl" aria-hidden="true" />
      <span className="rec-rivet rec-rivet-br" aria-hidden="true" />

      {/* Solid cyan bezel LED bars */}
      <span className="rec-bezel-bar rec-bezel-top" aria-hidden="true" />
      <span className="rec-bezel-bar rec-bezel-bottom" aria-hidden="true" />
      {sideRails && (
        <>
          <span className="rec-bezel-rail rec-bezel-left" aria-hidden="true" />
          <span className="rec-bezel-rail rec-bezel-right" aria-hidden="true" />
        </>
      )}

      {children}
    </Container>
  );
};

export default HudCardFrame;
