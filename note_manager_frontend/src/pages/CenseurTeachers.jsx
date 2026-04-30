import React, { useState, useEffect } from 'react';
import api from '../api';
import { Plus, Trash2, AlertCircle, UserPlus } from 'lucide-react';

export default function CenseurTeachers() {
  const [teachers, setTeachers] = useState([]);
  const [classesByCycle, setClassesByCycle] = useState({});
  const [loading, setLoading] = useState(true);
  const [notif, setNotif] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(null); // teacher object or null

  // Forms
  const [newTeacher, setNewTeacher] = useState({ nom: '', login: '', password: '' });
  const [assignment, setAssignment] = useState({ user_id: '', classe_id: '', subject_nom: '' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [tRes, dRes] = await Promise.all([
        api.get('/censeur/all-teachers'),
        api.get('/censeur/dashboard')
      ]);
      setTeachers(tRes.data);
      setClassesByCycle(dRes.data.classesByCycle || {});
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
      await api.post('/censeur/teachers', newTeacher);
      showNotif('Enseignant créé avec succès');
      setShowCreateModal(false);
      setNewTeacher({ nom: '', login: '', password: '' });
      loadData();
    } catch (e) {
      showNotif(e.response?.data?.message || 'Erreur lors de la création');
    }
  };

  const handleDelete = async () => {
    if (!showDeleteModal) return;
    try {
      await api.delete(`/censeur/teachers/${showDeleteModal.id}`);
      showNotif('Enseignant supprimé');
      setShowDeleteModal(null);
      loadData();
    } catch (e) {
      showNotif('Erreur lors de la suppression');
    }
  };

  const handleAssign = async () => {
    try {
      await api.post('/censeur/assign', assignment);
      showNotif('Assignation réussie');
      setShowAssignModal(null);
      setAssignment({ user_id: '', classe_id: '', subject_nom: '' });
      loadData();
    } catch (e) {
      showNotif(e.response?.data?.message || 'Erreur lors de l\'assignation');
    }
  };

  const allClasses = Object.values(classesByCycle).flat();

  const filtered = teachers.filter(t => {
    if (!searchTerm) return true;
    return t.nom.toLowerCase().includes(searchTerm.toLowerCase());
  });

  if (loading) return <div style={{ textAlign: 'center', padding: '60px' }}>Chargement...</div>;

  return (
    <div className="container" style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <h2 style={{ margin: 0 }}>Gestion des enseignants</h2>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <input 
            type="text" 
            className="search-input"
            placeholder="Rechercher..." 
            value={searchTerm} 
            onChange={e => setSearchTerm(e.target.value)}
          />
          <button className="btn p" onClick={() => setShowCreateModal(true)}>
            <Plus size={16} /> Nouvel enseignant
          </button>
        </div>
      </div>

      {/* Teachers Table */}
      <div className="card" style={{ padding: '0' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Enseignant</th>
              <th>Identifiant</th>
              <th>Affectations</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length > 0 ? filtered.map(t => (
              <tr key={t.id}>
                <td style={{ fontWeight: 500 }}>{t.nom}</td>
                <td style={{ color: 'var(--g500)' }}>{t.login}</td>
                <td>
                  {t.subjects?.length > 0 ? t.subjects.map(s => (
                    <span key={s.id} style={{ 
                      display: 'inline-block', padding: '3px 8px', borderRadius: '6px', 
                      background: 'var(--g50)', color: 'var(--g600)', fontSize: '11px', 
                      fontWeight: 600, marginRight: '4px', marginBottom: '2px' 
                    }}>
                      {s.nom} ({s.classe?.nom})
                    </span>
                  )) : (
                    <span style={{ color: 'var(--g300)', fontSize: '13px' }}>Aucune affectation</span>
                  )}
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                    <button 
                      className="btn" 
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                      onClick={() => {
                        setAssignment({ user_id: t.id, classe_id: '', subject_nom: '' });
                        setShowAssignModal(t);
                      }}
                    >
                      <UserPlus size={14} /> Assigner
                    </button>
                    <button 
                      onClick={() => setShowDeleteModal({ id: t.id, name: t.nom })}
                      style={{ padding: '6px', border: 'none', background: 'transparent', color: 'var(--g300)', cursor: 'pointer', borderRadius: '6px' }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.color = '#dc2626'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--g300)'; }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', color: 'var(--g400)', padding: '40px' }}>
                  {searchTerm ? 'Aucun enseignant trouvé.' : 'Aucun enseignant enregistré.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: '16px', fontSize: '13px', color: 'var(--g400)' }}>
        {filtered.length} enseignant{filtered.length > 1 ? 's' : ''}
      </div>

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
              <p style={{ marginBottom: '12px' }}>Êtes-vous sûr de vouloir supprimer l'enseignant <strong>{showDeleteModal.name}</strong> ?</p>
              <p style={{ color: '#991b1b', fontSize: '14px', fontWeight: '500', padding: '12px', background: '#fef2f2', borderRadius: '8px' }}>
                ⚠️ Cette action est irréversible. Toutes les affectations de cet enseignant seront perdues.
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

      {/* Create Teacher Modal */}
      <div className={`modal-bg ${showCreateModal ? 'open' : ''}`} onClick={(e) => e.target.className.includes('modal-bg') && setShowCreateModal(false)}>
        <div className="modal">
          <div className="modal-hd">
            <span className="modal-hd-title">Créer un enseignant</span>
            <button className="modal-x" onClick={() => setShowCreateModal(false)}>×</button>
          </div>
          <div className="modal-bd">
            <div className="fg" style={{ marginBottom: '14px' }}>
              <label>Nom complet</label>
              <input type="text" placeholder="ex: Jean Dupuis" value={newTeacher.nom} onChange={e => setNewTeacher({...newTeacher, nom: e.target.value})} />
            </div>
            <div className="fg" style={{ marginBottom: '14px' }}>
              <label>Identifiant de connexion</label>
              <input type="text" placeholder="ex: j.dupuis" value={newTeacher.login} onChange={e => setNewTeacher({...newTeacher, login: e.target.value})} />
            </div>
            <div className="fg">
              <label>Mot de passe</label>
              <input type="password" placeholder="Min. 6 caractères" value={newTeacher.password} onChange={e => setNewTeacher({...newTeacher, password: e.target.value})} />
            </div>
          </div>
          <div className="modal-ft">
            <button className="btn" onClick={() => setShowCreateModal(false)}>Annuler</button>
            <button className="btn p" onClick={handleCreate}>Créer</button>
          </div>
        </div>
      </div>

      {/* Assign Teacher Modal */}
      {showAssignModal && (
        <div className="modal-bg open" onClick={(e) => e.target.className.includes('modal-bg') && setShowAssignModal(null)}>
          <div className="modal">
            <div className="modal-hd">
              <span className="modal-hd-title">Assigner {showAssignModal.nom}</span>
              <button className="modal-x" onClick={() => setShowAssignModal(null)}>×</button>
            </div>
            <div className="modal-bd">
              <div className="fg" style={{ marginBottom: '14px' }}>
                <label>Classe</label>
                <select value={assignment.classe_id} onChange={e => setAssignment({...assignment, classe_id: e.target.value})}>
                  <option value="">Sélectionner une classe...</option>
                  {allClasses.map(c => <option key={c.id} value={c.id}>{c.nom} ({c.cycle})</option>)}
                </select>
              </div>
              <div className="fg">
                <label>Matière</label>
                <input type="text" placeholder="ex: Mathématiques" value={assignment.subject_nom} onChange={e => setAssignment({...assignment, subject_nom: e.target.value})} />
              </div>
            </div>
            <div className="modal-ft">
              <button className="btn" onClick={() => setShowAssignModal(null)}>Annuler</button>
              <button className="btn p" onClick={handleAssign}>Assigner</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
