import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { Facebook, Instagram, Loader2, Mail, MessageCircle, Phone, Send, Youtube } from 'lucide-react';
import api from '../api/axios';
import { useCustomer } from '../context/CustomerContext';
import { useSettings } from '../context/SettingsContext';

export default function Contact() {
  const s = useSettings() || {};
  const { profile } = useCustomer();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: profile?.name || '',
    email: profile?.email || '',
    phone: profile?.phone || '',
    subject: '',
    message: '',
  });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Please enter your name');
      return;
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      toast.error('Please enter a valid email address');
      return;
    }
    if (!form.message.trim()) {
      toast.error('Please enter your message');
      return;
    }
    setBusy(true);
    try {
      await api.post('/contact', {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      toast.success('Message sent');
      setForm((prev) => ({ ...prev, subject: '', message: '' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send');
    } finally {
      setBusy(false);
    }
  };

  const waDigits = String(s.whatsapp || '').replace(/\D/g, '');
  const waHref = waDigits ? `https://wa.me/${waDigits}` : '';

  const socialButtons = [
    { key: 'instagram', href: s.socials?.instagram, label: 'Instagram', icon: Instagram },
    { key: 'facebook', href: s.socials?.facebook, label: 'Facebook', icon: Facebook },
    { key: 'youtube', href: s.socials?.youtube, label: 'YouTube', icon: Youtube },
    { key: 'whatsapp', href: waHref, label: 'WhatsApp', icon: MessageCircle },
  ].filter((item) => Boolean(item.href));

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <Helmet>
        <title>Contact · Palace Vows</title>
      </Helmet>
      <p className="text-xs uppercase tracking-[0.25em] text-gold">JAIPUR PLANNING DESK</p>
      <h1 className="mt-2 font-playfair text-4xl text-maroon">Contact us</h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <form noValidate onSubmit={onSubmit} className="space-y-3 rounded-3xl bg-white p-6 shadow-card sm:p-8">
          <input
            required
            placeholder="Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            required
            type="email"
            placeholder="Email *"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            placeholder="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <input
            placeholder="Subject"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
          />
          <textarea
            required
            rows={5}
            placeholder="Message *"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
          />
          <button type="submit" className="btn-gold w-full py-3" disabled={busy}>
            {busy ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
            {busy ? 'Sending…' : 'Send'}
          </button>
        </form>

        <div className="space-y-5">
          <div className="space-y-3 rounded-3xl bg-white p-6 shadow-card">
            <h2 className="font-playfair text-2xl text-maroon">Reach our concierge</h2>
            {s.phone && (
              <a
                href={`tel:${String(s.phone).replace(/\s+/g, '')}`}
                className="flex items-center gap-2.5 text-sm text-wine hover:text-maroon"
              >
                <Phone size={16} className="text-gold" />
                <span>{s.phone}</span>
              </a>
            )}
            {s.email && (
              <a
                href={`mailto:${s.email}`}
                className="flex items-center gap-2.5 text-sm text-wine hover:text-maroon"
              >
                <Mail size={16} className="text-gold" />
                <span>{s.email}</span>
              </a>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {waHref && (
                <a className="btn-gold" href={waHref} target="_blank" rel="noreferrer">
                  <MessageCircle size={16} /> WhatsApp
                </a>
              )}
            </div>

            {socialButtons.length > 0 && (
              <div className="border-t border-blush pt-4">
                <p className="mb-2.5 text-xs font-medium uppercase tracking-widest text-wine/65">
                  Connect with us
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {socialButtons.map((item) => {
                    const Icon = item.icon;
                    return (
                      <a
                        key={item.key}
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={item.label}
                        title={item.label}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/50 bg-blush/60 text-maroon transition hover:border-gold hover:bg-gradient-to-r hover:from-[#C9A24B] hover:to-[#E2C275] hover:text-wine"
                      >
                        <Icon size={17} />
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {s.mapEmbed && (
            <iframe title="office map" src={s.mapEmbed} className="h-64 w-full rounded-2xl border-0 shadow-card" loading="lazy" />
          )}
        </div>
      </div>
    </div>
  );
}
