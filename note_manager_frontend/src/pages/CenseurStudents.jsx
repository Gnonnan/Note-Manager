import React, { useState, useEffect } from 'react';
import api from '../api';

export default function CenseurStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/censeur/students');
      setStudents(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filtered = students.filter(s => {
    if (!searchTerm) return true;
    const name = `${s.nom} ${s.prenom}`.toLowerCase();
    return name.includes(searchTerm.toLowerCase());
  });

  if (loading) return <div style={{ textAlign: 'center', padding: '60px' }}>Chargement...</div>;

  return (
    <div className="container" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <h2 style={{ margin: 0 }}>Liste des élèves</h2>
        <input 
          type="text" 
          className="search-input"
          placeholder="Rechercher un élève..." 
          value={searchTerm} 
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="card" style={{ padding: '0' }}>
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Nom</th>
              <th>Prénom</th>
              <th>Classe</th>
              <th>Cycle</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length > 0 ? filtered.map((s, i) => (
              <tr key={s.id}>
                <td>{i + 1}</td>
                <td>{s.nom}</td>
                <td>{s.prenom}</td>
                <td>{s.classe?.nom || '-'}</td>
                <td>{s.classe?.cycle || '-'}</td>
              </tr>
            )) : (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', color: 'var(--g400)', padding: '40px' }}>
                  {searchTerm ? 'Aucun élève trouvé.' : 'Aucun élève enregistré.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: '16px', fontSize: '13px', color: 'var(--g400)' }}>
        {filtered.length} élève{filtered.length > 1 ? 's' : ''} {searchTerm ? 'trouvé' + (filtered.length > 1 ? 's' : '') : 'au total'}
      </div>
    </div>
  );
}
