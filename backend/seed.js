require('dotenv').config();
const mongoose = require('mongoose');
const Zone = require('./models/Zone');
const Place = require('./models/Place');
const User = require('./models/User');
const Complaint = require('./models/Complaint');

const pt = (lat, lng) => ({ type: 'Point', coordinates: [lng, lat] });

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([Zone.deleteMany(), Place.deleteMany(), User.deleteMany(), Complaint.deleteMany()]);

  const zones = await Zone.insertMany([
    { name: 'Periyar',     population: 42000, floodRisk: 3, location: pt(9.9252, 78.1198) },
    { name: 'Simmakkal',   population: 38000, floodRisk: 4, location: pt(9.9232, 78.1215) },
    { name: 'Anna Nagar',  population: 30000, floodRisk: 2, location: pt(9.9348, 78.1383) },
    { name: 'Goripalayam', population: 35000, floodRisk: 5, location: pt(9.9387, 78.1317) },
    { name: 'K. Pudur',    population: 27000, floodRisk: 5, location: pt(9.953,  78.135)  },
    { name: 'Thirunagar',  population: 33000, floodRisk: 3, location: pt(9.886,  78.0816) },
  ]);

  await Place.insertMany([
    { name: 'Government Hospital (sample)', type: 'hospital', location: pt(9.9296, 78.1367) },
    { name: 'Periyar Area Hospital (sample)', type: 'hospital', location: pt(9.9258, 78.1205) },
    { name: 'Periyar School (sample)', type: 'school', location: pt(9.9249, 78.1192) },
    { name: 'Simmakkal School (sample)', type: 'school', location: pt(9.9236, 78.1219) },
    { name: 'Goripalayam School (sample)', type: 'school', location: pt(9.9391, 78.1321) },
    { name: 'Anna Nagar School (sample)', type: 'school', location: pt(9.935, 78.1388) },
  ]);

  await User.create({ name: 'Officer Kumar', email: 'officer@arasal.in', password: 'officer123', role: 'officer' });
  await User.create({ name: 'Cleaner Rajan', email: 'cleaner@arasal.in', password: 'cleaner123', role: 'cleaner', zone: zones[0]._id });
  await User.create({ name: 'Cleaner Selvi', email: 'selvi@arasal.in', password: 'cleaner123', role: 'cleaner', zone: zones[3]._id });
  await User.create({ name: 'Citizen Anand', email: 'citizen@arasal.in', password: 'citizen123', role: 'citizen' });

  console.log('Seeded.\n officer@arasal.in / officer123\n cleaner@arasal.in / cleaner123\n citizen@arasal.in / citizen123');
  process.exit(0);
})();