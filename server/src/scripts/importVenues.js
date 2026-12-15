require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');
const cloudinary = require('cloudinary').v2;
const Venue = require('../models/Venue');
const { makeSlug } = require('../utils/slugify');

const SEED_IMAGES_DIR = path.join(__dirname, '../../seed-images');
const UPLOADS_DIR = path.join(__dirname, '../../uploads');
const ALLOWED_EXT = new Set(['.webp', '.jpg', '.jpeg', '.png']);
const HERITAGE_RE = /palace|fort|heritage|haveli|resort|bhawan|mahal/i;
const MAX_CONCURRENCY = 5;

const COORDS = {
  Jaipur: [26.9124, 75.7873],
  Udaipur: [24.5854, 73.7125],
  Jodhpur: [26.2389, 73.0243],
  Jaisalmer: [26.9157, 70.9083],
  Pushkar: [26.4899, 74.5511],
  Ajmer: [26.4499, 74.6399],
  Bikaner: [28.0229, 73.3119],
  Chittorgarh: [24.8887, 74.6269],
  Kumbhalgarh: [25.1478, 73.587],
  'Mount Abu': [24.5926, 72.7156],
  Bundi: [25.4305, 75.6499],
  Kota: [25.2138, 75.8648],
  Alwar: [27.553, 76.6346],
  Ranthambore: [26.0173, 76.5026],
  Bharatpur: [27.2173, 77.4895],
  Mandawa: [28.0559, 75.1487],
  Shekhawati: [27.6094, 75.138],
  Bhilwara: [25.3463, 74.6364],
  Sikar: [27.6094, 75.1399],
  Neemrana: [27.9881, 76.3884],
};

const COMMON_AMENITIES = [
  'Banquet lawn',
  'Indoor hall',
  'In-house catering',
  'Decor partners',
  'Parking',
  'Guest rooms',
  'Valet',
];

function parseArgs(argv) {
  const opts = { city: '', dryRun: false, limit: Infinity };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      opts.dryRun = true;
    } else if (arg.startsWith('--city=')) {
      opts.city = arg.slice(7).trim();
    } else if (arg === '--city' && argv[i + 1]) {
      opts.city = argv[++i].trim();
    } else if (arg.startsWith('--limit=')) {
      const n = Number(arg.slice(8));
      if (Number.isFinite(n) && n > 0) opts.limit = Math.floor(n);
    } else if (arg === '--limit' && argv[i + 1]) {
      const n = Number(argv[++i]);
      if (Number.isFinite(n) && n > 0) opts.limit = Math.floor(n);
    }
  }
  return opts;
}

function formatCityName(folderName) {
  return folderName
    .replace(/[-_]+/g, ' ')
    .trim()
    .split(/\s+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : ''))
    .join(' ');
}

function stableHash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

function buildVenuePayload(name, slug, city) {
  const type = HERITAGE_RE.test(name) ? 'fort-heritage-resort' : 'hotel';
  const h = stableHash(slug);
  const [lat, lng] = COORDS[city] || [26.9124, 75.7873];
  const isHeritage = type === 'fort-heritage-resort';

  const pricePerPlate = (isHeritage ? 2400 : 1600) + (h % 8) * 200;
  const priceStarting = (isHeritage ? 1200000 : 650000) + (h % 7) * 150000;
  const capacityMin = 60 + (h % 5) * 10;
  const capacityMax = 300 + (h % 6) * 50;
  const rooms = 25 + (h % 6) * 12;
  const rating = Number((4.0 + (h % 9) * 0.1).toFixed(1));

  return {
    name,
    slug,
    type,
    city,
    address: `${city}, Rajasthan`,
    lat,
    lng,
    description: `${name} is a wedding destination in ${city}, Rajasthan featuring landscaped celebration lawns, indoor banquet spaces, and guest accommodation suited for multi-day ceremonies.`,
    images: [],
    pricePerPlate,
    priceStarting,
    capacityMin,
    capacityMax,
    rooms,
    amenities: COMMON_AMENITIES,
    rating,
    featured: false,
    active: true,
    imported: true,
    importedFiles: [],
    faqs: [
      {
        question: 'Can we host mehendi, sangeet, and pheras on the same property?',
        answer:
          'Yes, multiple indoor and outdoor venues can be arranged across ceremonies for seamless multi-day celebrations.',
      },
      {
        question: 'How far in advance should we enquire to lock wedding dates?',
        answer:
          'We recommend enquiring 4 to 8 months ahead for peak Rajasthan winter and autumn wedding dates.',
      },
    ],
  };
}

function cloudinaryReady() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function saveLocalFile(filePath) {
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  const ext = path.extname(filePath).toLowerCase() || '.jpg';
  const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const dest = path.join(UPLOADS_DIR, name);
  fs.copyFileSync(filePath, dest);
  return { url: `/uploads/${name}`, publicId: `local:${name}` };
}

async function uploadSingle(filePath, useCloudinary) {
  if (useCloudinary) {
    const result = await cloudinary.uploader.upload(filePath, {
      folder: 'colors-events',
      resource_type: 'image',
    });
    return { url: result.secure_url, publicId: result.public_id };
  }
  return saveLocalFile(filePath);
}

async function uploadWithRetry(filePath, useCloudinary) {
  try {
    return await uploadSingle(filePath, useCloudinary);
  } catch (err) {
    console.warn(`Retrying upload (${path.basename(filePath)}): ${err.message}`);
    return uploadSingle(filePath, useCloudinary);
  }
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;

  async function next() {
    while (nextIndex < items.length) {
      const idx = nextIndex++;
      results[idx] = await worker(items[idx], idx);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => next());
  await Promise.all(workers);
  return results;
}

function collectVenueFolders(cityFilter) {
  if (!fs.existsSync(SEED_IMAGES_DIR)) {
    throw new Error(`Input directory not found: ${SEED_IMAGES_DIR}`);
  }
  const cityEntries = fs
    .readdirSync(SEED_IMAGES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name));

  const targets = [];
  for (const cityDir of cityEntries) {
    if (cityFilter && cityDir.name.toLowerCase() !== cityFilter.toLowerCase()) continue;
    const cityPath = path.join(SEED_IMAGES_DIR, cityDir.name);
    const cityName = formatCityName(cityDir.name);
    const venueEntries = fs
      .readdirSync(cityPath, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .sort((a, b) => a.name.localeCompare(b.name));

    for (const venueDir of venueEntries) {
      const venuePath = path.join(cityPath, venueDir.name);
      const files = fs
        .readdirSync(venuePath, { withFileTypes: true })
        .filter((f) => f.isFile() && ALLOWED_EXT.has(path.extname(f.name).toLowerCase()))
        .map((f) => f.name)
        .sort((a, b) => a.localeCompare(b));

      targets.push({
        cityFolder: cityDir.name,
        cityName,
        venueName: venueDir.name.trim(),
        venueFolder: venueDir.name,
        venuePath,
        files,
      });
    }
  }
  return targets;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const useCloudinary = cloudinaryReady();
  if (useCloudinary) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }

  let targets = collectVenueFolders(opts.city);
  if (Number.isFinite(opts.limit)) {
    targets = targets.slice(0, opts.limit);
  }

  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/colorsevents';
  await mongoose.connect(uri);

  const summary = {
    mode: opts.dryRun ? 'DRY RUN' : 'LIVE IMPORT',
    storage: useCloudinary ? 'cloudinary' : 'local (/server/uploads)',
    venuesProcessed: 0,
    venuesCreated: 0,
    imagesUploaded: 0,
    skipped: 0,
    failed: 0,
  };

  for (const item of targets) {
    summary.venuesProcessed++;
    const slug = makeSlug(item.venueName) || 'venue';
    let venue = await Venue.findOne({ slug });

    if (!venue) {
      summary.venuesCreated++;
      if (!opts.dryRun) {
        venue = await Venue.create(buildVenuePayload(item.venueName, slug, item.cityName));
      }
      console.log(
        `${opts.dryRun ? '[DRY] Would create' : '[CREATE]'} venue: ${item.venueName} (${item.cityName}, slug=${slug})`
      );
    } else {
      console.log(`[FOUND] venue: ${venue.name} (slug=${slug})`);
    }

    const importedSet = new Set(venue?.importedFiles || []);
    const pending = [];

    for (const filename of item.files) {
      const fileKey = `${item.cityFolder}/${item.venueFolder}/${filename}`;
      if (importedSet.has(fileKey)) {
        summary.skipped++;
      } else {
        pending.push({
          fileKey,
          filePath: path.join(item.venuePath, filename),
        });
      }
    }

    if (opts.dryRun) {
      summary.imagesUploaded += pending.length;
      continue;
    }

    if (pending.length === 0) continue;

    const uploadedResults = await runPool(pending, MAX_CONCURRENCY, async ({ fileKey, filePath }) => {
      try {
        const uploaded = await uploadWithRetry(filePath, useCloudinary);
        return { ok: true, fileKey, uploaded };
      } catch (err) {
        console.error(`[FAIL] ${fileKey}: ${err.message}`);
        return { ok: false, fileKey };
      }
    });

    let changed = false;
    for (const res of uploadedResults) {
      if (res.ok) {
        venue.images.push(res.uploaded);
        venue.importedFiles.push(res.fileKey);
        summary.imagesUploaded++;
        changed = true;
      } else {
        summary.failed++;
      }
    }
    if (changed) {
      await venue.save();
    }
  }

  await mongoose.disconnect();

  console.log('\n=== Venue Import Summary ===');
  console.log(`Mode:             ${summary.mode}`);
  console.log(`Storage:          ${summary.storage}`);
  console.log(`Venues processed: ${summary.venuesProcessed}`);
  console.log(`Venues created:   ${summary.venuesCreated}`);
  console.log(`Images uploaded:  ${summary.imagesUploaded}`);
  console.log(`Images skipped:   ${summary.skipped}`);
  console.log(`Images failed:    ${summary.failed}`);
}

main().catch(async (err) => {
  console.error('Import error:', err.message);
  try {
    await mongoose.disconnect();
  } catch {
    /* ignore */
  }
  process.exit(1);
});
