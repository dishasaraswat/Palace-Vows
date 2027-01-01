require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { makeSlug } = require('../utils/slugify');
const User = require('../models/User');
const City = require('../models/City');
const Venue = require('../models/Venue');
const Vendor = require('../models/Vendor');
const Settings = require('../models/Settings');
const Enquiry = require('../models/Enquiry');
const ContactMessage = require('../models/ContactMessage');
const VendorApplication = require('../models/VendorApplication');
const Page = require('../models/Page');
const BlogPost = require('../models/BlogPost');

const CITIES = [
  'Jaipur',
  'Udaipur',
  'Jodhpur',
  'Jaisalmer',
  'Pushkar',
  'Ajmer',
  'Bikaner',
  'Chittorgarh',
  'Kumbhalgarh',
  'Mount Abu',
  'Bundi',
  'Kota',
  'Alwar',
  'Ranthambore',
  'Bharatpur',
  'Mandawa',
  'Shekhawati',
  'Bhilwara',
  'Sikar',
  'Neemrana',
];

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

const IMG = {
  palace1: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1600&q=80',
  palace2: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1600&q=80',
  palace3: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1600&q=80',
  palace4: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1600&q=80',
  palace5: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1600&q=80',
  palace6: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1600&q=80',
  fort1: 'https://res.cloudinary.com/oqs0e4zm/image/upload/v1797315380/colors-events/m8amxpxwodbos5fsf1su.webp',
  fort2: 'https://res.cloudinary.com/oqs0e4zm/image/upload/v1797315517/colors-events/hotqyg0vbbuaycbxhk2e.webp',
  fort3: 'https://res.cloudinary.com/oqs0e4zm/image/upload/v1797315587/colors-events/ova3kgrfni8yqvxnvmth.webp',
  fort4: 'https://res.cloudinary.com/oqs0e4zm/image/upload/v1797315538/colors-events/mrjgib84umadolk9htnj.webp',
  fort5: 'https://res.cloudinary.com/oqs0e4zm/image/upload/v1797315399/colors-events/sq3fjeqjc0a3fmpa2cik.webp',
  fort6: 'https://res.cloudinary.com/oqs0e4zm/image/upload/v1797315667/colors-events/zgzbsclqaf0wmc78d2ys.webp',
  hall1: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1600&q=80',
  hall2: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1600&q=80',
  photo1: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=1600&q=80',
  photo2: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=1600&q=80',
  photo3: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=1600&q=80',
  photo4: 'https://images.unsplash.com/photo-1529636798458-92182e662485?w=1600&q=80',
  photo5: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=1600&q=80',
  photo6: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=1600&q=80',
  favor1: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=1600&q=80',
  favor2: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=1600&q=80',
  favor3: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=1600&q=80',
  favor4: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1600&q=80',
  favor5: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1600&q=80',
  favor6: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?w=1600&q=80',
};

const AMENITIES = [
  'Banquet lawn',
  'Indoor hall',
  'Poolside venue',
  'In-house catering',
  'Decor partners',
  'Parking',
  'Guest rooms',
  'Bridal suite',
  'Power backup',
  'DJ permission',
  'Mandap setup',
  'Valet',
];

const FAQS = [
  {
    question: 'Is alcohol permitted?',
    answer: 'Policies vary by property. Share your plan with our concierge and we will confirm with the venue.',
  },
  {
    question: 'Can we host mehendi and pheras on the same campus?',
    answer: 'Most of our listed venues offer multiple spaces so ceremonies can stay together across days.',
  },
  {
    question: 'How do I lock dates?',
    answer: 'Send an enquiry with your preferred dates. Our team checks availability and shares a holding window.',
  },
];

function imgs(...keys) {
  return keys.map((k) => ({ url: IMG[k], publicId: '' }));
}

const VENUES = [
  {
    name: 'Suryagarh Courtyard',
    type: 'hotel',
    city: 'Jaipur',
    address: 'Civil Lines, Jaipur',
    description:
      'A rose-stone courtyard hotel in Jaipur with lawns for pheras, a chandelier hall for sangeet, and 86 rooms for family stay. Evenings glow with brass lamps and live folk music.',
    images: imgs('palace1', 'hall1', 'palace2'),
    pricePerPlate: 2800,
    priceStarting: 1200000,
    capacityMin: 80,
    capacityMax: 600,
    rooms: 86,
    rating: 4.8,
    featured: true,
  },
  {
    name: 'Lake Marigold House',
    type: 'hotel',
    city: 'Udaipur',
    address: 'Fateh Sagar Road, Udaipur',
    description:
      'Lakeside terraces for cocktail hours, a marble courtyard for pheras, and suites that look out over the Aravallis. Designed for intimate royal gatherings.',
    images: imgs('palace3', 'palace5', 'hall2'),
    pricePerPlate: 3500,
    priceStarting: 1800000,
    capacityMin: 50,
    capacityMax: 400,
    rooms: 54,
    rating: 4.9,
    featured: true,
  },
  {
    name: 'Blue Dune Hotel',
    type: 'hotel',
    city: 'Jodhpur',
    address: 'Rai Ka Bagh, Jodhpur',
    description:
      'Set against Jodhpur’s blue skyline, this hotel pairs a grand ballroom with a rooftop mehendi deck and generous valet parking for baraat arrivals.',
    images: imgs('palace4', 'palace6', 'hall1'),
    pricePerPlate: 2200,
    priceStarting: 900000,
    capacityMin: 100,
    capacityMax: 800,
    rooms: 120,
    rating: 4.6,
    featured: true,
  },
  {
    name: 'Sand Lotus Stay',
    type: 'hotel',
    city: 'Jaisalmer',
    address: 'Sam Road, Jaisalmer',
    description:
      'Desert-facing lawns, a cool sandstone hall, and camel-welcome options. Perfect for winter weddings that want a golden-hour phera.',
    images: imgs('palace2', 'fort4', 'hall2'),
    pricePerPlate: 2500,
    priceStarting: 1100000,
    capacityMin: 60,
    capacityMax: 450,
    rooms: 48,
    rating: 4.7,
    featured: false,
  },
  {
    name: 'Pushkar Rose Hotel',
    type: 'hotel',
    city: 'Pushkar',
    address: 'Ajmer Road, Pushkar',
    description:
      'A quiet garden hotel a short drive from the ghats. White drapes, rose petals, and a compact hall for sangeet keep celebrations graceful and close-knit.',
    images: imgs('palace5', 'hall2', 'palace1'),
    pricePerPlate: 1800,
    priceStarting: 650000,
    capacityMin: 40,
    capacityMax: 280,
    rooms: 36,
    rating: 4.5,
    featured: false,
  },
  {
    name: 'Amber Silk Hotel',
    type: 'hotel',
    city: 'Ajmer',
    address: 'Civil Lines, Ajmer',
    description:
      'A practical yet festive hotel with two connected halls, in-house Rajasthani thali catering, and rooms for outstation guests visiting the dargah trail.',
    images: imgs('palace6', 'hall1', 'palace3'),
    pricePerPlate: 1600,
    priceStarting: 520000,
    capacityMin: 80,
    capacityMax: 500,
    rooms: 70,
    rating: 4.3,
    featured: false,
  },
  {
    name: 'Mehrangarh Heritage Camp',
    type: 'fort-heritage-resort',
    city: 'Jodhpur',
    address: 'Fort Road, Jodhpur',
    description:
      'A heritage resort in the shadow of Mehrangarh. Torch-lit corridors, a courtyard mandap, and folk drummers for the baraat.',
    images: imgs('fort1', 'fort2', 'hall1'),
    pricePerPlate: 4000,
    priceStarting: 2500000,
    capacityMin: 80,
    capacityMax: 350,
    rooms: 32,
    rating: 4.9,
    featured: true,
  },
  {
    name: 'Kumbha Ridge Fort Stay',
    type: 'fort-heritage-resort',
    city: 'Kumbhalgarh',
    address: 'Fort Approach, Kumbhalgarh',
    description:
      'Hilltop ramparts, a sunset terrace, and a restored durbar hall. Guests arrive to mountain air and stay in stone suites with jharokha windows.',
    images: imgs('fort3', 'fort5', 'palace4'),
    pricePerPlate: 3800,
    priceStarting: 2200000,
    capacityMin: 50,
    capacityMax: 280,
    rooms: 28,
    rating: 4.8,
    featured: true,
  },
  {
    name: 'Golden Bastion Resort',
    type: 'fort-heritage-resort',
    city: 'Jaisalmer',
    address: 'Fort Circumference, Jaisalmer',
    description:
      'Honey-gold walls, a desert lawn, and a palace courtyard for pheras. Night skies here are a ceremony of their own.',
    images: imgs('fort4', 'palace2', 'fort6'),
    pricePerPlate: 3200,
    priceStarting: 1700000,
    capacityMin: 70,
    capacityMax: 400,
    rooms: 40,
    rating: 4.7,
    featured: true,
  },
  {
    name: 'Chittor Rampart Lodge',
    type: 'fort-heritage-resort',
    city: 'Chittorgarh',
    address: 'Fort Road, Chittorgarh',
    description:
      'A restored lodge inside the fort belt with a courtyard for pheras and a terrace for mehendi. History sits in every archway.',
    images: imgs('fort2', 'fort3', 'hall2'),
    pricePerPlate: 2400,
    priceStarting: 980000,
    capacityMin: 60,
    capacityMax: 320,
    rooms: 24,
    rating: 4.6,
    featured: false,
  },
  {
    name: 'Abu Cedar Heritage',
    type: 'fort-heritage-resort',
    city: 'Mount Abu',
    address: 'Sunset Point Road, Mount Abu',
    description:
      'Pine-scented lawns and a glass pavilion for monsoon weddings. Cool evenings, fireplace lounges, and a compact ballroom.',
    images: imgs('fort6', 'palace5', 'hall1'),
    pricePerPlate: 2600,
    priceStarting: 1050000,
    capacityMin: 40,
    capacityMax: 250,
    rooms: 42,
    rating: 4.5,
    featured: false,
  },
  {
    name: 'Bundi Stepwell Retreat',
    type: 'fort-heritage-resort',
    city: 'Bundi',
    address: 'Old Town, Bundi',
    description:
      'A painted haveli retreat with murals, a courtyard tank, and a garden mandap. Intimate, photogenic, and steeped in Hadoti craft.',
    images: imgs('fort5', 'palace1', 'fort1'),
    pricePerPlate: 2100,
    priceStarting: 780000,
    capacityMin: 40,
    capacityMax: 220,
    rooms: 18,
    rating: 4.7,
    featured: false,
  },
];

const PHOTOGRAPHERS = [
  {
    name: 'Aarohi Frames',
    city: 'Jaipur',
    startingPrice: 85000,
    description: 'Film-meets-digital storytelling across Jaipur palaces, with a calm two-person team for pheras and portraits.',
    images: imgs('photo1', 'photo2'),
  },
  {
    name: 'Lake Light Studio',
    city: 'Udaipur',
    startingPrice: 120000,
    description: 'Soft lakeside light, candid family work, and cinematic sangeet coverage around Udaipur’s courtyards.',
    images: imgs('photo2', 'photo3'),
  },
  {
    name: 'Blue Hour Pictures',
    city: 'Jodhpur',
    startingPrice: 95000,
    description: 'Blue-city fashion frames, drone-free rampart walks, and a documentary approach to baraat chaos.',
    images: imgs('photo3', 'photo4'),
  },
  {
    name: 'Dune & Gold Co.',
    city: 'Jaisalmer',
    startingPrice: 110000,
    description: 'Desert dusk sessions, golden-hour pheras, and a compact kit that travels well to tented venues.',
    images: imgs('photo4', 'photo5'),
  },
  {
    name: 'Pushkar Petal Stories',
    city: 'Pushkar',
    startingPrice: 70000,
    description: 'Gentle colour palettes, temple-town walks, and unhurried couple sessions by the lake.',
    images: imgs('photo5', 'photo6'),
  },
  {
    name: 'Hadoti House Photos',
    city: 'Kota',
    startingPrice: 65000,
    description: 'Warm family coverage for Kota and Bundi weddings, with albums designed in earth pigments.',
    images: imgs('photo6', 'photo1'),
  },
];

const FAVORS = [
  {
    name: 'Kesariya Boxes',
    city: 'Jaipur',
    startingPrice: 180,
    description: 'Block-printed gift boxes with saffron sweets, tiny brass bells, and custom tags in maroon and gold.',
    images: imgs('favor1', 'favor2'),
  },
  {
    name: 'Mewar Mini Atelier',
    city: 'Udaipur',
    startingPrice: 250,
    description: 'Miniature painting magnets, lac bangles, and lake-blue packaging for guest favours.',
    images: imgs('favor2', 'favor3'),
  },
  {
    name: 'Marwar Clay Studio',
    city: 'Jodhpur',
    startingPrice: 160,
    description: 'Blue-pottery diyas and spice jars packed in recycled cotton pouches.',
    images: imgs('favor3', 'favor4'),
  },
  {
    name: 'Desert Thread Co.',
    city: 'Jaisalmer',
    startingPrice: 220,
    description: 'Mirror-work pouches, incense cones, and sand-gold ribbons for tented weddings.',
    images: imgs('favor4', 'favor5'),
  },
  {
    name: 'Shekhawati Seal',
    city: 'Mandawa',
    startingPrice: 140,
    description: 'Wax-seal notes, fresco postcards, and small mithai tins inspired by haveli murals.',
    images: imgs('favor5', 'favor6'),
  },
  {
    name: 'Kota Weave Gifts',
    city: 'Kota',
    startingPrice: 190,
    description: 'Kota doria napkin sets and seed-paper tags for eco-minded guest favours.',
    images: imgs('favor6', 'favor1'),
  },
];

async function seed() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/colorsevents';
  await mongoose.connect(uri);
  console.log('Connected, seeding…');

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@colorsevents.com').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: 'Colors Admin',
      email: adminEmail,
      phone: '9999999999',
      password: adminPassword,
      role: 'admin',
    });
    console.log('Admin created');
  } else if (admin.role !== 'admin') {
    admin.role = 'admin';
    await admin.save();
    console.log('Admin role ensured');
  } else {
    console.log('Admin already exists');
  }

  for (const name of CITIES) {
    const slug = makeSlug(name);
    await City.findOneAndUpdate(
      { name },
      { name, slug, active: true },
      { upsert: true, new: true }
    );
  }
  console.log('Cities upserted:', CITIES.length);

  for (const v of VENUES) {
    const slug = makeSlug(v.name);
    const [lat, lng] = COORDS[v.city] || [26.9124, 75.7873];
    await Venue.findOneAndUpdate(
      { slug },
      {
        ...v,
        slug,
        lat,
        lng,
        amenities: AMENITIES,
        faqs: FAQS,
        active: true,
      },
      { upsert: true, new: true }
    );
  }
  console.log('Venues upserted:', VENUES.length);

  for (const p of PHOTOGRAPHERS) {
    const slug = makeSlug(p.name);
    await Vendor.findOneAndUpdate(
      { slug },
      {
        ...p,
        slug,
        category: 'photographer',
        phone: '9876543210',
        email: `${slug}@colorsevents.com`,
        featured: true,
        active: true,
      },
      { upsert: true, new: true }
    );
  }
  for (const f of FAVORS) {
    const slug = makeSlug(f.name);
    await Vendor.findOneAndUpdate(
      { slug },
      {
        ...f,
        slug,
        category: 'wedding-favor',
        phone: '9876543211',
        email: `${slug}@colorsevents.com`,
        featured: true,
        active: true,
      },
      { upsert: true, new: true }
    );
  }
  console.log('Vendors upserted:', PHOTOGRAPHERS.length + FAVORS.length);

  await Settings.findOneAndUpdate(
    {},
    {
      phone: '+91 141 412 8800',
      email: 'hello@colorsevents.com',
      address: 'C-Scheme, Jaipur, Rajasthan 302001',
      whatsapp: 'https://wa.me/919876543210',
      socials: {
        instagram: 'https://instagram.com/palacevows',
        facebook: 'https://facebook.com/palacevows',
        youtube: 'https://youtube.com/@palacevows',
      },
      mapEmbed:
        'https://maps.google.com/maps?q=Jaipur%2C%20Rajasthan&t=&z=12&ie=UTF8&iwloc=&output=embed',
    },
    { upsert: true, new: true }
  );
  console.log('Settings upserted');

  // Demo Users
  const demoPasswordHash = await bcrypt.hash('Demo@12345', 10);
  const DEMO_USERS = [
    { name: 'Ananya Rathore', email: 'demo1@example.com', phone: '9829011001', blocked: false },
    { name: 'Kabir Singhania', email: 'demo2@example.com', phone: '9829011002', blocked: false },
    { name: 'Meera Shekhawat', email: 'demo3@example.com', phone: '9829011003', blocked: false },
    { name: 'Rohan Gehlot', email: 'demo4@example.com', phone: '9829011004', blocked: true },
  ];
  const demoUsers = [];
  for (const u of DEMO_USERS) {
    const doc = await User.findOneAndUpdate(
      { email: u.email },
      {
        name: u.name,
        email: u.email,
        phone: u.phone,
        password: demoPasswordHash,
        role: 'user',
        blocked: u.blocked,
      },
      { upsert: true, new: true }
    );
    demoUsers.push(doc);
  }
  console.log('Demo users upserted:', demoUsers.length);

  // Demo Enquiries (2 venues + 2 vendors)
  const sampleVenues = await Venue.find({ slug: { $in: ['suryagarh-courtyard', 'lake-marigold-house'] } });
  const sampleVendors = await Vendor.find({ slug: { $in: ['aarohi-frames', 'kesariya-boxes'] } });
  const v1 = sampleVenues[0] || (await Venue.findOne());
  const v2 = sampleVenues[1] || v1;
  const d1 = sampleVendors[0] || (await Vendor.findOne());
  const d2 = sampleVendors[1] || d1;

  const DEMO_ENQUIRIES = [
    {
      user: demoUsers[0]._id,
      kind: 'venue',
      targetId: v1._id,
      targetName: v1.name,
      name: demoUsers[0].name,
      email: demoUsers[0].email,
      phone: demoUsers[0].phone,
      eventDate: new Date('2027-02-14T00:00:00.000Z'),
      guests: 250,
      message: 'Looking for a 2-day palace buyout for pheras and sangeet in February.',
      status: 'new',
    },
    {
      user: demoUsers[1]._id,
      kind: 'venue',
      targetId: v2._id,
      targetName: v2.name,
      name: demoUsers[1].name,
      email: demoUsers[1].email,
      phone: demoUsers[1].phone,
      eventDate: new Date('2027-03-18T00:00:00.000Z'),
      guests: 180,
      message: 'Please share room tariff and lakeside courtyard availability for mid-March.',
      status: 'contacted',
    },
    {
      user: demoUsers[2]._id,
      kind: 'vendor',
      targetId: d1._id,
      targetName: d1.name,
      name: demoUsers[2].name,
      email: demoUsers[2].email,
      phone: demoUsers[2].phone,
      eventDate: new Date('2027-04-09T00:00:00.000Z'),
      guests: 200,
      message: 'Interested in candid + film wedding photography coverage across 3 events.',
      status: 'closed',
    },
    {
      user: demoUsers[0]._id,
      kind: 'vendor',
      targetId: d2._id,
      targetName: d2.name,
      name: demoUsers[0].name,
      email: demoUsers[0].email,
      phone: demoUsers[0].phone,
      eventDate: new Date('2027-11-22T00:00:00.000Z'),
      guests: 300,
      message: 'Need 300 customized Rajasthani welcome hamper boxes with brass accents.',
      status: 'new',
    },
  ];
  for (const e of DEMO_ENQUIRIES) {
    await Enquiry.findOneAndUpdate(
      { email: e.email, kind: e.kind, targetId: e.targetId },
      e,
      { upsert: true, new: true }
    );
  }
  console.log('Demo enquiries upserted:', DEMO_ENQUIRIES.length);

  // Demo Contact Messages (2 read, 2 unread)
  const DEMO_MESSAGES = [
    {
      name: 'Ananya Rathore',
      email: 'demo1@example.com',
      phone: '9829011001',
      subject: 'Destination wedding consultation in Jaipur',
      message: 'Hello team, we are planning a 3-day winter wedding in Jaipur and need venue shortlist help.',
      read: false,
      user: demoUsers[0]._id,
    },
    {
      name: 'Kabir Singhania',
      email: 'demo2@example.com',
      phone: '9829011002',
      subject: 'Udaipur boat baraat logistics',
      message: 'Can your concierge advise on lakeside properties that permit evening folk music until 10 PM?',
      read: false,
      user: demoUsers[1]._id,
    },
    {
      name: 'Meera Shekhawat',
      email: 'demo3@example.com',
      phone: '9829011003',
      subject: 'Custom guest favor packaging query',
      message: 'We loved the Mewar hamper options and wanted to know lead times for 250 boxes.',
      read: true,
      user: demoUsers[2]._id,
    },
    {
      name: 'Vikramaditya Joshi',
      email: 'demo5@example.com',
      phone: '9829011005',
      subject: 'Jodhpur heritage fort walkthrough',
      message: 'Visiting Jodhpur next weekend; would love to schedule property tours with your planner.',
      read: true,
    },
  ];
  for (const m of DEMO_MESSAGES) {
    await ContactMessage.findOneAndUpdate(
      { email: m.email, subject: m.subject },
      m,
      { upsert: true, new: true }
    );
  }
  console.log('Demo messages upserted:', DEMO_MESSAGES.length);

  // Demo Vendor Applications (2 pending, 1 rejected)
  const DEMO_APPLICATIONS = [
    {
      businessName: 'Rajputana Lens Collective',
      category: 'photographer',
      owner: 'Devansh Bhati',
      phone: '9829022001',
      email: 'demo-app1@example.com',
      city: 'Jaipur',
      portfolioLink: 'https://example.com/rajputana-lens',
      description: 'Editorial wedding photography and super-8 film coverage across Rajasthan forts.',
      image: { url: IMG.photo1, publicId: '' },
      status: 'pending',
      user: demoUsers[0]._id,
    },
    {
      businessName: 'Pink City Mithai & Favors',
      category: 'wedding-favor',
      owner: 'Nandini Khandelwal',
      phone: '9829022002',
      email: 'demo-app2@example.com',
      city: 'Udaipur',
      portfolioLink: 'https://example.com/pinkcity-favors',
      description: 'Hand-painted wooden boxes, saffron treats, and block-print potlis for guests.',
      image: { url: IMG.favor1, publicId: '' },
      status: 'pending',
      user: demoUsers[1]._id,
    },
    {
      businessName: 'Thar Twilight Studios',
      category: 'photographer',
      owner: 'Arjun Paliwal',
      phone: '9829022003',
      email: 'demo-app3@example.com',
      city: 'Jodhpur',
      portfolioLink: 'https://example.com/thar-twilight',
      description: 'Pre-wedding desert shoots and destination ceremony documentation.',
      image: { url: IMG.photo3, publicId: '' },
      status: 'rejected',
      user: demoUsers[2]._id,
    },
  ];
  for (const a of DEMO_APPLICATIONS) {
    await VendorApplication.findOneAndUpdate(
      { email: a.email, businessName: a.businessName },
      a,
      { upsert: true, new: true }
    );
  }
  console.log('Demo applications upserted:', DEMO_APPLICATIONS.length);

  // Static Pages
  const STATIC_PAGES = [
    {
      slug: 'about-us',
      title: 'About Colors Events',
      heroImage: { url: IMG.palace1, publicId: '' },
      content: `<h2>Born in Jaipur, Built for Calm Royal Celebrations</h2>
<p>Colors Events is a Jaipur-born wedding venue and vendor curation desk dedicated exclusively to Rajasthan. From sandstone courtyards in the Pink City to lakeside palaces in Udaipur and golden forts in Jaisalmer, we help families discover spaces that feel authentic, warm, and deeply personal.</p>
<p>Our philosophy — <strong>Plan • Cherish</strong> — means every shortlist is vetted for real hospitality, multi-ceremony flow, and transparent pricing so families spend less time chasing spreadsheets and more time savouring their celebration.</p>`,
      seoTitle: 'About Us · Colors Events — Rajasthan Wedding Venues & Vendors',
      seoDescription:
        'Discover the story, mission, and Rajasthan-only curation behind Colors Events — Plan • Cherish.',
      active: true,
    },
    {
      slug: 'privacy',
      title: 'Privacy Policy',
      heroImage: { url: IMG.hall1, publicId: '' },
      content: `<h2>Your Privacy Matters</h2>
<p>Colors Events collects only the information needed to run your wedding planning experience — your name, email address, phone number, saved wishlist, venue comparisons, and enquiries sent to properties or vendors.</p>
<h3>How We Use Information</h3>
<ul>
  <li>To connect you with shortlisted Rajasthan venues, photographers, and wedding-favour studios.</li>
  <li>To manage partner network applications submitted through our portal.</li>
  <li>To respond to messages sent via our Contact desk.</li>
</ul>
<p>We never sell or rent personal contact lists to third parties. You may write to hello@colorsevents.com at any time to request updates or deletion of your account data.</p>`,
      seoTitle: 'Privacy Policy · Colors Events',
      seoDescription: 'How Colors Events handles your enquiries, wishlist, and personal information.',
      active: true,
    },
    {
      slug: 'terms',
      title: 'Terms & Conditions',
      heroImage: { url: IMG.fort2, publicId: '' },
      content: `<h2>Platform Terms</h2>
<p>Colors Events curates informational listings for hotels, forts, heritage resorts, photographers, and wedding-favour studios across Rajasthan.</p>
<h3>Bookings & Availability</h3>
<ul>
  <li>Listed starting prices, per-plate rates, guest capacities, and policies (including alcohol and late-night sound permissions) are indicative and confirmed directly by each venue or vendor.</li>
  <li>Colors Events facilitates introductions and shortlists and is not a party to third-party contracts unless expressly agreed in writing.</li>
</ul>
<p>By using this platform, you agree to provide accurate enquiry details and respect partner intellectual property.</p>`,
      seoTitle: 'Terms & Conditions · Colors Events',
      seoDescription: 'Terms of use for Colors Events venue and vendor discovery.',
      active: true,
    },
  ];
  for (const p of STATIC_PAGES) {
    await Page.findOneAndUpdate(
      { slug: p.slug },
      { $setOnInsert: p },
      { upsert: true, new: true }
    );
  }
  console.log('Static pages ensured:', STATIC_PAGES.length);

  // Sample Blog Posts
  const BLOG_POSTS = [
    {
      title: 'Top Palace & Courtyard Wedding Venues in Jaipur',
      slug: 'top-palace-and-courtyard-wedding-venues-in-jaipur',
      coverImage: { url: IMG.palace1, publicId: '' },
      excerpt:
        'From rose-stone havelis in Civil Lines to heritage forts near Amber, discover Jaipur venues built for multi-day pheras and sangeet nights.',
      content: `<h2>Why Jaipur Remains Rajasthan's Favourite Wedding Capital</h2>
<p>Jaipur blends royal architecture with effortless air and road connectivity for outstation guests. Whether you picture an intimate 120-guest courtyard mehendi or a 600-guest grand lawn reception, the Pink City offers properties with distinct personality.</p>
<h3>What to Look For When Shortlisting</h3>
<ul>
  <li><strong>Multi-space flow:</strong> Choose venues with at least three distinct zones — a sunlit lawn for haldi, a chandelier hall for sangeet, and an open-air courtyard for pheras.</li>
  <li><strong>Room inventory:</strong> Properties with 50–120 rooms let close family stay under one roof, reducing city transit stress.</li>
  <li><strong>Sound & lighting windows:</strong> Confirm outdoor music cut-off times early so your sangeet transitions smoothly indoors.</li>
</ul>
<p>Use our Compare Shortlist tool to stack Jaipur hotels and heritage resorts side by side before requesting date holds.</p>`,
      category: 'Venues',
      tags: ['Jaipur', 'Palace Venues', 'Courtyard Weddings'],
      author: 'Aarav Rathore',
      published: true,
      publishedAt: new Date('2026-11-10T10:00:00.000Z'),
      seoTitle: 'Top Palace & Courtyard Wedding Venues in Jaipur · Colors Events',
      seoDescription:
        'Explore the best palace hotels, heritage courtyards, and banquet lawns for a destination wedding in Jaipur.',
    },
    {
      title: "Planning a Lakeside Wedding in Udaipur's Heritage Palaces",
      slug: 'planning-a-lakeside-wedding-in-udaipur-heritage-palaces',
      coverImage: { url: IMG.palace3, publicId: '' },
      excerpt:
        'Golden reflections over Fateh Sagar and Pichola, boat baraats, and Aravalli sunsets — a practical guide to hosting a wedding in Udaipur.',
      content: `<h2>The Magic of Udaipur by the Water</h2>
<p>Few destinations rival Udaipur when dusk settles over the Aravalli hills. Heritage lakeside terraces create natural backdrops that need minimal floral clutter — brass lamps, marigold garlands, and warm acoustic folk music do the rest.</p>
<h3>Logistics Worth Locking Early</h3>
<ul>
  <li><strong>Winter weather layering:</strong> Evenings near the water dip sharply between December and January; plan pashmina throws or courtyard heaters for elderly guests.</li>
  <li><strong>Boat & jetty permits:</strong> If you dream of a lakeside baraat arrival, coordinate jetty timings with your venue concierge at least 90 days ahead.</li>
  <li><strong>Photographer timing:</strong> Schedule couple portraits 45 minutes before sunset to catch soft golden reflections on the lake.</li>
</ul>`,
      category: 'Destinations',
      tags: ['Udaipur', 'Lakeside Wedding', 'Heritage Palace'],
      author: 'Meera Shekhawat',
      published: true,
      publishedAt: new Date('2026-11-18T10:00:00.000Z'),
      seoTitle: 'Planning a Lakeside Wedding in Udaipur · Colors Events',
      seoDescription:
        'Tips on timing, weather, and heritage venue logistics for a lakeside wedding in Udaipur, Rajasthan.',
    },
    {
      title: 'The Ultimate 6-Month Rajasthan Wedding Planning Checklist',
      slug: 'ultimate-6-month-rajasthan-wedding-planning-checklist',
      coverImage: { url: IMG.hall1, publicId: '' },
      excerpt:
        'A calm month-by-month timeline covering venue holds, photographers, welcome hampers, and guest travel across Rajasthan.',
      content: `<h2>Plan Without Panic</h2>
<p>Destination weddings across Jaipur, Udaipur, Jodhpur, and Jaisalmer feel effortless when decisions follow a clear order. Here is the 6-month roadmap our Jaipur desk shares with families.</p>
<h3>Month-by-Month Milestones</h3>
<ul>
  <li><strong>6 Months Out:</strong> Finalize guest count range, shortlist 3–4 venues, and lock your primary wedding dates.</li>
  <li><strong>4 Months Out:</strong> Book your lead photographer, decor partner, and folk entertainment team.</li>
  <li><strong>2 Months Out:</strong> Confirm rooming lists, airport transfer shuttles, and custom Rajasthan wedding favours.</li>
  <li><strong>2 Weeks Out:</strong> Share a one-page ceremony & dress-code itinerary with every guest.</li>
</ul>`,
      category: 'Planning',
      tags: ['Checklist', 'Timeline', 'Destination Wedding'],
      author: 'Colors Events Desk',
      published: true,
      publishedAt: new Date('2026-11-26T10:00:00.000Z'),
      seoTitle: '6-Month Rajasthan Wedding Planning Checklist · Colors Events',
      seoDescription:
        'Step-by-step destination wedding checklist for booking Rajasthan venues, photographers, and favours.',
    },
    {
      title: 'Smart Budgeting Tips for a Royal Rajasthan Destination Wedding',
      slug: 'smart-budgeting-tips-for-royal-rajasthan-wedding',
      coverImage: { url: IMG.fort2, publicId: '' },
      excerpt:
        'Learn how to balance palace buyouts, per-plate catering, shoulder-season dates, and regional decor craft without overspending.',
      content: `<h2>Where Royal Weddings Spend — and Save</h2>
<p>A heritage celebration in Rajasthan does not have to mean unchecked costs. Knowing which levers move the total budget lets you splurge where guests feel it most.</p>
<h3>Five Practical Budget Levers</h3>
<ul>
  <li><strong>Consider shoulder dates:</strong> Late October, early February, or weekday ceremonies often unlock 15–25% better venue buyout terms than peak December weekends.</li>
  <li><strong>Let architecture lead decor:</strong> Heritage sandstone courtyards and stepwells look striking with candles, fabric drapes, and local marigolds instead of heavy imported florals.</li>
  <li><strong>Bundle accommodation & catering:</strong> Many hotels offer preferred per-plate packages when all guest rooms are booked in-house.</li>
  <li><strong>Source local favours:</strong> Jaipur blue pottery, block-printed potlis, and saffron mithai boxes look bespoke at a fraction of generic hampers.</li>
</ul>`,
      category: 'Budget',
      tags: ['Wedding Budget', 'Rajasthan', 'Cost Tips'],
      author: 'Kabir Singhania',
      published: true,
      publishedAt: new Date('2026-12-03T10:00:00.000Z'),
      seoTitle: 'Smart Budgeting Tips for a Rajasthan Destination Wedding · Colors Events',
      seoDescription:
        'Practical ways to plan a royal Rajasthan wedding budget across venues, catering, decor, and guest favours.',
    },
  ];
  for (const post of BLOG_POSTS) {
    await BlogPost.findOneAndUpdate(
      { slug: post.slug },
      { $setOnInsert: post },
      { upsert: true, new: true }
    );
  }
  console.log('Blog posts ensured:', BLOG_POSTS.length);

  await mongoose.disconnect();
  console.log('Seed complete');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
