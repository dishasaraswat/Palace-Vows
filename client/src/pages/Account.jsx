import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';

export default function Account() {
  const { user, persist } = useAuth();
  const { venues, vendors } = useWishlist();
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '', email: user?.email || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [enquiries, setEnquiries] = useState([]);

  useEffect(() => {
    api.get('/enquiries/mine').then((r) => setEnquiries(r.data)).catch(() => {});
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/auth/profile', profile);
      persist(localStorage.getItem('ce_token'), data);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const savePw = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/password', pw);
      toast.success('Password changed');
      setPw({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not change password');
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Helmet>
        <title>Account · Colors Events</title>
      </Helmet>
      <h1 className="font-playfair text-4xl text-maroon">Your account</h1>
      <form onSubmit={saveProfile} className="mt-8 grid gap-3 md:grid-cols-2">
        <input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
        <input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
        <input className="md:col-span-2" type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
        <button className="btn-primary w-fit">Save profile</button>
      </form>
      <form onSubmit={savePw} className="mt-10 space-y-3">
        <h2 className="font-playfair text-2xl">Change password</h2>
        <input type="password" placeholder="Current password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
        <input type="password" placeholder="New password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
        <button className="btn-primary">Update password</button>
      </form>
      <div className="mt-10">
        <h2 className="font-playfair text-2xl">My wishlist</h2>
        <p className="mt-2 text-sm">
          {venues.length} venues, {vendors.length} vendors.{' '}
          <Link className="text-maroon underline" to="/wishlist">
            Open wishlist
          </Link>
        </p>
      </div>
      <div className="mt-10">
        <h2 className="font-playfair text-2xl">My enquiries</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-wine/60">
                <th className="py-2">For</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {enquiries.map((e) => (
                <tr key={e._id} className="border-t border-blush">
                  <td className="py-2">{e.targetName}</td>
                  <td className="capitalize">{e.status}</td>
                  <td>{new Date(e.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
