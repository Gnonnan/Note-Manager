import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import TeacherClasses from './pages/TeacherClasses';
import TeacherClassDetail from './pages/TeacherClassDetail';
import CenseurDashboard from './pages/CenseurDashboard';
import CenseurCoefficients from './pages/CenseurCoefficients';
import CenseurClasses from './pages/CenseurClasses';
import CenseurStudents from './pages/CenseurStudents';
import CenseurTeachers from './pages/CenseurTeachers';
import Profile from './pages/Profile';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  
  if (loading) return null; // or a spinner
  
  if (!user) return <Navigate to="/login" replace />;
  
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to their default dashboard based on role
    return <Navigate to={user.role === 'censeur' ? '/censeur/dashboard' : '/teacher/classes'} replace />;
  }

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Navigate to="/login" replace />} />
      
      <Route element={<Layout />}>
        {/* Teacher Routes */}
        <Route 
          path="/teacher/classes" 
          element={<ProtectedRoute allowedRoles={['enseignant']}><TeacherClasses /></ProtectedRoute>} 
        />
        <Route 
          path="/teacher/classes/:classId/subjects/:subjectId" 
          element={<ProtectedRoute allowedRoles={['enseignant']}><TeacherClassDetail /></ProtectedRoute>} 
        />
        
        {/* Censeur Routes */}
        <Route 
          path="/censeur/dashboard" 
          element={<ProtectedRoute allowedRoles={['censeur']}><CenseurDashboard /></ProtectedRoute>} 
        />
        <Route 
          path="/censeur/classes" 
          element={<ProtectedRoute allowedRoles={['censeur']}><CenseurClasses /></ProtectedRoute>} 
        />
        <Route 
          path="/censeur/students" 
          element={<ProtectedRoute allowedRoles={['censeur']}><CenseurStudents /></ProtectedRoute>} 
        />
        <Route 
          path="/censeur/teachers" 
          element={<ProtectedRoute allowedRoles={['censeur']}><CenseurTeachers /></ProtectedRoute>} 
        />
        <Route 
          path="/censeur/coefficients" 
          element={<ProtectedRoute allowedRoles={['censeur']}><CenseurCoefficients /></ProtectedRoute>} 
        />
        <Route 
          path="/profile" 
          element={<ProtectedRoute><Profile /></ProtectedRoute>} 
        />
      </Route>
    </Routes>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
