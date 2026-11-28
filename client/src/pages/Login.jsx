import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back');
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-blush px-4">
      <Helmet>
        <title>Login · Colors Events</title>
      </Helmet>
      <div className="w-full max-w-md rounded-3xl bg-cream p-8 shadow-card">
        <p className="text-center text-xs tracking-[0.25em] text-gold">PLAN • CHERISH</p>
        <h1 className="mt-2 text-center font-playfair text-3xl text-maroon">Colors Events</h1>
        <p className="mt-2 text-center text-sm text-wine/70">Sign in to browse Rajasthan venues.</p>
        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <input
            type="email"
            required
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button className="btn-primary w-full" disabled={busy}>
            {busy ? 'Signing in…' : 'Login'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm">
          New here?{' '}
          <Link className="text-maroon underline" to="/signup">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
