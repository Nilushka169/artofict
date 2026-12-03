import { Award } from 'lucide-react';
import { RESULTS_HIGHLIGHTS, TOP_ACHIEVERS } from '../../data/homeData';
import './ResultsSection.css';

export default function ResultsSection() {
  return (
    <section id="results" className="section">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <Award size={14} />
            <span>Proven O/L Results</span>
          </div>
          <h2 className="section-title">jißka jir wLKavj wm ,nd.;a idud¾:</h2> 
          {/* &ldquo;A&rdquo; */}
          <p className="section-subtitle">
            ie,iqï iy.; úIh ks¾foaY wdjrKh" i;sm;d nyqjrK m%Yak <span className="hero__title-accent">MCQ</span> we.hSï iy mqoa.,sl m%;spdr u.ska <span className="hero__title-accent">I</span> fldgi iy <span className="hero__title-accent">II</span> fldgi hk folu wd;au úYajdifhka hq;=j m%.=K lsÍug isiqkag Wmldr ,efí'
          </p>
        </div>

        <div className="results-grid">
          {RESULTS_HIGHLIGHTS.map((item) => (
            <div key={item.year} className="result-card">
              <div className="result-card__year">{item.year}</div>
              <div className="result-card__stat">
                {item.aPasses}
                <span>Higher Passes</span>
              </div>
              <div className="result-card__pass">Overall Pass Rate: {item.totalPass}</div>
              <p className="result-card__note">{item.note}</p>
            </div>
          ))}
        </div>

        <div className="achievers-grid">
          {TOP_ACHIEVERS.map((student) => (
            <div key={student.name} className="achiever-card">
              <div className="achiever-card__top">
                <span className="achiever-card__grade">{student.grade}</span>
                <span className="achiever-card__score">{student.year}</span>
              </div>
              <div className="achiever-card__name">{student.name}</div>
              <div className="achiever-card__school">
                {student.school} • <span className="achiever-card__medium">{student.medium}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
