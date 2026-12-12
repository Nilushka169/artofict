import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileCheck2,
  Lock,
  LogOut,
  Pencil,
  RefreshCw,
  Trash2,
  UserPlus,
  X,
  XCircle,
} from 'lucide-react';
import './AdminPage.css';

const TOKEN_KEY = 'artofict_admin_token';
const GRADES = ['Grade 09', 'Grade 10', 'Grade 11'];
const INSTITUTES = [
  'Eduflex Institute - Hungamalagama',
  'Unique Institute - Siripura',
  'Unique Institute - Nuwaragala',
  'Online / Other',
];
const LPR_PAPERS = Array.from({ length: 48 }, (_, i) =>
  `LPR ${String(i + 1).padStart(2, '0')}`
);

function getTodayDate() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Colombo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

const INITIAL_STUDENT_FORM = {
  indexNo: '',
  name: '',
  grade: 'Grade 10',
  institute: INSTITUTES[0],
};

const INITIAL_MARK_FORM = {
  indexNo: '',
  paperNo: 'LPR 01',
  marks: '',
  remarks: '',
};

const INITIAL_PAPER_FORM = {
  date: getTodayDate(),
  indexNo: '',
  paperTitle: 'Paper Class',
  scoredMarks: '',
  totalMarks: '20',
  attendance: 'Present',
  payment: 'Paid',
};

export default function AdminPage() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [checkingAuth, setCheckingAuth] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeSection, setActiveSection] = useState('lpr'); // 'lpr' | 'paper'

  const [students, setStudents] = useState([]);
  const [loadingList, setLoadingList] = useState(false);

  // LPR Mark entry form
  const [markForm, setMarkForm] = useState(INITIAL_MARK_FORM);
  const [indexSearch, setIndexSearch] = useState('');
  const [indexDropdownOpen, setIndexDropdownOpen] = useState(false);
  const [savingMark, setSavingMark] = useState(false);

  // Paper Class state
  const [paperRecords, setPaperRecords] = useState([]);
  const [paperDates, setPaperDates] = useState([]);
  const [loadingPaper, setLoadingPaper] = useState(false);
  const [paperForm, setPaperForm] = useState(INITIAL_PAPER_FORM);
  const [paperIndexSearch, setPaperIndexSearch] = useState('');
  const [paperDropdownOpen, setPaperDropdownOpen] = useState(false);
  const [savingPaper, setSavingPaper] = useState(false);
  const [editingPaperId, setEditingPaperId] = useState(null);
  const [paperDateFilter, setPaperDateFilter] = useState('All');
  const [expandedPaperStudents, setExpandedPaperStudents] = useState({});

  // Add / Edit Student Popup Modal
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [studentForm, setStudentForm] = useState(INITIAL_STUDENT_FORM);
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [savingStudent, setSavingStudent] = useState(false);
  const [modalError, setModalError] = useState('');

  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [searchFilter, setSearchFilter] = useState('');
  const [gradeFilter, setGradeFilter] = useState('All');

  useEffect(() => {
    if (!token) {
      setCheckingAuth(false);
      return;
    }

    let cancelled = false;
    async function verifySession() {
      try {
        const res = await fetch('/api/admin/login', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Session expired');
        if (!cancelled) {
          setCheckingAuth(false);
          fetchStudents();
          fetchPaperRecords(token);
        }
      } catch {
        if (!cancelled) {
          localStorage.removeItem(TOKEN_KEY);
          setToken('');
          setCheckingAuth(false);
        }
      }
    }

    verifySession();
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function fetchStudents() {
    setLoadingList(true);
    try {
      const res = await fetch('/api/lpr');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load students');
      const list = data.students || [];
      setStudents(list);
      if (list.length > 0) {
        const firstLabel = `${list[0].indexNo} — ${list[0].name} (${list[0].grade})`;
        setMarkForm((prev) => {
          if (prev.indexNo && list.some((s) => s.indexNo === prev.indexNo)) return prev;
          setIndexSearch(firstLabel);
          return { ...prev, indexNo: list[0].indexNo };
        });
        setPaperForm((prev) => {
          if (prev.indexNo && list.some((s) => s.indexNo === prev.indexNo)) return prev;
          setPaperIndexSearch(firstLabel);
          return { ...prev, indexNo: list[0].indexNo };
        });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setLoadingList(false);
    }
  }

  async function fetchPaperRecords(authToken = token) {
    if (!authToken) return;
    setLoadingPaper(true);
    try {
      const res = await fetch('/api/paper-class', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load Paper Class records');
      setPaperRecords(data.records || []);
      setPaperDates(data.dates || []);
      if (data.today) {
        setPaperForm((prev) => ({ ...prev, date: prev.date || data.today }));
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setLoadingPaper(false);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setPassword('');
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setLoggingIn(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    setToken('');
    setStudents([]);
    setPaperRecords([]);
    setMarkForm(INITIAL_MARK_FORM);
    setPaperForm(INITIAL_PAPER_FORM);
    setStudentModalOpen(false);
  }

  function openAddStudentModal() {
    setEditingStudentId(null);
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setStudentForm({ ...INITIAL_STUDENT_FORM, indexNo: `NP${randomNum}` });
    setModalError('');
    setStudentModalOpen(true);
  }

  function openEditStudentModal(student) {
    setEditingStudentId(student.id);
    setStudentForm({
      indexNo: student.indexNo,
      name: student.name,
      grade: student.grade,
      institute: student.institute || INSTITUTES[0],
    });
    setModalError('');
    setStudentModalOpen(true);
  }

  async function handleSaveStudent(e) {
    e.preventDefault();
    setSavingStudent(true);
    setModalError('');

    try {
      const method = editingStudentId ? 'PUT' : 'POST';
      const payload = editingStudentId
        ? { ...studentForm, id: editingStudentId }
        : { ...studentForm, action: 'create-student' };

      const res = await fetch('/api/lpr', {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.status === 401) {
        handleLogout();
        setAuthError(data.error || 'Session expired. Please log in again.');
        return;
      }
      if (!res.ok) throw new Error(data.error || 'Failed to save student.');

      const label = `${data.student.indexNo} — ${data.student.name} (${data.student.grade})`;
      setStudentModalOpen(false);
      setStatusMsg({
        type: 'success',
        text: editingStudentId
          ? `Updated student ${data.student.indexNo} (${data.student.name}).`
          : `Registered new student ${data.student.indexNo} (${data.student.name}).`,
      });
      setMarkForm((prev) => ({ ...prev, indexNo: data.student.indexNo }));
      setIndexSearch(label);
      setPaperForm((prev) => ({ ...prev, indexNo: data.student.indexNo }));
      setPaperIndexSearch(label);
      await fetchStudents();
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSavingStudent(false);
    }
  }

  async function handleAddMark(e) {
    e.preventDefault();
    setSavingMark(true);
    setStatusMsg({ type: '', text: '' });

    try {
      const res = await fetch('/api/lpr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: 'add-mark',
          ...markForm,
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        handleLogout();
        setAuthError(data.error || 'Session expired. Please log in again.');
        return;
      }
      if (!res.ok) throw new Error(data.error || 'Failed to add marks.');

      setStatusMsg({
        type: 'success',
        text: `Saved ${markForm.paperNo} (${markForm.marks}%) for ${data.student.indexNo} — ${data.student.name}. Previous paper marks preserved.`,
      });
      setMarkForm((prev) => ({ ...prev, marks: '', remarks: '' }));
      await fetchStudents();
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setSavingMark(false);
    }
  }

  async function handleSavePaperRecord(e) {
    e.preventDefault();
    setSavingPaper(true);
    setStatusMsg({ type: '', text: '' });

    try {
      const isEdit = Boolean(editingPaperId);
      const res = await fetch('/api/paper-class', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(
          isEdit ? { ...paperForm, id: editingPaperId } : paperForm
        ),
      });
      const data = await res.json();
      if (res.status === 401) {
        handleLogout();
        setAuthError(data.error || 'Session expired. Please log in again.');
        return;
      }
      if (!res.ok) throw new Error(data.error || 'Failed to save Paper Class entry.');

      setStatusMsg({
        type: 'success',
        text: isEdit
          ? `Updated Paper Class (${data.record.date}) for ${data.record.indexNo} — ${data.record.name}.`
          : `Saved Paper Class (${data.record.date}) for ${data.record.indexNo} — ${data.record.name}.`,
      });
      setEditingPaperId(null);
      setPaperForm((prev) => ({ ...INITIAL_PAPER_FORM, indexNo: prev.indexNo }));
      setExpandedPaperStudents((prev) => ({ ...prev, [data.record.indexNo]: true }));
      await fetchPaperRecords();
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setSavingPaper(false);
    }
  }

  function handleEditPaperRecord(record) {
    setEditingPaperId(record.id);
    setPaperForm({
      date: record.date,
      indexNo: record.indexNo,
      paperTitle: record.paperTitle || 'Paper Class',
      scoredMarks:
        record.scoredMarks !== null && record.scoredMarks !== undefined
          ? String(record.scoredMarks)
          : '',
      totalMarks:
        record.totalMarks !== null && record.totalMarks !== undefined
          ? String(record.totalMarks)
          : '100',
      attendance: record.attendance || 'Present',
      payment: record.payment || 'Paid',
    });
    setPaperIndexSearch(`${record.indexNo} — ${record.name} (${record.grade})`);
    setStatusMsg({ type: '', text: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleQuickToggle(record, field) {
    const nextValue =
      field === 'attendance'
        ? record.attendance === 'Present'
          ? 'Absent'
          : 'Present'
        : record.payment === 'Paid'
        ? 'Unpaid'
        : 'Paid';

    try {
      const res = await fetch('/api/paper-class', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id: record.id, [field]: nextValue }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed');
      setPaperRecords((prev) =>
        prev.map((item) => (item.id === record.id ? data.record : item))
      );
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    }
  }

  async function handleDeletePaperRecord(record) {
    if (!window.confirm(`Delete Paper Class entry (${record.date}) for ${record.indexNo}?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/paper-class?id=${encodeURIComponent(record.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      setStatusMsg({ type: 'success', text: `Deleted Paper Class entry for ${record.indexNo}.` });
      await fetchPaperRecords();
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    }
  }

  async function handleDelete(student) {
    if (!window.confirm(`Delete student ${student.indexNo} (${student.name}) and all their LPR marks?`)) {
      return;
    }

    setStatusMsg({ type: '', text: '' });
    try {
      const res = await fetch(`/api/lpr?id=${encodeURIComponent(student.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.status === 401) {
        handleLogout();
        return;
      }
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      setStatusMsg({ type: 'success', text: `Deleted ${student.indexNo}.` });
      await fetchStudents();
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    }
  }

  const filteredStudents = students.filter((s) => {
    const matchesGrade = gradeFilter === 'All' || s.grade === gradeFilter;
    const q = searchFilter.trim().toLowerCase();
    const matchesQuery =
      !q || s.indexNo.toLowerCase().includes(q) || s.name.toLowerCase().includes(q);
    return matchesGrade && matchesQuery;
  });

  const filteredPaperRecords = paperRecords.filter((r) => {
    const matchesDate = paperDateFilter === 'All' || r.date === paperDateFilter;
    const matchesGrade = gradeFilter === 'All' || r.grade === gradeFilter;
    const q = searchFilter.trim().toLowerCase();
    const matchesQuery =
      !q || r.indexNo.toLowerCase().includes(q) || r.name.toLowerCase().includes(q);
    return matchesDate && matchesGrade && matchesQuery;
  });

  // Group Paper Class records by student (expandable per-student sections)
  const groupedPaperByStudent = Object.values(
    filteredPaperRecords.reduce((acc, rec) => {
      if (!acc[rec.indexNo]) {
        acc[rec.indexNo] = {
          indexNo: rec.indexNo,
          name: rec.name,
          grade: rec.grade,
          entries: [],
        };
      }
      acc[rec.indexNo].entries.push(rec);
      return acc;
    }, {})
  );

  const paperPreviewPct =
    paperForm.scoredMarks !== '' && Number(paperForm.totalMarks) > 0
      ? Math.round((Number(paperForm.scoredMarks) / Number(paperForm.totalMarks)) * 1000) / 10
      : null;

  const scoredStudents = students.filter((s) => s.marks !== null && s.marks !== undefined);
  const avgMarks = scoredStudents.length
    ? (scoredStudents.reduce((sum, s) => sum + s.marks, 0) / scoredStudents.length).toFixed(1)
    : '0';
  const topMark = scoredStudents.length ? Math.max(...scoredStudents.map((s) => s.marks)) : 0;

  if (checkingAuth) {
    return (
      <section className="admin-page">
        <div className="container">
          <div className="lpr-state-box">Verifying admin session...</div>
        </div>
      </section>
    );
  }

  if (!token) {
    return (
      <section className="admin-page">
        <div className="container">
          <div className="admin-login-wrap">
            <div className="admin-login-head">
              <div className="admin-login-icon">
                <Lock size={24} />
              </div>
              <h1>Admin Login</h1>
              <p>Sign in to manage LPR &amp; Paper Class marks in MongoDB.</p>
            </div>

            {authError && <div className="admin-alert admin-alert--error">{authError}</div>}

            <form onSubmit={handleLogin}>
              <div className="admin-field">
                <label htmlFor="admin-user">Username</label>
                <input
                  id="admin-user"
                  type="text"
                  className="admin-input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  autoComplete="username"
                />
              </div>
              <div className="admin-field">
                <label htmlFor="admin-pass">Password</label>
                <input
                  id="admin-pass"
                  type="password"
                  className="admin-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
              </div>
              <button
                type="submit"
                className="admin-btn-primary"
                style={{ width: '100%', marginTop: '0.5rem' }}
                disabled={loggingIn}
              >
                {loggingIn ? 'Signing in...' : 'Sign In to Dashboard'}
              </button>
            </form>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="admin-page">
      <div className="container">
        <div className="admin-topbar">
          <div>
            <h1>Admin Dashboard</h1>
          </div>
          <div className="admin-topbar__actions">
            <button type="button" className="admin-btn-primary" onClick={openAddStudentModal}>
              <UserPlus size={16} />
              <span>Add Student</span>
            </button>
            <Link
              to={activeSection === 'paper' ? '/paper-class' : '/lpr-marks'}
              className="admin-btn-secondary"
            >
              <ExternalLink size={16} />
              <span>{activeSection === 'paper' ? 'View Paper Class' : 'View LPR Page'}</span>
            </Link>
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={() => {
                fetchStudents();
                fetchPaperRecords();
              }}
            >
              <RefreshCw size={16} />
              <span>Refresh</span>
            </button>
            <button type="button" className="admin-btn-secondary" onClick={handleLogout}>
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </div>

        <div className="admin-tabs" role="tablist" aria-label="Admin sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === 'lpr'}
            className={`admin-tab ${activeSection === 'lpr' ? 'admin-tab--active' : ''}`}
            onClick={() => {
              setActiveSection('lpr');
              setStatusMsg({ type: '', text: '' });
            }}
          >
            <Award size={16} />
            <span>LPR Marks</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === 'paper'}
            className={`admin-tab ${activeSection === 'paper' ? 'admin-tab--active' : ''}`}
            onClick={() => {
              setActiveSection('paper');
              setStatusMsg({ type: '', text: '' });
            }}
          >
            <FileCheck2 size={16} />
            <span>Paper Class</span>
          </button>
        </div>

        {activeSection === 'lpr' ? (
          <>
            <div className="admin-stats">
              <div className="admin-stat-card">
                <div className="admin-stat-card__value">{students.length}</div>
                <div className="admin-stat-card__label">Registered Students</div>
              </div>
              <div className="admin-stat-card">
                <div className="admin-stat-card__value">{avgMarks}%</div>
                <div className="admin-stat-card__label">Average Latest LPR</div>
              </div>
              <div className="admin-stat-card">
                <div className="admin-stat-card__value">{topMark}%</div>
                <div className="admin-stat-card__label">Highest Latest LPR</div>
              </div>
            </div>

            <div className="admin-panel">
              <h2 className="admin-panel__title">
                <Award size={18} />
                <span>Add LPR Paper Marks (Keeps Previous Papers)</span>
              </h2>

              {statusMsg.text && (
                <div
                  className={`admin-alert ${
                    statusMsg.type === 'error' ? 'admin-alert--error' : 'admin-alert--success'
                  }`}
                >
                  {statusMsg.text}
                </div>
              )}

              {students.length === 0 ? (
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
                  No students registered yet. Click <strong>+ Add Student</strong> above to register
                  your first student.
                </div>
              ) : (
                <form onSubmit={handleAddMark}>
                  <div className="admin-form-grid">
                    <div className="admin-field">
                      <label htmlFor="m-index">Select Student Index *</label>
                      <div className="admin-combobox">
                        <input
                          id="m-index"
                          type="text"
                          className="admin-input"
                          placeholder="Type index (e.g. NP4821) or name..."
                          value={indexSearch}
                          onFocus={() => setIndexDropdownOpen(true)}
                          onBlur={() => setTimeout(() => setIndexDropdownOpen(false), 160)}
                          onChange={(e) => {
                            const val = e.target.value;
                            setIndexSearch(val);
                            setIndexDropdownOpen(true);
                            const exact = students.find(
                              (s) => s.indexNo.toLowerCase() === val.trim().toLowerCase()
                            );
                            setMarkForm((prev) => ({
                              ...prev,
                              indexNo: exact ? exact.indexNo : '',
                            }));
                          }}
                          autoComplete="off"
                          required={!markForm.indexNo}
                        />
                        {indexDropdownOpen && (
                          <div className="admin-combobox__list" role="listbox">
                            {students
                              .filter((s) => {
                                const q = indexSearch.trim().toLowerCase();
                                if (!q) return true;
                                const label = `${s.indexNo} — ${s.name} (${s.grade})`.toLowerCase();
                                return (
                                  s.indexNo.toLowerCase().includes(q) ||
                                  s.name.toLowerCase().includes(q) ||
                                  label === q
                                );
                              })
                              .map((s) => (
                                <button
                                  key={s.id}
                                  type="button"
                                  className={`admin-combobox__option ${
                                    markForm.indexNo === s.indexNo
                                      ? 'admin-combobox__option--active'
                                      : ''
                                  }`}
                                  onMouseDown={() => {
                                    setMarkForm((prev) => ({ ...prev, indexNo: s.indexNo }));
                                    setIndexSearch(`${s.indexNo} — ${s.name} (${s.grade})`);
                                    setIndexDropdownOpen(false);
                                  }}
                                >
                                  <span>
                                    <strong>{s.indexNo}</strong> — {s.name}
                                  </span>
                                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                    {s.grade}
                                  </span>
                                </button>
                              ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="admin-field">
                      <label htmlFor="m-paper">Select LPR Paper Number *</label>
                      <select
                        id="m-paper"
                        className="admin-select"
                        value={markForm.paperNo}
                        onChange={(e) => setMarkForm({ ...markForm, paperNo: e.target.value })}
                      >
                        {LPR_PAPERS.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="admin-field">
                      <label htmlFor="m-marks">Marks (0 – 100) *</label>
                      <input
                        id="m-marks"
                        type="number"
                        min="0"
                        max="100"
                        step="0.5"
                        className="admin-input"
                        placeholder="e.g. 88"
                        value={markForm.marks}
                        onChange={(e) => setMarkForm({ ...markForm, marks: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="admin-field">
                    <label htmlFor="m-remarks">Remarks (Optional)</label>
                    <input
                      id="m-remarks"
                      type="text"
                      className="admin-input"
                      placeholder="Optional note for this LPR paper"
                      value={markForm.remarks}
                      onChange={(e) => setMarkForm({ ...markForm, remarks: e.target.value })}
                    />
                  </div>

                  <div className="admin-form-actions">
                    <button type="submit" className="admin-btn-primary" disabled={savingMark}>
                      {savingMark ? 'Submitting...' : 'Submit LPR Marks'}
                    </button>
                  </div>
                </form>
              )}
            </div>

            <div className="admin-panel">
              <div className="admin-toolbar">
                <h2 className="admin-panel__title" style={{ marginBottom: 0 }}>
                  Student LPR Records ({filteredStudents.length})
                </h2>
                <div className="admin-toolbar__filters">
                  <input
                    type="text"
                    className="admin-input"
                    style={{ maxWidth: '250px' }}
                    placeholder="Filter by index or name..."
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                  />
                  <select
                    className="admin-select"
                    style={{ maxWidth: '160px' }}
                    value={gradeFilter}
                    onChange={(e) => setGradeFilter(e.target.value)}
                  >
                    <option value="All">All Grades</option>
                    {GRADES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                    <option value="Old Students">Old Students</option>
                  </select>
                </div>
              </div>

              <div className="lpr-table-wrap">
                <table className="lpr-table">
                  <thead>
                    <tr>
                      <th>Index</th>
                      <th>Name</th>
                      <th>Grade</th>
                      <th>All LPR Papers (Saved History)</th>
                      <th>Latest LPR</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loadingList ? (
                      <tr>
                        <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>
                          Loading records...
                        </td>
                      </tr>
                    ) : filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>
                          No student records found.
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((s) => (
                        <tr key={s.id}>
                          <td>
                            <span className="lpr-index-badge">{s.indexNo}</span>
                          </td>
                          <td>
                            <strong>{s.name}</strong>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              {s.institute || '—'}
                            </div>
                          </td>
                          <td>{s.grade}</td>
                          <td>
                            {s.scores && s.scores.length > 0 ? (
                              <div className="admin-history-chips">
                                {s.scores.map((item) => (
                                  <span key={item.paperNo} className="admin-history-chip">
                                    {item.paperNo}: <strong>{item.marks}%</strong>
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                                No marks yet
                              </span>
                            )}
                          </td>
                          <td>
                            {s.marks !== null ? (
                              <strong>
                                {s.marks}% ({s.lprTitle})
                              </strong>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td>
                            <div className="admin-row-actions">
                              <button
                                type="button"
                                className="admin-icon-btn"
                                onClick={() => openEditStudentModal(s)}
                                aria-label={`Edit ${s.indexNo}`}
                                title="Edit Student Profile"
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                type="button"
                                className="admin-icon-btn admin-icon-btn--danger"
                                onClick={() => handleDelete(s)}
                                aria-label={`Delete ${s.indexNo}`}
                                title="Delete Student"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="admin-panel">
              <h2 className="admin-panel__title">
                <FileCheck2 size={18} />
                <span>Paper Class — Marks, Attendance &amp; Payment</span>
              </h2>

              {statusMsg.text && (
                <div
                  className={`admin-alert ${
                    statusMsg.type === 'error' ? 'admin-alert--error' : 'admin-alert--success'
                  }`}
                >
                  {statusMsg.text}
                </div>
              )}

              {students.length === 0 ? (
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
                  No students registered yet. Click <strong>+ Add Student</strong> above to register
                  a student first.
                </div>
              ) : (
                <form onSubmit={handleSavePaperRecord}>
                  <div className="admin-form-grid">
                    <div className="admin-field">
                      <label htmlFor="p-date">Paper Class Date (Auto-Today) *</label>
                      <input
                        id="p-date"
                        type="date"
                        className="admin-input"
                        value={paperForm.date}
                        onChange={(e) => setPaperForm({ ...paperForm, date: e.target.value })}
                        required
                      />
                    </div>

                    <div className="admin-field">
                      <label htmlFor="p-index">Select Student (Index or Name) *</label>
                      <div className="admin-combobox">
                        <input
                          id="p-index"
                          type="text"
                          className="admin-input"
                          placeholder="Type index (e.g. NP4821) or name..."
                          value={paperIndexSearch}
                          onFocus={() => setPaperDropdownOpen(true)}
                          onBlur={() => setTimeout(() => setPaperDropdownOpen(false), 160)}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPaperIndexSearch(val);
                            setPaperDropdownOpen(true);
                            const exact = students.find(
                              (s) => s.indexNo.toLowerCase() === val.trim().toLowerCase()
                            );
                            setPaperForm((prev) => ({
                              ...prev,
                              indexNo: exact ? exact.indexNo : '',
                            }));
                          }}
                          autoComplete="off"
                          required={!paperForm.indexNo}
                        />
                        {paperDropdownOpen && (
                          <div className="admin-combobox__list" role="listbox">
                            {students
                              .filter((s) => {
                                const q = paperIndexSearch.trim().toLowerCase();
                                if (!q) return true;
                                const label = `${s.indexNo} — ${s.name} (${s.grade})`.toLowerCase();
                                return (
                                  s.indexNo.toLowerCase().includes(q) ||
                                  s.name.toLowerCase().includes(q) ||
                                  label === q
                                );
                              })
                              .map((s) => (
                                <button
                                  key={s.id}
                                  type="button"
                                  className={`admin-combobox__option ${
                                    paperForm.indexNo === s.indexNo
                                      ? 'admin-combobox__option--active'
                                      : ''
                                  }`}
                                  onMouseDown={() => {
                                    setPaperForm((prev) => ({ ...prev, indexNo: s.indexNo }));
                                    setPaperIndexSearch(`${s.indexNo} — ${s.name} (${s.grade})`);
                                    setPaperDropdownOpen(false);
                                  }}
                                >
                                  <span>
                                    <strong>{s.indexNo}</strong> — {s.name}
                                  </span>
                                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                    {s.grade}
                                  </span>
                                </button>
                              ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="admin-field">
                      <label htmlFor="p-title">Paper Title</label>
                      <input
                        id="p-title"
                        type="text"
                        className="admin-input"
                        placeholder="e.g. Paper Class 01"
                        value={paperForm.paperTitle}
                        onChange={(e) =>
                          setPaperForm({ ...paperForm, paperTitle: e.target.value })
                        }
                      />
                    </div>

                    <div className="admin-field">
                      <label htmlFor="p-scored">Marks (Scored / Out Of)</label>
                      <div className="admin-marks-pair">
                        <input
                          id="p-scored"
                          type="number"
                          min="0"
                          step="0.5"
                          className="admin-input"
                          placeholder="e.g. 14"
                          value={paperForm.scoredMarks}
                          onChange={(e) =>
                            setPaperForm({ ...paperForm, scoredMarks: e.target.value })
                          }
                        />
                        <span className="admin-marks-slash">/</span>
                        <input
                          id="p-total"
                          type="number"
                          min="1"
                          step="1"
                          className="admin-input"
                          placeholder="e.g. 20"
                          value={paperForm.totalMarks}
                          onChange={(e) =>
                            setPaperForm({ ...paperForm, totalMarks: e.target.value })
                          }
                          aria-label="Total Marks"
                        />
                      </div>
                      {paperPreviewPct !== null && !Number.isNaN(paperPreviewPct) && (
                        <span className="admin-marks-preview">
                          = {paperPreviewPct}% (out of 100)
                        </span>
                      )}
                    </div>

                    <div className="admin-field">
                      <label>Attendance</label>
                      <div className="admin-toggle-group">
                        <button
                          type="button"
                          className={`admin-toggle-btn ${
                            paperForm.attendance === 'Present' ? 'admin-toggle-btn--ok' : ''
                          }`}
                          onClick={() => setPaperForm({ ...paperForm, attendance: 'Present' })}
                        >
                          Present
                        </button>
                        <button
                          type="button"
                          className={`admin-toggle-btn ${
                            paperForm.attendance === 'Absent' ? 'admin-toggle-btn--warn' : ''
                          }`}
                          onClick={() => setPaperForm({ ...paperForm, attendance: 'Absent' })}
                        >
                          Absent
                        </button>
                      </div>
                    </div>

                    <div className="admin-field">
                      <label>Class Payment</label>
                      <div className="admin-toggle-group">
                        <button
                          type="button"
                          className={`admin-toggle-btn ${
                            paperForm.payment === 'Paid' ? 'admin-toggle-btn--ok' : ''
                          }`}
                          onClick={() => setPaperForm({ ...paperForm, payment: 'Paid' })}
                        >
                          Paid
                        </button>
                        <button
                          type="button"
                          className={`admin-toggle-btn ${
                            paperForm.payment === 'Unpaid' ? 'admin-toggle-btn--warn' : ''
                          }`}
                          onClick={() => setPaperForm({ ...paperForm, payment: 'Unpaid' })}
                        >
                          Unpaid
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="admin-form-actions">
                    <button type="submit" className="admin-btn-primary" disabled={savingPaper}>
                      {savingPaper
                        ? 'Saving...'
                        : editingPaperId
                        ? 'Update Paper Class Entry'
                        : 'Save Paper Class Entry'}
                    </button>
                    {editingPaperId && (
                      <button
                        type="button"
                        className="admin-btn-secondary"
                        onClick={() => {
                          setEditingPaperId(null);
                          setPaperForm((prev) => ({
                            ...INITIAL_PAPER_FORM,
                            indexNo: prev.indexNo,
                          }));
                        }}
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>

            <div className="admin-panel">
              <div className="admin-toolbar">
                <h2 className="admin-panel__title" style={{ marginBottom: 0 }}>
                  Paper Class Records ({filteredPaperRecords.length})
                </h2>
                <div className="admin-toolbar__filters">
                  <input
                    type="text"
                    className="admin-input"
                    style={{ maxWidth: '220px' }}
                    placeholder="Filter by index or name..."
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                  />
                  <select
                    className="admin-select"
                    style={{ maxWidth: '160px' }}
                    value={paperDateFilter}
                    onChange={(e) => setPaperDateFilter(e.target.value)}
                  >
                    <option value="All">All Dates</option>
                    {paperDates.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <select
                    className="admin-select"
                    style={{ maxWidth: '150px' }}
                    value={gradeFilter}
                    onChange={(e) => setGradeFilter(e.target.value)}
                  >
                    <option value="All">All Grades</option>
                    {GRADES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="lpr-table-wrap">
                <table className="lpr-table">
                  <thead>
                    <tr>
                      <th>Index</th>
                      <th>Name</th>
                      <th className="lpr-mark-col">Average Marks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loadingPaper ? (
                      <tr>
                        <td colSpan="3" style={{ textAlign: 'center', padding: '2rem' }}>
                          Loading Paper Class records...
                        </td>
                      </tr>
                    ) : groupedPaperByStudent.length === 0 ? (
                      <tr>
                        <td colSpan="3" style={{ textAlign: 'center', padding: '2rem' }}>
                          No Paper Class records found.
                        </td>
                      </tr>
                    ) : (
                      groupedPaperByStudent.map((group) => {
                        const isOpen = Boolean(expandedPaperStudents[group.indexNo]);
                        const scoredEntries = group.entries.filter(
                          (e) => e.marks !== null && e.marks !== undefined
                        );
                        const avgMark =
                          scoredEntries.length > 0
                            ? (
                                scoredEntries.reduce((sum, e) => sum + e.marks, 0) /
                                scoredEntries.length
                              ).toFixed(1)
                            : null;
                        return (
                          <Fragment key={group.indexNo}>
                            <tr
                              className="expand-row"
                              onClick={() =>
                                setExpandedPaperStudents((prev) => ({
                                  ...prev,
                                  [group.indexNo]: !prev[group.indexNo],
                                }))
                              }
                            >
                              <td>
                                <button
                                  type="button"
                                  className="expand-btn"
                                  aria-expanded={isOpen}
                                  aria-label={`Toggle ${group.name} records`}
                                >
                                  {isOpen ? (
                                    <ChevronDown size={15} />
                                  ) : (
                                    <ChevronRight size={15} />
                                  )}
                                </button>
                                <span className="lpr-index-badge">{group.indexNo}</span>
                              </td>
                              <td>
                                <strong>{group.name}</strong>
                              </td>
                              <td className="lpr-mark-col">
                                {avgMark !== null ? (
                                  <strong>{avgMark}%</strong>
                                ) : (
                                  <span style={{ color: 'var(--text-muted)' }}>—</span>
                                )}
                              </td>
                            </tr>

                            {isOpen && (
                              <tr>
                                <td colSpan="3" className="expand-detail-cell">
                                  <div className="expand-detail-list">
                                    {group.entries.map((r) => (
                                      <div key={r.id} className="expand-detail-item">
                                        <div className="expand-detail-left">
                                          <strong style={{ fontFamily: 'var(--font-mono)' }}>
                                            {r.date}
                                          </strong>
                                          <span>{r.paperTitle}</span>
                                        </div>

                                        <div className="expand-detail-right">
                                          <button
                                            type="button"
                                            className={`admin-status-chip ${
                                              r.attendance === 'Present'
                                                ? 'admin-status-chip--ok'
                                                : 'admin-status-chip--warn'
                                            }`}
                                            onClick={() => handleQuickToggle(r, 'attendance')}
                                            title="Click to toggle Attendance"
                                          >
                                            {r.attendance === 'Present' ? (
                                              <CheckCircle2 size={14} />
                                            ) : (
                                              <XCircle size={14} />
                                            )}
                                            <span>{r.attendance}</span>
                                          </button>

                                          <button
                                            type="button"
                                            className={`admin-status-chip ${
                                              r.payment === 'Paid'
                                                ? 'admin-status-chip--ok'
                                                : 'admin-status-chip--warn'
                                            }`}
                                            onClick={() => handleQuickToggle(r, 'payment')}
                                            title="Click to toggle Payment"
                                          >
                                            {r.payment === 'Paid' ? (
                                              <CheckCircle2 size={14} />
                                            ) : (
                                              <XCircle size={14} />
                                            )}
                                            <span>{r.payment}</span>
                                          </button>

                                          <span style={{ minWidth: '90px', textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
                                            {r.marks !== null && r.marks !== undefined ? (
                                              <strong>
                                                {r.marks}%{' '}
                                                {r.totalMarks && r.totalMarks !== 100
                                                  ? `(${r.scoredMarks}/${r.totalMarks})`
                                                  : ''}
                                              </strong>
                                            ) : (
                                              <span style={{ color: 'var(--text-muted)' }}>—</span>
                                            )}
                                          </span>

                                          <button
                                            type="button"
                                            className="admin-icon-btn"
                                            onClick={() => handleEditPaperRecord(r)}
                                            aria-label={`Edit ${r.date} for ${r.indexNo}`}
                                            title="Edit Entry"
                                          >
                                            <Pencil size={14} />
                                          </button>

                                          <button
                                            type="button"
                                            className="admin-icon-btn admin-icon-btn--danger"
                                            onClick={() => handleDeletePaperRecord(r)}
                                            aria-label={`Delete ${r.date} for ${r.indexNo}`}
                                            title="Delete Entry"
                                          >
                                            <Trash2 size={14} />
                                          </button>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </td>
                              </tr>
                            )}
                          </Fragment>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>

      {studentModalOpen && (
        <div
          className="admin-modal-backdrop"
          onClick={() => setStudentModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={editingStudentId ? 'Edit Student' : 'Add New Student'}
        >
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal__head">
              <h2>{editingStudentId ? 'Edit Student Profile' : 'Add New Student'}</h2>
              <button
                type="button"
                className="admin-modal__close"
                onClick={() => setStudentModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {modalError && <div className="admin-alert admin-alert--error">{modalError}</div>}

            <form onSubmit={handleSaveStudent}>
              <div className="admin-field">
                <label htmlFor="s-index">
                  Index Number {editingStudentId ? '*' : '(Auto-generated NPXXXX)'}
                </label>
                <input
                  id="s-index"
                  type="text"
                  className="admin-input"
                  placeholder="NP1234"
                  value={studentForm.indexNo}
                  onChange={(e) =>
                    setStudentForm({ ...studentForm, indexNo: e.target.value })
                  }
                  readOnly={!editingStudentId}
                  style={
                    !editingStudentId
                      ? {
                          background: 'var(--bg-subtle)',
                          fontFamily: 'var(--font-mono)',
                          fontWeight: 700,
                        }
                      : undefined
                  }
                  required
                />
              </div>

              <div className="admin-field">
                <label htmlFor="s-name">Student Name *</label>
                <input
                  id="s-name"
                  type="text"
                  className="admin-input"
                  placeholder="Student full name"
                  value={studentForm.name}
                  onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                  required
                />
              </div>

              <div className="admin-field">
                <label htmlFor="s-grade">Grade *</label>
                <select
                  id="s-grade"
                  className="admin-select"
                  value={studentForm.grade}
                  onChange={(e) => setStudentForm({ ...studentForm, grade: e.target.value })}
                >
                  {GRADES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-field">
                <label htmlFor="s-inst">Institute</label>
                <select
                  id="s-inst"
                  className="admin-select"
                  value={studentForm.institute}
                  onChange={(e) =>
                    setStudentForm({ ...studentForm, institute: e.target.value })
                  }
                >
                  {INSTITUTES.map((inst) => (
                    <option key={inst} value={inst}>
                      {inst}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-form-actions" style={{ marginTop: '1.25rem' }}>
                <button type="submit" className="admin-btn-primary" disabled={savingStudent}>
                  {savingStudent
                    ? 'Saving...'
                    : editingStudentId
                    ? 'Update Student'
                    : 'Save Student'}
                </button>
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => setStudentModalOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
