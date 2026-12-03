import { ArrowRight, Code, Cpu, Terminal, Trophy } from 'lucide-react';
import { COMPETITION_TRACKS } from '../../data/homeData';
import './CompetitionSection.css';

const TRACK_ICONS = [Cpu, Code, Terminal];

export default function CompetitionSection() {
  return (
    <section id="competition" className="competition">
      <img
        src="/naruto.png"
        alt=""
        aria-hidden="true"
        className="competition__bg-naruto"
      />
      <div className="container competition__card">
        <div>
          <div className="competition__eyebrow">
            <Trophy size={14} />
            <span>Annual ICT Competition</span>
          </div>
          <h2 className="competition__gaming-title" aria-label="ARTOFICT Annual Inter-Batch Tech Challenge">
            <span className="competition__gaming-word">
              <span className="competition__gaming-art">ART</span>
              <span className="competition__gaming-of">OF</span>
              <span className="competition__gaming-ict">ICT</span>
            </span>
          </h2>
          <div className="competition__subtitle">
            Annual Inter-Batch Tech Challenge
          </div>
          <p className="competition__desc">
            iEu jirlu" wmf.a isiqka fmd;am;a j,ska Tíng f.dia ;d¾lsl          fjí ks¾udKh iy mß.Kl l%Svd Y+rhd i|yd ;rÕ lr;s'
          </p>
          <div className="competition__actions">
            <a
              href="https://wa.me/94770000000?text=Hello!%20I%20want%20to%20register%20for%20the%20Annual%20ICT%20Competition."
              target="_blank"
              rel="noreferrer"
              className="competition__btn"
            >
              <span>Register for 2026 Competition</span>
              <ArrowRight size={18} />
            </a>
          </div>
        </div>

        <div className="competition__tracks">
          {COMPETITION_TRACKS.map((track, idx) => {
            const Icon = TRACK_ICONS[idx % TRACK_ICONS.length];
            return (
              <div key={track.title} className="track-item">
                <div className="track-item__icon">
                  <Icon size={20} />
                </div>
                <div>
                  <div className="track-item__title">{track.title}</div>
                  <div className="track-item__desc">{track.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
