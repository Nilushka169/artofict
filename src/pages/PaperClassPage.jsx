import { Fragment, useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, FileCheck2, GraduationCap, Search } from 'lucide-react';
import { compareIndexNo } from '../utils/sortStudents';
import './LprMarksPage.css';

const GRADES = ['All', 'Grade 09', 'Grade 10', 'Grade 11'];

function getScoreBoxClass(marks) {
  if (marks >= 80) return 'lpr-box lpr-box--legend';
  if (marks >= 60) return 'lpr-box lpr-box--green';
  if (marks >= 40) return 'lpr-box lpr-box--yellow';
  return 'lpr-box lpr-box--red';
}

export default function PaperClassPage() {
  const [records, setRecords] = useState([]);
  const [dates, setDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState('All');
  const [selectedGrade, setSelectedGrade] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedStudents, setExpandedStudents] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function loadPaperMarks() {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams();
        if (selectedDate !== 'All') params.set('date', selectedDate);
        if (selectedGrade !== 'All') params.set('grade', selectedGrade);
        const qs = params.toString() ? `?${params.toString()}` : '';

        const res = await fetch(`/api/paper-class${qs}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load Paper Class marks.');
        if (!cancelled) {
          setRecords(data.records || []);
          setDates(data.dates || []);
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadPaperMarks();
    return () => {
      cancelled = true;
    };
  }, [selectedDate, selectedGrade]);

  const q = searchQuery.trim().toLowerCase();
  const filteredRecords = q
    ? records.filter(
        (r) =>
          r.indexNo.toLowerCase().includes(q) || r.name.toLowerCase().includes(q)
      )
    : records;

  const groupedByGrade = GRADES.slice(1)
    .map((grade) => {
      const gradeItems = filteredRecords.filter((r) => r.grade === grade);
      const studentsMap = gradeItems.reduce((acc, rec) => {
        if (!acc[rec.indexNo]) {
          acc[rec.indexNo] = {
            indexNo: rec.indexNo,
            name: rec.name,
            entries: [],
          };
        }
        acc[rec.indexNo].entries.push(rec);
        return acc;
      }, {});
      const students = Object.values(studentsMap)
        .map((student) => ({
          ...student,
          entries: [...student.entries].sort((a, b) =>
            String(b.date || '').localeCompare(String(a.date || ''))
          ),
        }))
        .sort((a, b) => compareIndexNo(a.indexNo, b.indexNo));
      return {
        grade,
        students,
      };
    })
    .filter((g) => g.students.length > 0);

  return (
    <section className="lpr-page">
      <div className="container">
        <div className="lpr-header">
          <div className="section-eyebrow">
            <FileCheck2 size={14} />
            <span>Paper Class Marks</span>
          </div>
          <h1 className="section-title">Paper Class Results</h1>
          <p className="section-subtitle">
            Search by your Student Name or Index Number and click any student row to view marks
            across all Paper Class dates.
          </p>
        </div>

        <div className="lpr-search-card">
          <div className="lpr-search-form">
            <div className="lpr-search-input-wrap">
              <Search size={18} />
              <input
                type="text"
                className="lpr-search-input"
                placeholder="Search by Student Name or Index No (e.g. NP4821)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search by Student Name or Index Number"
              />
            </div>
            <select
              className="lpr-grade-pill"
              style={{ borderRadius: 'var(--radius-md)', padding: '0.82rem 1rem' }}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              aria-label="Filter by Paper Class Date"
            >
              <option value="All">All Dates</option>
              {dates.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            {searchQuery && (
              <button
                type="button"
                className="lpr-clear-btn"
                onClick={() => setSearchQuery('')}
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

        <div className="lpr-legend" aria-label="Marks Color Guide">
          <div className="lpr-legend__item">
            <span className="lpr-box lpr-box--red">&lt; 40</span>
            <span>තව ගොඩක් මහන්සි වෙන්න ඕනේ</span>
          </div>
          <div className="lpr-legend__item">
            <span className="lpr-box lpr-box--yellow">40–59</span>
            <span>සාමාන්‍ය මට්ටම — තව උත්සාහ කරන්න</span>
          </div>
          <div className="lpr-legend__item">
            <span className="lpr-box lpr-box--green">60–79</span>
            <span>හොඳ මට්ටමක් — A එකට තව ටිකයි</span>
          </div>
          <div className="lpr-legend__item">
            <span className="lpr-box lpr-box--legend">80–100</span>
            <span>The Legend (ඔබ පුරාවෘත්තයකි)</span>
          </div>
        </div>

        {error && <div className="lpr-state-box lpr-state-box--error">{error}</div>}

        {loading ? (
          <div className="lpr-state-box">Loading Paper Class marks...</div>
        ) : !error && groupedByGrade.length === 0 ? (
          <div className="lpr-state-box">
            {q
              ? `No Paper Class marks found matching "${searchQuery.trim()}".`
              : 'No Paper Class marks have been published yet.'}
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
                  <span className="lpr-group__count">{group.students.length} Students</span>
                </div>

                <div className="lpr-table-wrap">
                  <table className="lpr-table">
                    <thead>
                      <tr>
                        <th>Index</th>
                        <th>Name</th>
                        <th>Dates</th>
                        <th>Latest Date</th>
                        <th className="lpr-mark-col">Latest Marks</th>
                      </tr>
                    </thead>
                    <tbody>
                      {group.students.map((stu) => {
                        const isOpen = Boolean(expandedStudents[stu.indexNo]);
                        const latest = stu.entries[0];
                        return (
                          <Fragment key={stu.indexNo}>
                            <tr
                              className="expand-row"
                              onClick={() =>
                                setExpandedStudents((prev) => ({
                                  ...prev,
                                  [stu.indexNo]: !prev[stu.indexNo],
                                }))
                              }
                            >
                              <td>
                                <button
                                  type="button"
                                  className="expand-btn"
                                  aria-expanded={isOpen}
                                  aria-label={`Toggle ${stu.name} paper marks`}
                                >
                                  {isOpen ? (
                                    <ChevronDown size={15} />
                                  ) : (
                                    <ChevronRight size={15} />
                                  )}
                                </button>
                                <span className="lpr-index-badge">{stu.indexNo}</span>
                              </td>
                              <td>
                                <strong>{stu.name}</strong>
                              </td>
                              <td>{stu.entries.length}</td>
                              <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.84rem' }}>
                                {latest.date}
                              </td>
                              <td className="lpr-mark-col">
                                <span className={getScoreBoxClass(latest.marks)}>
                                  {latest.marks}
                                </span>
                              </td>
                            </tr>

                            {isOpen && (
                              <tr>
                                <td colSpan="5" className="expand-detail-cell">
                                  <div className="expand-detail-list">
                                    {stu.entries.map((entry) => (
                                      <div key={entry.id} className="expand-detail-item">
                                        <div className="expand-detail-left">
                                          <strong style={{ fontFamily: 'var(--font-mono)' }}>
                                            {entry.date}
                                          </strong>
                                          <span>{entry.paperTitle}</span>
                                          {entry.totalMarks && entry.totalMarks !== 100 && (
                                            <span
                                              style={{
                                                fontFamily: 'var(--font-mono)',
                                                fontSize: '0.82rem',
                                                color: 'var(--text-muted)',
                                              }}
                                            >
                                              ({entry.scoredMarks}/{entry.totalMarks})
                                            </span>
                                          )}
                                        </div>
                                        <div className="expand-detail-right">
                                          <span className={getScoreBoxClass(entry.marks)}>
                                            {entry.marks}
                                          </span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </td>
                              </tr>
                            )}
                          </Fragment>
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
