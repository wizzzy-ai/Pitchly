import Match from '../models/Match.js';
import Team from '../models/Team.js';

const formatDate = (date) => {
  const d = new Date(date);
  return d.toISOString().split('T')[0];
};

const getFutureDate = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

const matches = [
  {
    homeTeam: 'Lagos City FC',
    awayTeam: 'Abuja United',
    competition: 'Pitchly Premier League',
    stadium: 'Lagos National Stadium',
    location: 'Lagos',
    kickoffAt: getFutureDate(3),
    description: 'High-stakes encounter between two top contenders in the league.',
    bannerImage: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=1200&q=80',
    status: 'upcoming',
    ticketCategories: [
      { name: 'Regular', price: 5000, totalQuantity: 5000, availableQuantity: 4200 },
      { name: 'Premium', price: 10000, totalQuantity: 2000, availableQuantity: 1500 },
      { name: 'VIP', price: 25000, totalQuantity: 500, availableQuantity: 380 },
      { name: 'VVIP', price: 50000, totalQuantity: 100, availableQuantity: 75 },
    ],
  },
  {
    homeTeam: 'Port Harcourt Dolphins',
    awayTeam: 'Ibadan Warriors',
    competition: 'Pitchly Premier League',
    stadium: 'Liberation Stadium',
    location: 'Port Harcourt',
    kickoffAt: getFutureDate(5),
    description: 'An exciting fixture as the Dolphins host the Warriors from Ibadan.',
    bannerImage: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=1200&q=80',
    status: 'upcoming',
    ticketCategories: [
      { name: 'Regular', price: 4500, totalQuantity: 4000, availableQuantity: 3500 },
      { name: 'Premium', price: 9000, totalQuantity: 1500, availableQuantity: 1200 },
      { name: 'VIP', price: 22000, totalQuantity: 400, availableQuantity: 300 },
      { name: 'VVIP', price: 45000, totalQuantity: 80, availableQuantity: 60 },
    ],
  },
  {
    homeTeam: 'Enugu Rangers',
    awayTeam: 'Kaduna Knights',
    competition: 'Pitchly Cup',
    stadium: 'Nnamdi Azikiwe Stadium',
    location: 'Enugu',
    kickoffAt: getFutureDate(7),
    description: 'Cup quarter-final match between Rangers and the visiting Knights.',
    bannerImage: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=1200&q=80',
    status: 'upcoming',
    ticketCategories: [
      { name: 'Regular', price: 4000, totalQuantity: 3500, availableQuantity: 2800 },
      { name: 'Premium', price: 8000, totalQuantity: 1200, availableQuantity: 900 },
      { name: 'VIP', price: 20000, totalQuantity: 300, availableQuantity: 220 },
      { name: 'VVIP', price: 40000, totalQuantity: 70, availableQuantity: 50 },
    ],
  },
  {
    homeTeam: 'Abuja United',
    awayTeam: 'Port Harcourt Dolphins',
    competition: 'Pitchly Premier League',
    stadium: 'Moshood Abiola Stadium',
    location: 'Abuja',
    kickoffAt: getFutureDate(10),
    description: 'United looks to maintain their home record against the Dolphins.',
    bannerImage: 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=1200&q=80',
    status: 'upcoming',
    ticketCategories: [
      { name: 'Regular', price: 5500, totalQuantity: 4500, availableQuantity: 3800 },
      { name: 'Premium', price: 11000, totalQuantity: 1800, availableQuantity: 1400 },
      { name: 'VIP', price: 27000, totalQuantity: 450, availableQuantity: 350 },
      { name: 'VVIP', price: 55000, totalQuantity: 90, availableQuantity: 70 },
    ],
  },
  {
    homeTeam: 'Ibadan Warriors',
    awayTeam: 'Lagos City FC',
    competition: 'Pitchly Premier League',
    stadium: 'Lekan Salami Stadium',
    location: 'Ibadan',
    kickoffAt: getFutureDate(12),
    description: 'Warriors face a tough challenge against the league leaders.',
    bannerImage: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?w=1200&q=80',
    status: 'upcoming',
    ticketCategories: [
      { name: 'Regular', price: 4800, totalQuantity: 4200, availableQuantity: 3600 },
      { name: 'Premium', price: 9500, totalQuantity: 1600, availableQuantity: 1300 },
      { name: 'VIP', price: 24000, totalQuantity: 420, availableQuantity: 320 },
      { name: 'VVIP', price: 48000, totalQuantity: 85, availableQuantity: 65 },
    ],
  },
  {
    homeTeam: 'Kaduna Knights',
    awayTeam: 'Enugu Rangers',
    competition: 'Pitchly Cup',
    stadium: 'Ahmadu Bello Stadium',
    location: 'Kaduna',
    kickoffAt: getFutureDate(14),
    description: 'Knights host Rangers in this crucial cup encounter.',
    bannerImage: 'https://images.unsplash.com/photo-1551958219-acbc608c6377?w=1200&q=80',
    status: 'upcoming',
    ticketCategories: [
      { name: 'Regular', price: 4200, totalQuantity: 3800, availableQuantity: 3100 },
      { name: 'Premium', price: 8500, totalQuantity: 1400, availableQuantity: 1100 },
      { name: 'VIP', price: 21000, totalQuantity: 350, availableQuantity: 260 },
      { name: 'VVIP', price: 42000, totalQuantity: 75, availableQuantity: 55 },
    ],
  },
  {
    homeTeam: 'Lagos City FC',
    awayTeam: 'Enugu Rangers',
    competition: 'Pitchly Premier League',
    stadium: 'Tafawa Balewa Square',
    location: 'Lagos',
    kickoffAt: getFutureDate(17),
    description: 'City FC continues their campaign against the resilient Rangers.',
    bannerImage: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=1200&q=80',
    status: 'upcoming',
    ticketCategories: [
      { name: 'Regular', price: 5200, totalQuantity: 4800, availableQuantity: 4000 },
      { name: 'Premium', price: 10500, totalQuantity: 1900, availableQuantity: 1500 },
      { name: 'VIP', price: 26000, totalQuantity: 480, availableQuantity: 360 },
      { name: 'VVIP', price: 52000, totalQuantity: 95, availableQuantity: 72 },
    ],
  },
  {
    homeTeam: 'Abuja United',
    awayTeam: 'Kaduna Knights',
    competition: 'Pitchly Premier League',
    stadium: 'Abuja Township Stadium',
    location: 'Abuja',
    kickoffAt: getFutureDate(20),
    description: 'Northern derby as United hosts the Knights.',
    bannerImage: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=1200&q=80',
    status: 'upcoming',
    ticketCategories: [
      { name: 'Regular', price: 4600, totalQuantity: 4100, availableQuantity: 3400 },
      { name: 'Premium', price: 9200, totalQuantity: 1700, availableQuantity: 1300 },
      { name: 'VIP', price: 23000, totalQuantity: 430, availableQuantity: 320 },
      { name: 'VVIP', price: 46000, totalQuantity: 86, availableQuantity: 64 },
    ],
  },
];

export async function seedMatches() {
  const count = await Match.countDocuments();
  if (count > 0) {
    console.log(`Matches already seeded (${count} records). Skipping.`);
    return;
  }
  
  const teamMap = {};
  const teams = await Team.find({});
  teams.forEach(team => {
    teamMap[team.name] = team._id;
  });
  
  const matchesWithIds = matches.map(match => ({
    ...match,
    homeTeam: teamMap[match.homeTeam],
    awayTeam: teamMap[match.awayTeam],
  }));
  
  await Match.insertMany(matchesWithIds);
  console.log(`✅ Seeded ${matches.length} matches`);
}
