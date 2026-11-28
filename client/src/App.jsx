import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Spinner from './components/Spinner';
import { useAuth } from './context/AuthContext';

const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const Placeholder = lazy(() => import('./pages/Placeholder'));

function GuestOnly({ children }) {
  const { user, ready } = useAuth();
  if (!ready) return <Spinner />;
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />;
  return children;
}

export default function App() {
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route
          path="/login"
          element={
            <GuestOnly>
              <Login />
            </GuestOnly>
          }
        />
        <Route
          path="/signup"
          element={
            <GuestOnly>
              <Signup />
            </GuestOnly>
          }
        />
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<Placeholder title="Home" />} />
          <Route path="/venues" element={<Placeholder title="Venues" />} />
          <Route path="/venues/hotel" element={<Placeholder title="Hotels" />} />
          <Route path="/venues/fort-heritage-resort" element={<Placeholder title="Fort / Heritage / Resort" />} />
          <Route path="/venues/:slug" element={<Placeholder title="Venue" />} />
          <Route path="/compare" element={<Placeholder title="Compare" />} />
          <Route path="/vendors/photographer" element={<Placeholder title="Photographers" />} />
          <Route path="/vendors/wedding-favor" element={<Placeholder title="Wedding Favors" />} />
          <Route path="/vendors/:slug" element={<Placeholder title="Vendor" />} />
          <Route path="/join-network" element={<Placeholder title="Join the Network" />} />
          <Route path="/contact" element={<Placeholder title="Contact" />} />
          <Route path="/wishlist" element={<Placeholder title="Wishlist" />} />
          <Route path="/account" element={<Placeholder title="Account" />} />
          <Route path="/about" element={<Placeholder title="About" />} />
          <Route path="/privacy" element={<Placeholder title="Privacy" />} />
          <Route path="/terms" element={<Placeholder title="Terms" />} />
          <Route path="*" element={<Placeholder title="Page not found" />} />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedRoute admin>
              <Placeholder title="Admin dashboard" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute admin>
              <Placeholder title="Admin" />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Suspense>
  );
}
