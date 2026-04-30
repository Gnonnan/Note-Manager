import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('password');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      setError('');
      const user = await login(loginId, password);
      if (user.role === 'censeur') {
        navigate('/censeur/dashboard');
      } else {
        navigate('/teacher/classes');
      }
    } catch (err) {
      setError('Identifiants incorrects.');
    }
  };



  return (
    <div id="login-wrap">
      <div className="lcard">
        <div className="llogo">Note Manager</div>
        <h1 className="ltitle">Connexion</h1>
        <p className="lsub">Accédez à votre espace de gestion.</p>
        
        {error && <div style={{ color: 'var(--red)', marginBottom: '10px', fontSize: '13px' }}>{error}</div>}


        <div className="lfield">
          <label>Identifiant</label>
          <input 
            type="text" 
            placeholder="ex: p.gandji" 
            value={loginId} 
            onChange={e => setLoginId(e.target.value)} 
          />
        </div>
        <div className="lfield">
          <label>Mot de passe</label>
          <input 
            type="password" 
            placeholder="••••••••" 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
          />
        </div>
        <button className="lbtn" onClick={handleLogin}>Se connecter</button>
      </div>
    </div>
  );
}
