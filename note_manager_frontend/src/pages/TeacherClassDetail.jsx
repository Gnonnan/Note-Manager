import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, X } from 'lucide-react';
import api from '../api';

export default function TeacherClassDetail() {
  const { classId, subjectId } = useParams();
  const navigate = useNavigate();
  
  const [students, setStudents] = useState([]);
  const [ranking, setRanking] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('');
  
  // Form state
  const [selectedStudent, setSelectedStudent] = useState('');
  const [gradeType, setGradeType] = useState('interro');
  const [gradeVal, setGradeVal] = useState('');
  const [gradeDate, setGradeDate] = useState(new Date().toISOString().split('T')[0]);
  const [notif, setNotif] = useState('');

  // Modal state
  const [modalStudent, setModalStudent] = useState(null);

  const loadData = async () => {
    try {
      const [studentsRes, rankRes] = await Promise.all([
        api.get(`/teacher/classes/${classId}/subjects/${subjectId}/students`),
        api.get(`/teacher/classes/${classId}/subjects/${subjectId}/ranking`)
      ]);
      setStudents(studentsRes.data);
      setRanking(rankRes.data);
      if (!selectedStudent && studentsRes.data.length > 0) {
        setSelectedStudent(studentsRes.data[0].id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [classId, subjectId]);

  const showNotif = (msg) => {
    setNotif(msg);
    setTimeout(() => setNotif(''), 2800);
  };

  const submitGrade = async () => {
    if (!gradeVal || isNaN(gradeVal) || gradeVal < 0 || gradeVal > 20) {
      showNotif('Note invalide (0–20)');
      return;
    }
    try {
      await api.post('/teacher/grades', {
        student_id: selectedStudent,
        subject_id: subjectId,
        type_note: gradeType,
        valeur: gradeVal,
        date: gradeDate
      });
      showNotif('Note enregistrée');
      setGradeVal('');
      loadData();
    } catch (err) {
      showNotif(err.response?.data?.message || 'Erreur');
    }
  };

  const deleteGrade = async (id) => {
    if (confirm('Supprimer cette note ?')) {
      try {
        await api.delete(`/teacher/grades/${id}`);
        showNotif('Note supprimée');
        loadData();
      } catch (e) {
        showNotif('Erreur');
      }
    }
  };

  if (loading) return <div className="page active"><div className="spinner"></div></div>;

  const allGrades = students.flatMap(s => s.grades.map(g => ({ ...g, student: s })));
  const recentGrades = [...allGrades].sort((a, b) => b.id - a.id).slice(0, 6);
  
  let filteredGrades = allGrades;
  if (typeFilter) {
    filteredGrades = filteredGrades.filter(g => g.type_note === typeFilter);
  }

  const nbNotes = allGrades.length;
  const nbStudents = students.length;
  const nbNoted = new Set(allGrades.map(g => g.student_id)).size;
  const avgClass = nbNotes > 0 ? (allGrades.reduce((sum, g) => sum + parseFloat(g.valeur), 0) / nbNotes).toFixed(2) : '—';

  return (
    <div className="page active">
      <button className="back-btn" onClick={() => navigate('/teacher/classes')}>
        <ChevronLeft size={14} /> Retour à mes classes
      </button>

      <div className="stats-row">
        <div className="scard"><div className="scard-lbl">Élèves</div><div className="scard-val">{nbStudents}</div><div className="scard-sub">dans la classe</div></div>
        <div className="scard"><div className="scard-lbl">Notés</div><div className="scard-val">{nbNoted}</div><div className="scard-sub up">{nbStudents ? Math.round(nbNoted/nbStudents*100) : 0}% couverts</div></div>
        <div className="scard"><div className="scard-lbl">Notes saisies</div><div className="scard-val">{nbNotes}</div><div className="scard-sub">interros + devoirs</div></div>
        <div className="scard"><div className="scard-lbl">Moy. classe</div><div className="scard-val">{avgClass}</div><div className="scard-sub">/20</div></div>
      </div>

      <div className="two-col">
        <div className="section">
          <div className="sh"><div className="sh-title">Nouvelle note</div><div className="sh-sub">Interro ou devoir</div></div>
          <div style={{ padding: '18px 22px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div className="fg">
              <label>Élève</label>
              <select value={selectedStudent} onChange={e => setSelectedStudent(e.target.value)}>
                {students.map(s => <option key={s.id} value={s.id}>{s.nom} {s.prenom}</option>)}
              </select>
            </div>
            <div className="fg">
              <label>Type</label>
              <select value={gradeType} onChange={e => setGradeType(e.target.value)}>
                <option value="interro">Interrogation</option>
                <option value="devoir">Devoir</option>
              </select>
            </div>
            <div className="fg"><label>Note (0–20)</label><input type="number" min="0" max="20" step="0.25" placeholder="ex: 14.5" value={gradeVal} onChange={e => setGradeVal(e.target.value)} /></div>
            <div className="fg"><label>Date</label><input type="date" value={gradeDate} onChange={e => setGradeDate(e.target.value)} /></div>
          </div>
          <div style={{ padding: '12px 22px 18px', display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <button className="btn p" onClick={submitGrade}>Enregistrer</button>
          </div>
        </div>
        <div className="section">
          <div className="sh"><div className="sh-title">Notes récentes</div></div>
          <table>
            <thead><tr><th>Élève</th><th>Type</th><th>Note</th><th>Date</th></tr></thead>
            <tbody>
              {recentGrades.length > 0 ? recentGrades.map(g => (
                <tr key={g.id}>
                  <td>{g.student.nom} {g.student.prenom}</td>
                  <td><span className={`badge ${g.type_note === 'devoir' ? 'blue' : 'gray'}`}>{g.type_note}</span></td>
                  <td><span className={`gp ${g.valeur >= 14 ? 'ex' : g.valeur >= 10 ? 'gd' : g.valeur >= 7 ? 'av' : 'pr'}`}>{parseFloat(g.valeur).toFixed(2)}</span></td>
                  <td style={{ color: 'var(--g400)', fontSize: '12px' }}>{g.date}</td>
                </tr>
              )) : <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--g400)', padding: '24px', fontSize: '13px' }}>Aucune note</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="section">
        <div className="sh">
          <div><div className="sh-title">Toutes les notes</div></div>
        </div>
        <div className="frow">
          <span style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.07em', color: 'var(--g400)' }}>Type :</span>
          <span className={`chip ${typeFilter === '' ? 'active' : ''}`} onClick={() => setTypeFilter('')}>Tous</span>
          <span className={`chip ${typeFilter === 'interro' ? 'active' : ''}`} onClick={() => setTypeFilter('interro')}>Interrogations</span>
          <span className={`chip ${typeFilter === 'devoir' ? 'active' : ''}`} onClick={() => setTypeFilter('devoir')}>Devoirs</span>
        </div>
        <table>
          <thead><tr><th>Élève</th><th>Type</th><th>Note</th><th>Date</th><th></th></tr></thead>
          <tbody>
            {filteredGrades.length > 0 ? filteredGrades.map(g => (
              <tr key={g.id}>
                <td>{g.student.nom} {g.student.prenom}</td>
                <td><span className={`badge ${g.type_note === 'devoir' ? 'blue' : 'gray'}`}>{g.type_note}</span></td>
                <td><span className={`gp ${g.valeur >= 14 ? 'ex' : g.valeur >= 10 ? 'gd' : g.valeur >= 7 ? 'av' : 'pr'}`}>{parseFloat(g.valeur).toFixed(2)}/20</span></td>
                <td style={{ color: 'var(--g400)', fontSize: '12px' }}>{g.date}</td>
                <td><button className="btn" style={{ padding: '3px 8px', fontSize: '11px' }} onClick={() => deleteGrade(g.id)}>✕</button></td>
              </tr>
            )) : <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--g400)', padding: '24px', fontSize: '13px' }}>Aucune note</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="section">
        <div className="sh"><div className="sh-title">Moyennes & classement</div><div className="sh-sub">Moyenne de la classe basée sur la matière uniquement</div></div>
        <table>
          <thead><tr><th>Rang</th><th>Élève</th><th>Moy. matière</th><th>Devoirs</th><th>Interros</th><th>Statut</th><th></th></tr></thead>
          <tbody>
            {ranking.length > 0 ? ranking.map(r => (
              <tr key={r.id}>
                <td><span className={`rank-n ${r.rang <= 3 ? 'top' : ''}`}>{r.rang}</span></td>
                <td><strong style={{ fontWeight: 500 }}>{r.nom}</strong> {r.prenom}</td>
                <td>
                  <strong style={{ fontWeight: 500, fontSize: '15px' }}>{r.average.toFixed(2)}</strong><span style={{ fontSize: '11px', color: 'var(--g400)' }}>/20</span>
                </td>
                <td><span className={`badge ${r.devoirs_count >= 2 ? 'amber' : 'gray'}`}>{r.devoirs_count}/2</span></td>
                <td><span className="badge gray">{r.interros_count}</span></td>
                <td>{r.average >= 10 ? <span className="badge green">Admis</span> : <span className="badge red">Insuffisant</span>}</td>
                <td><button className="btn" onClick={() => setModalStudent(students.find(s => s.id === r.id))}>Détail →</button></td>
              </tr>
            )) : <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--g400)', padding: '32px', fontSize: '13px' }}>Aucune note saisie pour cette matière</td></tr>}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      <div className={`modal-bg ${modalStudent ? 'open' : ''}`} onClick={(e) => e.target.className.includes('modal-bg') && setModalStudent(null)}>
        {modalStudent && (
          <div className="modal">
            <div className="modal-hd">
              <span className="modal-hd-title">{modalStudent.nom} {modalStudent.prenom}</span>
              <button className="modal-x" onClick={() => setModalStudent(null)}><X size={20}/></button>
            </div>
            <div className="modal-bd">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
                <div style={{ background: 'var(--g50)', borderRadius: 'var(--rsm)', padding: '14px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.07em', color: 'var(--g400)', marginBottom: '8px' }}>Interrogations</div>
                  {modalStudent.grades.filter(g => g.type_note === 'interro').map(g => (
                    <div key={g.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--g200)', fontSize: '13px' }}>
                      <span style={{ color: 'var(--g600)' }}>{g.date}</span>
                      <span className={`gp ${g.valeur >= 14 ? 'ex' : g.valeur >= 10 ? 'gd' : g.valeur >= 7 ? 'av' : 'pr'}`}>{parseFloat(g.valeur).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div style={{ background: 'var(--g50)', borderRadius: 'var(--rsm)', padding: '14px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.07em', color: 'var(--g400)', marginBottom: '8px' }}>Devoirs</div>
                  {modalStudent.grades.filter(g => g.type_note === 'devoir').map(g => (
                    <div key={g.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--g200)', fontSize: '13px' }}>
                      <span style={{ color: 'var(--g600)' }}>{g.date}</span>
                      <span className={`gp ${g.valeur >= 14 ? 'ex' : g.valeur >= 10 ? 'gd' : g.valeur >= 7 ? 'av' : 'pr'}`}>{parseFloat(g.valeur).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className={`notif ${notif ? 'show' : ''}`}>{notif}</div>
    </div>
  );
}
