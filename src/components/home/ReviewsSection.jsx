import { useState } from 'react';
import { FileText, MessageSquareQuote, X, ZoomIn } from 'lucide-react';
import { STUDENT_REVIEWS } from '../../data/homeData';
import './ReviewsSection.css';

const ANGLE_PRESETS = [
  { tiltA: -4.2, tiltB: 2.4, y: -5, duration: '5.2s', delay: '0s' },
  { tiltA: 3.1, tiltB: -2.8, y: 6, duration: '6.1s', delay: '-1.4s' },
  { tiltA: -2.5, tiltB: 3.6, y: -4, duration: '5.6s', delay: '-2.6s' },
  { tiltA: 4.0, tiltB: -1.9, y: 5, duration: '6.4s', delay: '-0.8s' },
  { tiltA: -3.4, tiltB: 2.9, y: -6, duration: '5.8s', delay: '-3.1s' },
  { tiltA: 2.6, tiltB: -3.7, y: 4, duration: '6.0s', delay: '-1.9s' },
];

export default function ReviewsSection() {
  const [failedImages, setFailedImages] = useState({});
  const [activeChit, setActiveChit] = useState(null);

  const rowOneItems = [...STUDENT_REVIEWS, ...STUDENT_REVIEWS];

  const renderChit = (chit, idx) => {
    const isMissing = failedImages[chit.id];
    const preset = ANGLE_PRESETS[idx % ANGLE_PRESETS.length];

    return (
      <div
        key={`${chit.id}-${idx}`}
        className="chit-card"
        style={{
          '--chit-tilt-a': `${preset.tiltA}deg`,
          '--chit-tilt-b': `${preset.tiltB}deg`,
          '--chit-y': `${preset.y}px`,
          '--float-duration': preset.duration,
          '--float-delay': preset.delay,
        }}
        onClick={() => !isMissing && setActiveChit(chit)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !isMissing) {
            e.preventDefault();
            setActiveChit(chit);
          }
        }}
      >
        <span className="chit-card__tape" aria-hidden="true" />
        <div className="chit-card__frame">
          {!isMissing ? (
            <img
              src={chit.image}
              alt={chit.label}
              className="chit-card__img"
              onError={() =>
                setFailedImages((prev) => ({ ...prev, [chit.id]: true }))
              }
            />
          ) : (
            <div className="chit-card__fallback">
              <FileText size={24} />
              <span>Handwritten Chit</span>
              <code>public{chit.image}</code>
            </div>
          )}
        </div>

        <div className="chit-card__footer">
          <span>{chit.label}</span>
          {!isMissing && (
            <span className="chit-card__zoom">
              <ZoomIn size={13} />
              <span>View</span>
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <section id="reviews" className="section section-subtle reviews-section">
      <img
        src="/nilushka.png"
        alt=""
        aria-hidden="true"
        className="reviews__bg-nilushka"
      />

      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <MessageSquareQuote size={14} />
            <span>Student Reviews</span>
          </div>
          <h2 className="section-title">isiqka úiska w;ska ,shk ,o ienE igyka</h2>
          <p className="section-subtitle">
            wmf.a <span className="hero__title-accent">O/L ICT</span> mka;sj, isiqka úiska ,shk ,o igyka iy ,nd ÿka m%;spdr fuys oelafõ' ´kEu igykla u; la,sla lsÍfuka th jvd;a meyeÈ,sj oel.; yel'
          </p>
        </div>
      </div>

      <div className="chits-flow" aria-label="Handwritten student reviews">
        <div className="chits-flow__track chits-flow__track--left">
          {rowOneItems.map((chit, idx) => renderChit(chit, idx))}
        </div>
      </div>

      {activeChit && (
        <div
          className="chit-lightbox"
          onClick={() => setActiveChit(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeChit.label}
        >
          <div className="chit-lightbox__box" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="chit-lightbox__close"
              onClick={() => setActiveChit(null)}
              aria-label="Close chit preview"
            >
              <X size={20} />
            </button>
            <img
              src={activeChit.image}
              alt={activeChit.label}
              className="chit-lightbox__img"
            />
          </div>
        </div>
      )}
    </section>
  );
}
