import { useState } from 'react';
import { ArrowUpRight, Calendar, Clock, MapPin } from 'lucide-react';
import { INSTITUTES, TIMETABLE_CLASSES } from '../../data/homeData';
import './TimetableSection.css';

export default function TimetableSection() {
  const [selectedInstitute, setSelectedInstitute] = useState(INSTITUTES[0].id);

  const visibleClasses = TIMETABLE_CLASSES.filter(
    (item) => item.instituteId === selectedInstitute
  );

  return (
    <section id="timetable" className="section section-subtle timetable-section">
      <div className="timetable-bg-text" aria-hidden="true">
        <span>foieïnrhg</span>
      </div>
      <div className="timetable-bg-text2" aria-hidden="true">
        <span>{new Date().getFullYear()}</span>
      </div>
      <div className="container timetable-content">
        <div className="section-header">
          <div className="section-eyebrow">
            <Calendar size={14} />
            <span>Class Timetable</span>
          </div>
          <h2 className="section-title">2027 mx;s ld,igyka</h2>
          <p className="section-subtitle">
            mx;s meje;afjk wdh;k iy tAjdfha mx;s i|yd fjka lrkq ,enQ fõ,djka my;ska f;dard n,kak'
          </p>
        </div>

        <div className="timetable-filters" role="tablist" aria-label="Filter classes by institute">
          {INSTITUTES.map((institute) => (
            <button
              key={institute.id}
              type="button"
              role="tab"
              aria-selected={selectedInstitute === institute.id}
              className={`filter-pill ${selectedInstitute === institute.id ? 'filter-pill--active' : ''}`}
              onClick={() => setSelectedInstitute(institute.id)}
            >
              <img
                src={institute.logo}
                alt={`${institute.name} logo`}
                className="filter-pill__logo"
              />
              <span>{institute.name}</span>
            </button>
          ))}
        </div>

        <div className="timetable-grid">
          {visibleClasses.map((item) => (
            <article key={item.id} className="class-card">
              <div>
                <span className="class-card__badge">{item.grade}</span>
                <h3 className="class-card__title">
                  {item.grade} — {item.classType}
                </h3>
                <div className="class-card__medium">{item.medium}</div>

                <div className="class-card__meta">
                  <div className="class-card__row">
                    <Calendar size={16} />
                    <span>{item.day}</span>
                  </div>
                  <div className="class-card__row">
                    <Clock size={16} />
                    <span>{item.time}</span>
                  </div>
                  <div className="class-card__row">
                    <MapPin size={16} />
                    <span>{item.location}</span>
                  </div>
                </div>
              </div>

              <a
                href={`https://wa.me/${item.whatsapp}?text=${encodeURIComponent(
                  `Hello! I would like to register for ${item.grade} (${item.classType} - ${item.medium}) at ${item.location} (${item.day} ${item.time}).`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="class-card__cta"
              >
                <span>Register for Class</span>
                <ArrowUpRight size={16} />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
