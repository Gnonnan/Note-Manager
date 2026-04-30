import React, { useEffect, useState } from 'react';
import api from '../api';

export default function CenseurCoefficients() {
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [loading, setLoading] = useState(true);
  const [notif, setNotif] = useState('');

  const loadData = async () => {
    try {
      const res = await api.get('/censeur/subjects');
      setClasses(res.data);
      if (!selectedClassId && res.data.length > 0) {
        setSelectedClassId(res.data[0].id.toString());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showNotif = (msg) => {
    setNotif(msg);
    setTimeout(() => setNotif(''), 2800);
  };

  const handleCoeffChange = (subId, value) => {
    setClasses(classes.map(c => ({
      ...c,
      subjects: c.subjects.map(s => s.id === subId ? { ...s, tempCoeff: value } : s)
    })));
  };

  const saveCoeff = async (subId, value) => {
    const val = parseFloat(value);
    if (isNaN(val) || val <= 0) {
      showNotif('Coefficient invalide');
      return;
    }
    try {
      await api.post(`/censeur/subjects/${subId}/coefficient`, { coefficient: val });
      showNotif('Coefficient mis à jour');
      // Update real coeff state
      setClasses(classes.map(c => ({
        ...c,
        subjects: c.subjects.map(s => s.id === subId ? { ...s, coefficient: val, tempCoeff: undefined } : s)
      })));
    } catch (err) {
      showNotif('Erreur lors de la mise à jour');
    }
  };

  if (loading) return <div className="page active"><div className="spinner"></div></div>;

  const selectedClass = classes.find(c => c.id.toString() === selectedClassId);

  return (
    <div className="page active">
      <div className="section">
        <div className="sh">
          <div><div className="sh-title">Coefficients par matière</div><div className="sh-sub">Modifier et sauvegarder</div></div>
          <select 
            value={selectedClassId} 
            onChange={e => setSelectedClassId(e.target.value)}
            style={{ padding: '6px 12px', border: '1px solid var(--g200)', borderRadius: 'var(--rsm)', fontSize: '12px', fontFamily: "'Inter', sans-serif", outline: 'none' }}
          >
            {classes.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
          </select>
        </div>
        <table>
          <thead><tr><th>Matière</th><th>Classe</th><th>Coeff. actuel</th><th>Nouveau</th><th></th></tr></thead>
          <tbody>
            {selectedClass && selectedClass.subjects.length > 0 ? selectedClass.subjects.map(sub => (
              <tr key={sub.id}>
                <td><strong style={{ fontWeight: 500 }}>{sub.nom}</strong></td>
                <td>{selectedClass.nom}</td>
                <td><span className="badge blue">{sub.coefficient}</span></td>
                <td>
                  <input 
                    type="number" 
                    min="0.5" max="10" step="0.5" 
                    value={sub.tempCoeff !== undefined ? sub.tempCoeff : sub.coefficient}
                    onChange={(e) => handleCoeffChange(sub.id, e.target.value)}
                    style={{ width: '80px', padding: '5px 10px', border: '1px solid var(--g200)', borderRadius: 'var(--rsm)', fontFamily: "'Inter', sans-serif", fontSize: '13px', outline: 'none' }}
                  />
                </td>
                <td>
                  <button 
                    className="btn p" 
                    style={{ padding: '5px 12px', fontSize: '12px' }} 
                    onClick={() => saveCoeff(sub.id, sub.tempCoeff !== undefined ? sub.tempCoeff : sub.coefficient)}
                  >
                    Sauvegarder
                  </button>
                </td>
              </tr>
            )) : <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--g400)', padding: '32px' }}>Aucune matière</td></tr>}
          </tbody>
        </table>
      </div>
      <div className={`notif ${notif ? 'show' : ''}`}>{notif}</div>
    </div>
  );
}
