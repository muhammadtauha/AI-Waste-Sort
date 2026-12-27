// Seed demo recycling centers (Karachi area) for local development.
// Run: node scripts/seed-recycling-centers.js  (from backend/base_server)
require('dotenv-flow').config();
const mongoose = require('mongoose');

const centerSchema = new mongoose.Schema({
    name: String,
    address: String,
    location: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number] }
    },
    types: [String],
    hours: String,
    phone: String,
    isOpen: Boolean,
    rating: Number
}, { timestamps: true });
centerSchema.index({ location: '2dsphere' });
const RecyclingCenter = mongoose.model('RecyclingCenter', centerSchema);

const centers = [
    {
        name: 'Karachi Municipal Recycling Plant',
        address: 'Main University Road, Gulshan-e-Iqbal, Karachi',
        location: { type: 'Point', coordinates: [67.0280, 24.9050] },
        types: ['Plastic', 'Paper', 'Metal', 'Glass', 'Cardboard'],
        hours: 'Mon-Sat: 8:00 AM - 6:00 PM',
        phone: '+92 21 3485 0001',
        isOpen: true,
        rating: 4.2
    },
    {
        name: 'Care Foundation Recycling Center',
        address: 'Shahrah-e-Faisal, Clifton Block 5, Karachi',
        location: { type: 'Point', coordinates: [67.0300, 24.8130] },
        types: ['Plastic', 'Paper', 'Glass', 'Textile'],
        hours: 'Daily: 9:00 AM - 8:00 PM',
        phone: '+92 21 3587 4421',
        isOpen: true,
        rating: 4.5
    },
    {
        name: 'Safa Gold E-Waste Collection Point',
        address: 'I.I. Chundrigar Road, Near M.A. Jinnah Road, Karachi',
        location: { type: 'Point', coordinates: [67.0050, 24.8600] },
        types: ['Electronics', 'Batteries', 'Metal'],
        hours: 'Mon-Fri: 10:00 AM - 5:00 PM',
        phone: '+92 21 3274 8890',
        isOpen: true,
        rating: 4.0
    },
    {
        name: 'PECHS Waste Management Unit',
        address: 'PECHS Block 6, Shahrah-e-Quaid-e-Azam, Karachi',
        location: { type: 'Point', coordinates: [67.0820, 24.9055] },
        types: ['Organic', 'Paper', 'Plastic', 'Cardboard'],
        hours: 'Daily: 7:00 AM - 7:00 PM',
        phone: '+92 21 3444 1122',
        isOpen: true,
        rating: 3.8
    },
    {
        name: 'North Karachi Recycling Depot',
        address: 'Martin Quarter, North Karachi, Karachi',
        location: { type: 'Point', coordinates: [67.0400, 24.9450] },
        types: ['Metal', 'Paper', 'Plastic', 'Glass'],
        hours: 'Mon-Sat: 8:30 AM - 5:30 PM',
        phone: '+92 21 3662 5500',
        isOpen: false,
        rating: 3.5
    },
    {
        name: ' DHA City Compost & Recycling Hub',
        address: 'DHA Phase 5, Khayaban-e-Shahbaz, Karachi',
        location: { type: 'Point', coordinates: [67.0680, 24.8250] },
        types: ['Organic', 'Paper', 'Cardboard'],
        hours: 'Daily: 6:00 AM - 6:00 PM',
        phone: '+92 21 3539 7766',
        isOpen: true,
        rating: 4.3
    }
];

(async () => {
    const uri = process.env.DATABASE_URL;
    if (!uri) {
        console.error('DATABASE_URL not set — check backend/base_server/.env.development');
        process.exit(1);
    }
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');

    for (const c of centers) {
        await RecyclingCenter.findOneAndUpdate(
            { name: c.name },
            c,
            { upsert: true, new: true }
        );
        console.log('Upserted:', c.name);
    }

    const count = await RecyclingCenter.countDocuments();
    console.log(`Done — ${count} recycling centers in DB`);
    await mongoose.disconnect();
})().catch((err) => {
    console.error(err);
    process.exit(1);
});
