const ALLOWED_TAGS = new Set([
  'P',
  'BR',
  'STRONG',
  'B',
  'EM',
  'I',
  'U',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'UL',
  'OL',
  'LI',
  'BLOCKQUOTE',
  'A',
  'CODE',
  'PRE',
  'HR',
]);

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function inlineMarkdown(text) {
  return escapeHtml(text)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function markdownToHtml(md) {
  const lines = String(md || '').split(/\r?\n/);
  const out = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      out.push('</ul>');
      inList = false;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      closeList();
      continue;
    }
    if (line.startsWith('### ')) {
      closeList();
      out.push(`<h3>${inlineMarkdown(line.slice(4))}</h3>`);
    } else if (line.startsWith('## ')) {
      closeList();
      out.push(`<h2>${inlineMarkdown(line.slice(3))}</h2>`);
    } else if (line.startsWith('# ')) {
      closeList();
      out.push(`<h1>${inlineMarkdown(line.slice(2))}</h1>`);
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      if (!inList) {
        out.push('<ul>');
        inList = true;
      }
      out.push(`<li>${inlineMarkdown(line.slice(2))}</li>`);
    } else if (line.startsWith('> ')) {
      closeList();
      out.push(`<blockquote>${inlineMarkdown(line.slice(2))}</blockquote>`);
    } else {
      closeList();
      out.push(`<p>${inlineMarkdown(line)}</p>`);
    }
  }
  closeList();
  return out.join('\n');
}

function sanitizeNode(node) {
  if (node.nodeType === Node.TEXT_NODE) return;
  if (node.nodeType !== Node.ELEMENT_NODE) {
    node.remove();
    return;
  }

  const tag = node.tagName.toUpperCase();
  if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'FORM'].includes(tag)) {
    node.remove();
    return;
  }

  if (!ALLOWED_TAGS.has(tag)) {
    const parent = node.parentNode;
    while (node.firstChild) {
      const child = node.firstChild;
      parent.insertBefore(child, node);
      sanitizeNode(child);
    }
    node.remove();
    return;
  }

  for (const attr of [...node.attributes]) {
    const name = attr.name.toLowerCase();
    if (tag === 'A' && name === 'href') {
      const val = attr.value.trim();
      if (!/^(https?:\/\/|\/|mailto:|tel:)/i.test(val)) {
        node.removeAttribute(attr.name);
      }
    } else if (tag === 'A' && (name === 'target' || name === 'rel')) {
      // keep safe link attrs
    } else {
      node.removeAttribute(attr.name);
    }
  }

  if (tag === 'A' && node.getAttribute('href')?.startsWith('http')) {
    node.setAttribute('target', '_blank');
    node.setAttribute('rel', 'noreferrer noopener');
  }

  for (const child of [...node.childNodes]) {
    sanitizeNode(child);
  }
}

export function sanitizeRichContent(raw) {
  const input = String(raw || '').trim();
  if (!input) return '';

  const looksLikeHtml = /<(p|h[1-6]|ul|ol|li|strong|em|b|i|a|blockquote|br|div)\b/i.test(input);
  const html = looksLikeHtml ? input : markdownToHtml(input);

  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return escapeHtml(input);
  }

  const doc = new DOMParser().parseFromString(html, 'text/html');
  for (const child of [...doc.body.childNodes]) {
    sanitizeNode(child);
  }
  return doc.body.innerHTML;
}
