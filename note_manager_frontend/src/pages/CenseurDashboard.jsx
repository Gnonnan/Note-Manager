import React, { useState, useEffect } from 'react';
import api from '../api';

export default function CenseurDashboard() {
  const [stats, setStats] = useState({ classes: 0, students: 0, teachers: 0, grades: 0 });
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notif, setNotif] = useState('');

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [dashRes, rankRes] = await Promise.all([
        api.get('/censeur/dashboard'),
        api.get('/censeur/rankings')
      ]);
      setStats(dashRes.data.stats);
      setRankings(rankRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const showNotif = (msg) => {
    setNotif(msg);
    setTimeout(() => setNotif(''), 3000);
  };

  const handleRecalculate = async () => {
    showNotif('Recalcul en cours...');
    try {
      await api.post('/censeur/recalculate');
      showNotif('Moyennes recalculées avec succès !');
      loadData();
    } catch (e) {
      showNotif('Erreur lors du recalcul');
    }
  };

  const filteredRankings = rankings.filter(r => {
    if (!searchTerm) return true;
    const name = `${r.student?.nom} ${r.student?.prenom}`.toLowerCase();
    return name.includes(searchTerm.toLowerCase());
  });

  if (loading) return <div style={{ textAlign: 'center', padding: '60px' }}>Chargement...</div>;

  return (
    <div className="container" style={{ padding: '24px' }}>
      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-val">{stats.classes}</div>
          <div className="stat-lbl">Classes</div>
        </div>
        <div className="stat-card">
          <div className="stat-val">{stats.students}</div>
          <div className="stat-lbl">Élèves</div>
        </div>
        <div className="stat-card">
          <div className="stat-val">{stats.teachers}</div>
          <div className="stat-lbl">Enseignants</div>
        </div>
        <div className="stat-card">
          <div className="stat-val">{stats.grades}</div>
          <div className="stat-lbl">Notes saisies</div>
        </div>
      </div>

      {/* Action Bar */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap', alignItems: 'center' }}>
        <button className="btn p" onClick={handleRecalculate}>
          Recalculer les moyennes
        </button>
      </div>

      {/* Rankings */}
      <div className="card" style={{ padding: '0' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--g100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <h3 style={{ margin: 0 }}>Palmarès général</h3>
          <input 
            type="text" 
            className="search-input"
            placeholder="Rechercher un élève..." 
            value={searchTerm} 
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Rang</th>
              <th>Élève</th>
              <th>Classe</th>
              <th>Moyenne</th>
            </tr>
          </thead>
          <tbody>
            {filteredRankings.length > 0 ? filteredRankings.map(r => (
              <tr key={r.id}>
                <td><span className="badge-rank">{r.rang}</span></td>
                <td>{r.student?.nom} {r.student?.prenom}</td>
                <td>{r.student?.classe?.nom}</td>
                <td><strong>{r.moyenne}</strong></td>
              </tr>
            )) : <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--g400)', padding: '32px' }}>Aucun résultat</td></tr>}
          </tbody>
        </table>
      </div>

      <div className={`notif ${notif ? 'show' : ''}`}>{notif}</div>
    </div>
  );
}
