import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function AdminLogin() {
  const { adminLogin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const user = await adminLogin(form.email, form.password);
      if (user.role !== 'admin') {
        toast.error('Admin access required');
        return;
      }
      toast.success('Admin welcome');
      navigate('/admin', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-wine px-4">
      <Helmet>
        <title>Admin Login · Colors Events</title>
      </Helmet>
      <form onSubmit={onSubmit} className="w-full max-w-md space-y-4 rounded-3xl bg-cream p-8 shadow-card">
        <h1 className="text-center font-playfair text-3xl text-maroon">Admin panel</h1>
        <input
          type="email"
          required
          placeholder="Admin email"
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
          {busy ? 'Signing in…' : 'Enter'}
        </button>
      </form>
    </div>
  );
}
