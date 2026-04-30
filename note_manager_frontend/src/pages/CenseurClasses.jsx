import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { Plus, Trash2, AlertCircle, ChevronRight } from 'lucide-react';

export default function CenseurClasses() {
  const [classesByCycle, setClassesByCycle] = useState({});
  const [loading, setLoading] = useState(true);
  const [notif, setNotif] = useState('');
  const navigate = useNavigate();

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(null);

  // Form
  const [newClass, setNewClass] = useState({ nom: '', niveau: '', cycle: 'Collège' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/censeur/dashboard');
      setClassesByCycle(res.data.classesByCycle || {});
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

  const handleCreate = async () => {
    try {
      await api.post('/censeur/classes', newClass);
      showNotif('Classe créée avec succès');
      setShowCreateModal(false);
      setNewClass({ nom: '', niveau: '', cycle: 'Collège' });
      loadData();
    } catch (e) {
      showNotif(e.response?.data?.message || 'Erreur lors de la création');
    }
  };

  const handleDelete = async () => {
    if (!showDeleteModal) return;
    try {
      await api.delete(`/censeur/classes/${showDeleteModal.id}`);
      showNotif('Classe supprimée');
      setShowDeleteModal(null);
      loadData();
    } catch (e) {
      showNotif('Erreur lors de la suppression');
    }
  };

  const viewDetails = async (cls) => {
    try {
      const res = await api.get(`/censeur/classes/${cls.id}/details`);
      setShowDetailsModal(res.data);
    } catch (e) {
      showNotif('Erreur de chargement des détails');
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '60px' }}>Chargement...</div>;

  return (
    <div className="container" style={{ padding: '24px' }}>
      {/* Action Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ margin: 0 }}>Gestion des classes</h2>
        <button className="btn p" onClick={() => setShowCreateModal(true)}>
          <Plus size={16} /> Nouvelle classe
        </button>
      </div>

      {/* Classes grouped by cycle */}
      {Object.keys(classesByCycle).length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px', color: 'var(--g400)' }}>
          Aucune classe enregistrée. Cliquez sur "Nouvelle classe" pour en créer une.
        </div>
      ) : (
        Object.entries(classesByCycle).map(([cycle, classes]) => (
          <div key={cycle} style={{ marginBottom: '32px' }}>
            <h3 style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--g400)', marginBottom: '12px' }}>
              {cycle} — {classes.length} classe{classes.length > 1 ? 's' : ''}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
              {classes.map(cls => (
                <div key={cls.id} className="card" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', transition: 'transform 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'none'}
                >
                  <div style={{ flex: 1 }} onClick={() => viewDetails(cls)}>
                    <div style={{ fontWeight: 600, color: 'var(--g900)' }}>{cls.nom}</div>
                    <div style={{ fontSize: '12px', color: 'var(--g400)', marginTop: '2px' }}>{cls.niveau}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <ChevronRight size={16} style={{ color: 'var(--g300)', cursor: 'pointer' }} onClick={() => viewDetails(cls)} />
                    <button 
                      onClick={(e) => { e.stopPropagation(); setShowDeleteModal({ id: cls.id, name: cls.nom }); }}
                      style={{ padding: '6px', border: 'none', background: 'transparent', color: 'var(--g300)', cursor: 'pointer', borderRadius: '6px' }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.color = '#dc2626'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--g300)'; }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      {/* Notifications */}
      <div className={`notif ${notif ? 'show' : ''}`}>{notif}</div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal-bg open" onClick={(e) => e.target.className.includes('modal-bg') && setShowDeleteModal(null)}>
          <div className="modal" style={{ maxWidth: '420px' }}>
            <div className="modal-hd" style={{ backgroundColor: '#fef2f2', borderBottom: 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#991b1b' }}>
                <AlertCircle size={20} />
                <span style={{ fontWeight: 'bold' }}>Confirmer la suppression</span>
              </div>
            </div>
            <div className="modal-bd" style={{ padding: '24px' }}>
              <p style={{ marginBottom: '12px' }}>Êtes-vous sûr de vouloir supprimer la classe <strong>{showDeleteModal.name}</strong> ?</p>
              <p style={{ color: '#991b1b', fontSize: '14px', fontWeight: '500', padding: '12px', background: '#fef2f2', borderRadius: '8px' }}>
                ⚠️ Cette action est irréversible. Tous les élèves et données associées seront perdus.
              </p>
            </div>
            <div className="modal-ft" style={{ borderTop: 'none' }}>
              <button className="btn" onClick={() => setShowDeleteModal(null)}>Annuler</button>
              <button className="btn" style={{ backgroundColor: '#dc2626', color: 'white' }} onClick={handleDelete}>
                Supprimer définitivement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Class Details Modal */}
      {showDetailsModal && (
        <div className="modal-bg open" onClick={(e) => e.target.className.includes('modal-bg') && setShowDetailsModal(null)}>
          <div className="modal" style={{ maxWidth: '900px', width: '90%' }}>
            <div className="modal-hd">
              <span className="modal-hd-title">Classe : {showDetailsModal.nom}</span>
              <button className="modal-x" onClick={() => setShowDetailsModal(null)}>×</button>
            </div>
            <div className="modal-bd" style={{ overflowX: 'auto', padding: '0' }}>
              {showDetailsModal.students?.length > 0 ? (
                <table className="table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Élève</th>
                      {showDetailsModal.subjects?.map(s => <th key={s.id}>{s.nom}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {showDetailsModal.students.map((st, i) => (
                      <tr key={st.id}>
                        <td>{i + 1}</td>
                        <td>{st.nom} {st.prenom}</td>
                        {showDetailsModal.subjects?.map(sub => (
                          <td key={sub.id} style={{ textAlign: 'center' }}>{st.averages?.[sub.id] ?? '-'}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--g400)' }}>
                  Aucun élève dans cette classe.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Class Modal */}
      <div className={`modal-bg ${showCreateModal ? 'open' : ''}`} onClick={(e) => e.target.className.includes('modal-bg') && setShowCreateModal(false)}>
        <div className="modal">
          <div className="modal-hd">
            <span className="modal-hd-title">Créer une nouvelle classe</span>
            <button className="modal-x" onClick={() => setShowCreateModal(false)}>×</button>
          </div>
          <div className="modal-bd">
            <div className="fg" style={{ marginBottom: '14px' }}>
              <label>Nom de la classe</label>
              <input type="text" placeholder="ex: 3ème A" value={newClass.nom} onChange={e => setNewClass({...newClass, nom: e.target.value})} />
            </div>
            <div className="fg" style={{ marginBottom: '14px' }}>
              <label>Niveau</label>
              <input type="text" placeholder="ex: 3ème" value={newClass.niveau} onChange={e => setNewClass({...newClass, niveau: e.target.value})} />
            </div>
            <div className="fg">
              <label>Cycle</label>
              <select value={newClass.cycle} onChange={e => setNewClass({...newClass, cycle: e.target.value})}>
                <option value="Primaire">Primaire</option>
                <option value="Collège">Collège</option>
                <option value="Lycée">Lycée</option>
              </select>
            </div>
          </div>
          <div className="modal-ft">
            <button className="btn" onClick={() => setShowCreateModal(false)}>Annuler</button>
            <button className="btn p" onClick={handleCreate}>Créer</button>
          </div>
        </div>
      </div>
    </div>
  );
}
