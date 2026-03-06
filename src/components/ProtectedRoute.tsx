import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
  allowedRoles?: ('admin' | 'monitor' | 'professor' | 'familia')[];
}

export function ProtectedRoute({ children, requireAdmin = false, allowedRoles }: ProtectedRouteProps) {
  const { user, loading, isAdmin, isMonitor, isProfessor } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-hero-gradient">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-gold mx-auto mb-4" />
          <p className="text-secondary-foreground font-serif">Verificando credenciais...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Verificar admin legado
  if (requireAdmin && !isAdmin) {
    console.warn('[ProtectedRoute] Acesso negado: Admin requerido.');
    return <Navigate to="/dashboard" replace />;
  }

  // Verificar papéis específicos
  if (allowedRoles) {
    const userRoles = [];
    if (isAdmin) userRoles.push('admin');
    if (isMonitor) userRoles.push('monitor');
    if (isProfessor) userRoles.push('professor');
    // familia logic here if implemented

    const hasPermission = allowedRoles.some(role => userRoles.includes(role));

    if (!hasPermission) {
      console.warn(`[ProtectedRoute] Acesso negado. Papéis permitidos: ${allowedRoles.join(', ')}`);

      // Redirecionamento inteligente baseado no papel do usuário
      if (isProfessor) return <Navigate to="/dashboard-professor" replace />;
      if (isAdmin || isMonitor) return <Navigate to="/dashboard" replace />;

      return <Navigate to="/login" replace />;
    }
  }

  return <>{children}</>;
}
