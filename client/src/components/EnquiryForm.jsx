import { useState } from 'react';
import toast from 'react-hot-toast';
import { Loader2, Send } from 'lucide-react';
import api from '../api/axios';
import { useCustomer } from '../context/CustomerContext';

export default function EnquiryForm({ kind, targetId, targetName }) {
  const { profile } = useCustomer();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: profile?.name || '',
    email: profile?.email || '',
    phone: profile?.phone || '',
    eventDate: '',
    guests: '',
    message: '',
  });

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/enquiries', {
        ...form,
        guests: form.guests ? Number(form.guests) : undefined,
        kind,
        targetId,
        targetName,
      });
      toast.success('Enquiry sent. We will write back soon.');
      setForm({ ...form, message: '', eventDate: '', guests: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send enquiry');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-2xl bg-blush p-6">
      <h3 className="font-playfair text-2xl text-maroon">Enquire now</h3>
      <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      <input type="date" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} />
      <input type="number" placeholder="Guests" value={form.guests} onChange={(e) => setForm({ ...form, guests: e.target.value })} />
      <textarea rows={4} placeholder="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
      <button className="btn-gold w-full" disabled={busy}>
        {busy ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
        {busy ? 'Sending…' : 'Send enquiry'}
      </button>
    </form>
  );
}
