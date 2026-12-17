import { Navigate, Outlet } from 'react-router-dom';
import { getAdminAuth, setAdminAuth, initialAdminUserAuth } from '../../data/adminStore';
import { getCurrentUser } from '../../data/userAuthStore';

export default function AdminAuthGuard() {
  const adminAuth = getAdminAuth();
  const currentUser = getCurrentUser();

  // If user is authenticated as admin in userAuthStore but adminAuth is missing, synchronize it
  if (currentUser?.role === 'admin' && !adminAuth) {
    setAdminAuth({
      name: currentUser.name,
      email: currentUser.email || 'admin@udyamvaani.gov.in',
      role: 'Super Administrator',
      department: 'Scheme Verification & Operations Team',
      status: 'Verified Administrator',
      avatar: currentUser.avatar || 'AD',
    });
    return <Outlet />;
  }

  // If adminAuth is present in adminStore
  if (adminAuth) {
    return <Outlet />;
  }

  // If logged in as standard user or not logged in, redirect to login
  return <Navigate to="/login?redirect=/admin" replace />;
}

