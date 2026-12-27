import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import Navbar from '../components/header.jsx';
import Footer from '../components/footer.jsx';
import BlueprintShowcaseCard from '../components/recruitment/BlueprintShowcaseCard.jsx';
import RecruitmentForm from '../components/recruitment/RecruitmentForm.jsx';
import '../components/recruitment/RecruitmentPage.css';

const RecruitmentPage = ({ includeNavbar = true }) => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    if (!includeNavbar) return undefined;
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [includeNavbar]);

  return (
    <>
      <Helmet>
        <title>Join AeroNITK | Recruitment</title>
        <meta
          name="description"
          content="Join Aero NITK! We are looking for passionate students to join our team."
        />
        <link rel="canonical" href="https://aeronitk.in/recruitment" />
      </Helmet>

      <div className="rec-page">
        <div className="rec-bg-layer" aria-hidden="true">
          <img
            className="rec-bg-image"
            src="/bg-hanger.webp"
            alt=""
            decoding="async"
            fetchPriority="high"
          />
          <div className="rec-bg-overlay" />
        </div>

        {includeNavbar && <Navbar isScrolled={isScrolled} />}

        <div className="rec-navbar-spacer" aria-hidden="true" />

        <main className="rec-main">
          <header className="rec-mobile-header">
            <h1 className="rec-mobile-title">JOIN AERONITK</h1>
            <p className="rec-mobile-subtitle">
              WING RECRUITMENT 2026-27 &bull; WINGS OF TEAMWORK
            </p>
          </header>

          <div className="rec-grid">
            <BlueprintShowcaseCard />
            <RecruitmentForm />
          </div>
        </main>

        <div className="rec-footer-wrap">
          <Footer />
        </div>
      </div>
    </>
  );
};

export default RecruitmentPage;
