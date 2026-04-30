import React, { useState, useEffect } from 'react';
import api from '../api';

export default function Profile() {
  const [user, setUser] = useState({ nom: '', login: '' });
  const [passwords, setPasswords] = useState({ password: '', password_confirmation: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/me');
      setUser({ nom: res.data.nom, login: res.data.login });
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const res = await api.post('/profile', { ...user, ...passwords });
      setMessage(res.data.message);
      setPasswords({ password: '', password_confirmation: '' });
    } catch (err) {
      setMessage(err.response?.data?.message || 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '600px', padding: '40px 20px' }}>
      <h1 style={{ marginBottom: '24px' }}>Mon Profil</h1>
      
      <div className="card" style={{ padding: '32px' }}>
        <form onSubmit={handleSubmit}>
          <div className="fg" style={{ marginBottom: '20px' }}>
            <label>Nom complet</label>
            <input 
              type="text" 
              value={user.nom} 
              onChange={e => setUser({...user, nom: e.target.value})} 
              required
            />
          </div>
          
          <div className="fg" style={{ marginBottom: '20px' }}>
            <label>Identifiant (Login)</label>
            <input 
              type="text" 
              value={user.login} 
              onChange={e => setUser({...user, login: e.target.value})} 
              required
            />
          </div>

          <hr style={{ margin: '32px 0', borderColor: 'var(--g100)' }} />
          
          <p style={{ color: 'var(--g500)', fontSize: '14px', marginBottom: '16px' }}>
            Laissez vide pour ne pas modifier le mot de passe.
          </p>

          <div className="fg" style={{ marginBottom: '20px' }}>
            <label>Nouveau mot de passe</label>
            <input 
              type="password" 
              value={passwords.password} 
              onChange={e => setPasswords({...passwords, password: e.target.value})} 
            />
          </div>

          <div className="fg" style={{ marginBottom: '32px' }}>
            <label>Confirmer le mot de passe</label>
            <input 
              type="password" 
              value={passwords.password_confirmation} 
              onChange={e => setPasswords({...passwords, password_confirmation: e.target.value})} 
            />
          </div>

          {message && (
            <div style={{ 
              padding: '12px', 
              borderRadius: '8px', 
              backgroundColor: message.includes('succès') ? '#ecfdf5' : '#fef2f2',
              color: message.includes('succès') ? '#065f46' : '#991b1b',
              marginBottom: '20px',
              fontSize: '14px'
            }}>
              {message}
            </div>
          )}

          <button type="submit" className="btn p" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Enregistrement...' : 'Mettre à jour mon profil'}
          </button>
        </form>
      </div>
    </div>
  );
}
