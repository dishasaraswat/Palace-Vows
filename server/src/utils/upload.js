const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const cloudinary = require('cloudinary').v2;

const PLACEHOLDER = 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=1200&q=80';

function cloudinaryReady() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

if (cloudinaryReady()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

function ensureUploadsDir() {
  const dir = path.join(__dirname, '../../uploads');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

async function saveLocal(file) {
  const dir = ensureUploadsDir();
  const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
  const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const dest = path.join(dir, name);
  fs.writeFileSync(dest, file.buffer);
  return { url: `/uploads/${name}`, publicId: `local:${name}` };
}

async function uploadBuffer(file) {
  try {
    if (!file || !file.buffer) return { url: PLACEHOLDER, publicId: '' };
    if (cloudinaryReady()) {
      const dataUri = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
      const result = await cloudinary.uploader.upload(dataUri, {
        folder: 'colors-events',
        resource_type: 'image',
      });
      return { url: result.secure_url, publicId: result.public_id };
    }
    return saveLocal(file);
  } catch (err) {
    console.error('Upload failed, using placeholder:', err.message);
    try {
      return await saveLocal(file);
    } catch (e) {
      console.error('Local upload also failed:', e.message);
      return { url: PLACEHOLDER, publicId: '' };
    }
  }
}

async function uploadMany(files = []) {
  const out = [];
  for (const file of files) {
    out.push(await uploadBuffer(file));
  }
  return out;
}

async function destroyImage(publicId) {
  try {
    if (!publicId) return;
    if (publicId.startsWith('local:')) {
      const name = publicId.replace('local:', '');
      const dest = path.join(ensureUploadsDir(), name);
      if (fs.existsSync(dest)) fs.unlinkSync(dest);
      return;
    }
    if (cloudinaryReady()) {
      await cloudinary.uploader.destroy(publicId);
    }
  } catch (err) {
    console.error('Image delete failed:', err.message);
  }
}

module.exports = { uploadBuffer, uploadMany, destroyImage, PLACEHOLDER };
