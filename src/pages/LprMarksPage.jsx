import { useEffect, useState } from 'react';
import { Award, GraduationCap, Search } from 'lucide-react';
import { compareIndexNo } from '../utils/sortStudents';
import './LprMarksPage.css';

const GRADES = [
  'All',
  'Grade 09',
  'Grade 10',
  'Grade 11',
  'Old Students',
];

function getScoreBoxClass(marks) {
  if (marks >= 80) return 'lpr-box lpr-box--legend';
  if (marks >= 60) return 'lpr-box lpr-box--green';
  if (marks >= 40) return 'lpr-box lpr-box--yellow';
  return 'lpr-box lpr-box--red';
}

function getPaperOrder(paperNo = '') {
  const match = String(paperNo).match(/(\d+)/);
  return match ? Number.parseInt(match[1], 10) : 0;
}

function getPaperColumns(items) {
  let maxNum = 3;
  items.forEach((student) => {
    (student.scores || []).forEach((s) => {
      const n = getPaperOrder(s.paperNo);
      if (n > maxNum) maxNum = n;
    });
  });
  return Array.from({ length: maxNum }, (_, i) => `LPR ${String(i + 1).padStart(2, '0')}`);
}

export default function LprMarksPage() {
  const [students, setStudents] = useState([]);
  const [selectedGrade, setSelectedGrade] = useState('All');
  const [indexInput, setIndexInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function fetchAllMarks(grade = 'All') {
    setLoading(true);
    setError('');
    try {
      const params = grade !== 'All' ? `?grade=${encodeURIComponent(grade)}` : '';
      const res = await fetch(`/api/lpr${params}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load LPR marks.');
      setStudents(data.students || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAllMarks(selectedGrade);
  }, [selectedGrade]);

  const query = indexInput.trim().toLowerCase();
  const filteredStudents = query
    ? students.filter((s) => s.indexNo.toLowerCase().includes(query))
    : students;

  const groupedByGrade = GRADES.slice(1)
    .map((grade) => {
      const items = filteredStudents
        .filter((s) => s.grade === grade)
        .sort((a, b) => compareIndexNo(a.indexNo, b.indexNo));
      return {
        grade,
        items,
        paperCols: getPaperColumns(items),
      };
    })
    .filter((group) => group.items.length > 0);

  return (
    <section className="lpr-page">
      <div className="container">
        <div className="lpr-header">
          <div className="section-eyebrow">
            <Award size={14} />
            <span>LPR Marks Portal</span>
          </div>
          <h1 className="section-title"><span className="hero__title-accent">LPR </span>m%Yak m;% ,l=Kq</h1>
          <p className="section-subtitle">
            Tfí kj;u <span className="hero__title-accent">LPR</span> ,l=Kq <span className="hero__title-accent">Marks</span> ne,Sug Tfí o¾Yl wxlh <span className="hero__title-accent">Index</span> fhduq lrkak¦ ke;fyd;a my; oelafjk fY%aKs wkqj j¾. lr we;s ,ehsia;=j msßlaikak'
          </p>
        </div>

        <div className="lpr-search-card">
          <div className="lpr-search-form">
            <div className="lpr-search-input-wrap">
              <Search size={18} />
              <input
                type="text"
                className="lpr-search-input"
                placeholder="Type Your Index Number (e.g. NP4821)"
                value={indexInput}
                onChange={(e) => setIndexInput(e.target.value)}
                aria-label="Filter by Student Index Number"
              />
            </div>
            {indexInput && (
              <button
                type="button"
                className="lpr-clear-btn"
                onClick={() => setIndexInput('')}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="lpr-grade-filters" role="tablist" aria-label="Filter marks by grade">
          {GRADES.map((grade) => (
            <button
              key={grade}
              type="button"
              role="tab"
              aria-selected={selectedGrade === grade}
              className={`lpr-grade-pill ${selectedGrade === grade ? 'lpr-grade-pill--active' : ''}`}
              onClick={() => setSelectedGrade(grade)}
            >
              {grade}
            </button>
          ))}
        </div>

        <div className="lpr-legend" aria-label="LPR Marks Color Guide">
          <div className="lpr-legend__item">
            <span className="lpr-box lpr-box--red">&lt; 40</span>
            <span>තව ගොඩක් මහන්සි වෙන්න ඕනේ</span>
          </div>
          <div className="lpr-legend__item">
            <span className="lpr-box lpr-box--yellow">40–59</span>
            <span>තව උත්සාහ කරන්න</span>
          </div>
          <div className="lpr-legend__item">
            <span className="lpr-box lpr-box--green">60–79</span>
            <span> A එකකට වැඩ කරන්න</span>
          </div>
          <div className="lpr-legend__item">
            <span className="lpr-box lpr-box--legend">80–100</span>
            <span>The Legend (ඔබ පුරාවෘත්තයකි)</span>
          </div>
        </div>

        {error && <div className="lpr-state-box lpr-state-box--error">{error}</div>}

        {loading ? (
          <div className="lpr-state-box">Loading LPR marks...</div>
        ) : !error && groupedByGrade.length === 0 ? (
          <div className="lpr-state-box">
            {query
              ? `No student found matching index "${indexInput.trim().toUpperCase()}".`
              : 'No LPR marks have been published yet.'}
          </div>
        ) : (
          <div className="lpr-groups">
            {groupedByGrade.map((group) => (
              <div key={group.grade} className="lpr-group">
                <div className="lpr-group__head">
                  <div className="lpr-group__title">
                    <GraduationCap size={20} color="var(--accent-primary)" />
                    <span>{group.grade}</span>
                  </div>
                  <span className="lpr-group__count">{group.items.length} Students</span>
                </div>

                <div className="lpr-table-wrap">
                  <table className="lpr-table">
                    <thead>
                      <tr>
                        <th>Index</th>
                        <th>Name</th>
                        {group.paperCols.map((col) => (
                          <th key={col} className="lpr-mark-col">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {group.items.map((student) => {
                        const scoreMap = new Map(
                          (student.scores || []).map((s) => [s.paperNo.toUpperCase(), s.marks])
                        );
                        return (
                          <tr key={student.id}>
                            <td>
                              <span className="lpr-index-badge">{student.indexNo}</span>
                            </td>
                            <td>
                              <strong>{student.name}</strong>
                            </td>
                            {group.paperCols.map((col) => {
                              const mark = scoreMap.get(col.toUpperCase());
                              return (
                                <td key={col} className="lpr-mark-col">
                                  {mark !== undefined && mark !== null ? (
                                    <span className={getScoreBoxClass(mark)}>{mark}</span>
                                  ) : (
                                    <span className="lpr-box--empty">—</span>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
