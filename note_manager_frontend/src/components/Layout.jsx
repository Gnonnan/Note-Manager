import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Grid, Sliders, LogOut, Moon, Sun, User, BookOpen, Users, GraduationCap } from 'lucide-react';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isDark, setIsDark] = useState(localStorage.getItem('nm-dark') === '1');

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('nm-dark', '1');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('nm-dark', '0');
    }
  }, [isDark]);

  if (!user) return null; // Should be handled by guard

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isCenseur = user.role === 'censeur';
  const navItems = isCenseur
    ? [
        { id: '/censeur/dashboard', label: 'Tableau de bord', icon: Grid },
        { id: '/censeur/classes', label: 'Classes', icon: BookOpen },
        { id: '/censeur/students', label: 'Élèves', icon: Users },
        { id: '/censeur/teachers', label: 'Enseignants', icon: GraduationCap },
        { id: '/censeur/coefficients', label: 'Coefficients', icon: Sliders },
        { id: '/profile', label: 'Mon Profil', icon: User },
      ]
    : [
        { id: '/teacher/classes', label: 'Mes classes', icon: Grid },
        { id: '/profile', label: 'Mon Profil', icon: User },
      ];

  const pageTitle = () => {
    if (location.pathname.includes('censeur/dashboard')) return { t: 'Vue censeur', s: 'Supervision globale' };
    if (location.pathname.includes('censeur/classes')) return { t: 'Classes', s: 'Gestion des classes' };
    if (location.pathname.includes('censeur/students')) return { t: 'Élèves', s: 'Liste des élèves inscrits' };
    if (location.pathname.includes('censeur/teachers')) return { t: 'Enseignants', s: 'Gestion du corps enseignant' };
    if (location.pathname.includes('censeur/coefficients')) return { t: 'Coefficients', s: 'Modifier les pondérations' };
    if (location.pathname.includes('teacher/classes')) return { t: 'Mes classes', s: 'Sélectionnez une classe pour voir les notes' };
    if (location.pathname.includes('profile')) return { t: 'Mon Profil', s: 'Gérer vos identifiants' };
    return { t: 'Tableau de bord', s: 'Année scolaire 2024–2025' };
  };

  const { t, s } = pageTitle();

  return (
    <div className="shell">
      <nav className="sidebar">
        <div className="sb-brand">
          <div className="sb-mark">Note Manager</div>
          <div className="sb-name">Gestion scolaire</div>
        </div>
        <div className="sb-user">
          <div className="sb-role">{isCenseur ? 'Censeur' : 'Enseignant'}</div>
          <div className="sb-uname">{user.nom}</div>
        </div>
        <div className="sb-nav">
          {navItems.map((item) => (
            <div
              key={item.id}
              className={`ni ${location.pathname.startsWith(item.id) ? 'active' : ''}`}
              onClick={() => navigate(item.id)}
            >
              <item.icon size={15} />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
        <div className="sb-bot">
          <button className="logout-btn" onClick={() => setIsDark(!isDark)} style={{ marginBottom: '4px' }}>
            {isDark ? <Sun size={15} /> : <Moon size={15} />}
            <span>{isDark ? 'Mode clair' : 'Mode sombre'}</span>
          </button>
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={15} />
            Déconnexion
          </button>
        </div>
      </nav>

      <main className="main">
        <div className="topbar">
          <div>
            <div className="tb-title">{t}</div>
            <div className="tb-sub">{s}</div>
          </div>
        </div>
        <Outlet />
      </main>
    </div>
  );
}
