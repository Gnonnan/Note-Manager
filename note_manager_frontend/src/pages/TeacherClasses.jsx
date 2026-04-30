import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function TeacherClasses() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/teacher/classes')
      .then(res => setClasses(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page active"><div className="spinner"></div></div>;

  const totalClasses = new Set(classes.map(c => c.class_id)).size;
  const totalSubjects = new Set(classes.map(c => c.subject_id)).size;
  const totalGrades = classes.reduce((sum, c) => sum + c.grades_count, 0);
  const totalStudents = classes.reduce((sum, c) => sum + c.students_count, 0);

  return (
    <div className="page active">
      <div className="stats-row">
        <div className="scard"><div className="scard-lbl">Mes classes</div><div className="scard-val">{totalClasses}</div><div className="scard-sub">assignées</div></div>
        <div className="scard"><div className="scard-lbl">Matière(s)</div><div className="scard-val">{totalSubjects}</div><div className="scard-sub up">enseignée(s)</div></div>
        <div className="scard"><div className="scard-lbl">Notes saisies</div><div className="scard-val">{totalGrades}</div><div className="scard-sub">ce trimestre</div></div>
        <div className="scard"><div className="scard-lbl">Élèves total</div><div className="scard-val">{totalStudents}</div><div className="scard-sub">dans mes classes</div></div>
      </div>
      <div className="section">
        <div className="sh">
          <div><div className="sh-title">Mes classes</div><div className="sh-sub">Cliquez sur une classe pour accéder aux notes</div></div>
        </div>
        <div style={{ padding: '22px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '14px' }}>
          {classes.map(cls => (
            <div 
              key={`${cls.class_id}-${cls.subject_id}`} 
              className="class-card"
              onClick={() => navigate(`/teacher/classes/${cls.class_id}/subjects/${cls.subject_id}`)}
            >
              <div className="class-card-name">{cls.class_name}</div>
              <div className="class-card-sub">{cls.subject_name} · coeff {cls.subject_coeff}</div>
              <div className="class-card-meta">
                <span className="badge gray">{cls.class_cycle}</span>
                <span className={`badge ${cls.grades_count > 0 ? 'blue' : 'gray'}`}>{cls.students_count} élèves</span>
              </div>
              <div style={{ marginTop: '6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '11px', color: 'var(--g400)' }}>{cls.grades_count} note(s) saisie(s)</span>
                {cls.average ? (
                  <span style={{ fontSize: '13px', fontWeight: 500 }}>{cls.average}/20</span>
                ) : (
                  <span style={{ fontSize: '12px', color: 'var(--g400)' }}>—</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
