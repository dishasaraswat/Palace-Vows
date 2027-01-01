const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value) {
  return EMAIL_RE.test(String(value || '').trim());
}

export function isValidPhone10(value) {
  const digits = String(value || '').replace(/\D/g, '');
  if (digits.length === 10) return true;
  if (digits.length === 12 && digits.startsWith('91')) return true;
  return false;
}

export function isValidHttpUrl(value) {
  const str = String(value || '').trim();
  if (!str) return false;
  try {
    const parsed = new URL(str);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidWhatsAppValue(value) {
  const str = String(value || '').trim();
  if (!str) return true;
  if (/^https?:\/\//i.test(str)) {
    try {
      const parsed = new URL(str);
      const host = parsed.hostname.toLowerCase();
      if (host === 'wa.me' || host.endsWith('.whatsapp.com') || host === 'whatsapp.com') {
        const digits = str.replace(/\D/g, '');
        return digits.length >= 10 && digits.length <= 15;
      }
      return false;
    } catch {
      return false;
    }
  }
  const digits = str.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function buildWhatsAppHref(raw, text = '') {
  const str = String(raw || '').trim();
  if (!str) return '';
  let base = '';
  if (/^https?:\/\//i.test(str)) {
    base = str;
  } else {
    const digits = str.replace(/\D/g, '');
    if (digits) base = `https://wa.me/${digits}`;
  }
  if (!base) return '';
  if (!text) return base;
  const sep = base.includes('?') ? '&' : '?';
  return `${base}${sep}text=${encodeURIComponent(text)}`;
}

export function validateContactFields({ name, phone, email, message }, { requireMessage = false } = {}) {
  const errors = {};
  if (!String(name || '').trim()) {
    errors.name = 'Name is required';
  }
  const rawPhone = String(phone || '').trim();
  if (!rawPhone) {
    errors.phone = 'Phone number is required';
  } else if (!isValidPhone10(rawPhone)) {
    errors.phone = 'Enter a valid 10-digit phone number';
  }
  const rawEmail = String(email || '').trim();
  if (!rawEmail) {
    errors.email = 'Email is required';
  } else if (!isValidEmail(rawEmail)) {
    errors.email = 'Enter a valid email address';
  }
  if (requireMessage && !String(message || '').trim()) {
    errors.message = 'Message is required';
  }
  return errors;
}
