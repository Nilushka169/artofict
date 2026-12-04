import { useState } from 'react';
import { ArrowRight, Award, Binary, GraduationCap, Sparkles } from 'lucide-react';
import { HERO_STATS } from '../../data/homeData';
import './HeroSection.css';

export default function HeroSection() {
  const [photoError, setPhotoError] = useState(false);

  return (
    <section className="hero">
      <div className="hero__grid-bg" aria-hidden="true" />
      <div className="container hero__inner">
        <div>
          <div className="hero__badge">
            <span className="hero__badge-dot" />
            <span>G.C.E. O/L ICT • Sinhala &amp; English</span>
          </div>

          <h1 className="hero__title">
           ;dlaIKh l,djla jk {' '}
            <span className="hero__title-accent">ICT</span> mx;sh'
          </h1>

          <p className="hero__subtitle">
            <span className="hero__title-accent">ICT</span> bf.kqug kj udj;la{' '}
            <strong>uDÿldx. bxðfkarefjla</strong> iu. ksjerÈ uÕfmkaùfuka úYsIaG idud¾:hlg Tn;a iQodkï jkak
          </p>

          <div className="hero__qualification">
            <GraduationCap size={15} />
            <span>BSE. Hons (Software Engineering) EN-UG OUSL</span>
          </div>

          <div className="hero__actions">
            <a href="#timetable" className="btn btn--primary">
              <span>කාලසටහන් බලන්න</span>
              <ArrowRight size={18} />
            </a>
            <a href="#lab" className="btn btn--secondary">
              <Sparkles size={17} />
              <span>Try Interactive ICT Lab</span>
            </a>
          </div>

          <div className="hero__stats">
            {HERO_STATS.map((stat) => (
              <div key={stat.label}>
                <div className="hero__stat-value">{stat.value}</div>
                <div className="hero__stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="hero__visual">
          <div className="hero__photo-card">
            {!photoError ? (
              <img
                src="/teacher.png"
                alt="Nilushka Poornima — O/L ICT Lecturer"
                className="hero__photo-img"
                onError={() => setPhotoError(true)}
              />
            ) : (
              <div className="hero__photo-fallback">
                <div className="hero__fallback-avatar">NP</div>
                <div className="hero__fallback-name">Nilushka Poornima</div>
                <div className="hero__fallback-hint">
                  Place your portrait at <code>public/teacher.png</code> to display it here.
                </div>
              </div>
            )}
          </div>

          {/* <div className="hero__teacher-name" aria-label="Nilushka Poornima">
            <span className="hero__teacher-name-first">නිලුශ්ක </span>
            <span className="hero__teacher-name-second">පූර්ණිම</span>
          </div> */}

          <div className="hero__float hero__float--top">
            <div className="hero__float-icon">
              <Binary size={20} />
            </div>
            <div>
              <div className="hero__float-title">Practical ටික Practical විදිහට </div>
              <div className="hero__float-sub">Visual, hands-on lessons</div>
            </div>
          </div>

          <div className="hero__float hero__float--bottom">
            <div className="hero__float-icon">
              <Award size={20} />
            </div>
            <div>
              <div className="hero__float-title">Pending  Pass Rate</div>
              <div className="hero__float-sub">2026 G.C.E. O/L Results</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
