import React, { useState, useEffect } from 'react';
import HudCardFrame from './HudCardFrame.jsx';
import './RecruitmentPage.css';

const SUBSYSTEMS = [
  {
    name: 'Aerodynamics',
    image: '/aerodynamics-blueprint.png',
    alt: 'Aerodynamics airfoil airflow and wind-tunnel blueprint',
    brief:
      'Conceptual aircraft design, stability analysis, CFD simulations, and wind-tunnel optimization for peak aerodynamic efficiency.',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
      </svg>
    )
  },
  {
    name: 'Structures',
    image: '/struture-blueprint.png',
    alt: 'Structures skeletal wing ribs, spars, and airframe blueprint',
    brief:
      'Design, FEA validation, and precision fabrication of lightweight, high-rigidity airframes using composites, 3D printing, and CNC.',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polygon points="12 2.5 20.5 7.25 20.5 16.75 12 21.5 3.5 16.75 3.5 7.25" />
        <path d="M3.5 7.25L12 12l8.5-4.75" />
        <path d="M12 12v9.5" />
      </svg>
    )
  },
  {
    name: 'Avionics',
    image: '/avionics-blueprint.png',
    alt: 'Avionics cockpit systems and UAV telemetry jet wireframe blueprint',
    brief:
      'Flight controllers, telemetry, power distribution, and autonomous UAV navigation integrating embedded systems, vision, and ML.',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="7" y="7" width="10" height="10" rx="1" />
        <path d="M10 10h4v4h-4z" />
        <path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4" />
      </svg>
    )
  },
  {
    name: 'Marketing',
    image: '/marketing-blueprint.png',
    alt: 'Marketing outreach drone, brand identity, and expo booth blueprint',
    brief:
      'Industry sponsorships, partner relations, outreach campaigns, and strategic collaborations funding AeroNITK builds and competitions.',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1z" />
        <path d="M16 8.82a5 5 0 0 1 0 6.36" />
        <path d="M19 6a9 9 0 0 1 0 12" />
      </svg>
    )
  },
  {
    name: 'Media',
    image: '/media-blueprint.png',
    alt: 'Media cinema camera gimbal, optics, and aerial cinematography blueprint',
    brief:
      'Flight test cinematography, photography, graphic design, and storytelling capturing AeroNITK aircraft, workshops, and milestones.',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="6" width="18" height="14" rx="2" />
        <circle cx="12" cy="13" r="3.5" />
        <path d="M8.5 6L10 3.5h4L15.5 6" />
      </svg>
    )
  },
  {
    name: 'Web Team',
    image: '/web-blueprint.png',
    alt: 'Web Team responsive UI, Git workflow, and cloud architecture blueprint',
    brief:
      'Full-stack engineering and UI/UX for the official AeroNITK website, event registration portals, CMS pipelines, and team dashboards.',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points="8 7 3 12 8 17" />
        <polyline points="16 7 21 12 16 17" />
        <line x1="13.5" y1="5" x2="10.5" y2="19" />
      </svg>
    )
  }
];

const BlueprintShowcaseCard = () => {
  const [activeSubsystem, setActiveSubsystem] = useState(SUBSYSTEMS[0].name);
  const currentSubsystem =
    SUBSYSTEMS.find((sub) => sub.name === activeSubsystem) || SUBSYSTEMS[0];

  // Preload subsystem blueprints so switching tabs is instantaneous
  useEffect(() => {
    SUBSYSTEMS.forEach((sub) => {
      const preloader = new Image();
      preloader.src = sub.image;
    });
  }, []);

  return (
    <HudCardFrame
      as="aside"
      className="rec-blueprint-card"
      ariaLabel="AeroNITK Squadron Overview"
    >
      <div className="rec-blueprint-viewport">
        <svg className="rec-blueprint-grid-bg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="rec-cad-minor" width="18" height="18" patternUnits="userSpaceOnUse">
              <path d="M 18 0 L 0 0 0 18" stroke="#1e3a52" strokeWidth="0.6" strokeOpacity="0.45" fill="none" />
            </pattern>
            <pattern id="rec-cad-major" width="72" height="72" patternUnits="userSpaceOnUse">
              <rect width="72" height="72" fill="url(#rec-cad-minor)" />
              <path d="M 72 0 L 0 0 0 72" stroke="#38bdf8" strokeWidth="0.7" strokeOpacity="0.14" fill="none" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="#0c1927" />
          <rect width="100%" height="100%" fill="url(#rec-cad-major)" />
        </svg>

        <img
          key={currentSubsystem.name}
          src={currentSubsystem.image}
          alt={currentSubsystem.alt}
          className="rec-blueprint-image"
        />

        <span className="rec-scan-line" aria-hidden="true" />
        <span className="rec-blueprint-hud-tl" aria-hidden="true" />
        <span className="rec-blueprint-hud-tr" aria-hidden="true" />
        <span className="rec-blueprint-hud-bl" aria-hidden="true" />
        <span className="rec-blueprint-hud-br" aria-hidden="true" />
      </div>

      <div className="rec-showcase-info">
        <h2 className="rec-showcase-title">AERO NITK / JOIN THE SQUADRON</h2>
        <p className="rec-showcase-subtitle">
          Wings of Teamwork &bull; NITK Surathkal&apos;s Premier Aerospace Club
        </p>
      </div>

      <div className="rec-divider" aria-hidden="true">
        <span className="rec-divider-accent" />
      </div>

      <div className="rec-overview-block">
        <div className="rec-overview-header">
          <span className="rec-overview-label">SUBSYSTEMS &bull; BRIEF OVERVIEW</span>
          <span className="rec-overview-hint">Select a subsystem</span>
        </div>

        <div className="rec-subsystems-grid" role="tablist" aria-label="AeroNITK Subsystems">
          {SUBSYSTEMS.map((subsystem) => {
            const isActive = subsystem.name === currentSubsystem.name;
            return (
              <button
                key={subsystem.name}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`rec-subsystem-tab ${isActive ? 'rec-subsystem-tab-active' : ''}`}
                onClick={() => setActiveSubsystem(subsystem.name)}
              >
                <span className="rec-subsystem-icon">{subsystem.icon}</span>
                <span className="rec-subsystem-name">{subsystem.name}</span>
              </button>
            );
          })}
        </div>

        <div
          key={currentSubsystem.name}
          className="rec-subsystem-brief"
          role="tabpanel"
          aria-label={`${currentSubsystem.name} overview`}
        >
          <p className="rec-subsystem-brief-text">{currentSubsystem.brief}</p>
        </div>
      </div>
    </HudCardFrame>
  );
};

export default BlueprintShowcaseCard;
