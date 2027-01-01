const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(value) {
  return EMAIL_RE.test(String(value || '').trim());
}

function isValidPhone10(value) {
  const digits = String(value || '').replace(/\D/g, '');
  if (digits.length === 10) return true;
  if (digits.length === 12 && digits.startsWith('91')) return true;
  return false;
}

function isValidHttpUrl(value) {
  const str = String(value || '').trim();
  if (!str) return false;
  try {
    const parsed = new URL(str);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isValidWhatsAppValue(value) {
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

function validateLeadContact({ name, phone, email }) {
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
  const keys = Object.keys(errors);
  return {
    valid: keys.length === 0,
    errors,
    firstMessage: keys.length ? errors[keys[0]] : '',
  };
}

module.exports = {
  isValidEmail,
  isValidPhone10,
  isValidHttpUrl,
  isValidWhatsAppValue,
  validateLeadContact,
};
