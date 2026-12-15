import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import api from '../api/axios';
import GoogleFormEmbed, { isValidGoogleFormUrl } from '../components/GoogleFormEmbed';
import { useSettings } from '../context/SettingsContext';

export default function Contact() {
  const s = useSettings() || {};
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/contact', form);
      toast.success('Message sent');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send');
    } finally {
      setBusy(false);
    }
  };

  const wa = s.whatsapp ? `https://wa.me/${s.whatsapp}` : '#';

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <Helmet>
        <title>Contact · Colors Events</title>
      </Helmet>
      <h1 className="font-playfair text-4xl text-maroon">Contact us</h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <form onSubmit={onSubmit} className="space-y-3">
          <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          <textarea required rows={5} placeholder="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          <button className="btn-primary" disabled={busy}>
            {busy ? 'Sending…' : 'Send'}
          </button>
        </form>
        <div className="space-y-4">
          <p>{s.address}</p>
          <p>{s.phone}</p>
          <p>{s.email}</p>
          <a className="btn-primary inline-flex" href={wa} target="_blank" rel="noreferrer">
            WhatsApp
          </a>
          <iframe title="office map" src={s.mapEmbed} className="h-64 w-full rounded-2xl border-0" loading="lazy" />
        </div>
      </div>

      {isValidGoogleFormUrl(s.googleFormUrl) && (
        <section className="mt-14">
          <h2 className="mb-4 font-playfair text-3xl text-maroon">Plan your wedding with us</h2>
          <GoogleFormEmbed url={s.googleFormUrl} title={s.googleFormTitle} />
        </section>
      )}
    </div>
  );
}
