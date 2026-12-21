import React from 'react';
import './VideoHero.css';

export const VideoHero: React.FC = () => {
  return (
    <section id="top" className="vec-hero" aria-label="Campus Video Showcase">
      <video
        className="vec-hero-video"
        src="https://ibfoippsnxwhrtmlopvi.supabase.co/storage/v1/object/public/Title_Video/Landing_page_draft(1).mp4"
        autoPlay
        loop
        muted
        playsInline
      />

      <div className="vec-hero-overlay" aria-hidden="true" />

      {/* Bottom-left Floating Contact Pills */}
      <div className="vec-contact-pills">
        <a href="tel:04426590758" className="vec-pill">
          <svg
            className="vec-pill-icon"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z" />
          </svg>
          <span>044 26590758</span>
        </a>

        <a href="mailto:velammal@velammal.edu.in" className="vec-pill">
          <svg
            className="vec-pill-icon"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z" />
          </svg>
          <span>velammal@velammal.edu.in</span>
        </a>
      </div>
    </section>
  );
};
