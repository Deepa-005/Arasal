const Place = require('../models/Place');
const Zone = require('../models/Zone');

const SEVERITY = { waste_overflow: 20, bin_not_maintained: 10, drain_blocked: 25 };

// Finds schools/hospitals within 500 m and the nearest zone (within 3 km)
async function gatherFactors(lng, lat) {
  const radius = 500 / 6378137; // metres -> radians
  const nearby = { $geoWithin: { $centerSphere: [[lng, lat], radius] } };

  const [schools, hospitals, zone] = await Promise.all([
    Place.countDocuments({ type: 'school', location: nearby }),
    Place.countDocuments({ type: 'hospital', location: nearby }),
    Zone.findOne({
      location: {
        $near: { $geometry: { type: 'Point', coordinates: [lng, lat] }, $maxDistance: 3000 },
      },
    }),
  ]);

  return {
    zone: zone ? zone._id : undefined,
    factors: {
      schools,
      hospitals,
      population: zone ? zone.population : 0,
      floodRisk: zone ? zone.floodRisk : 1,
    },
  };
}

// mode = 'normal' | 'flood'.  In flood mode, flood risk and blocked drains weigh much more.
function computeScore(c, mode = 'normal') {
  const f = c.factors || {};
  const ageDays = (Date.now() - new Date(c.createdAt)) / 86400000;

  let score = SEVERITY[c.type] || 10;
  score += Math.min((f.schools || 0) * 10, 20);
  score += Math.min((f.hospitals || 0) * 15, 30);
  score += Math.min((f.population || 0) / 1000, 20);
  score += Math.min(ageDays * 2, 20);

  const flood = (f.floodRisk || 1) * 4;
  if (mode === 'flood') {
    score += flood * 2;
    if (c.type === 'drain_blocked') score += 30;
  } else {
    score += flood;
  }
  return Math.round(score);
}

function levelOf(score) {
  if (score >= 90) return 'critical';
  if (score >= 65) return 'high';
  if (score >= 40) return 'medium';
  return 'low';
}

module.exports = { gatherFactors, computeScore, levelOf };