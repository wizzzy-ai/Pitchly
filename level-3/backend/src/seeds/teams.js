import Team from '../models/Team.js';

const teams = [
  {
    name: 'Lagos City FC',
    shortName: 'LAG',
    logo: '<circle cx="12" cy="12" r="10" fill="#00854A"/><text x="12" y="16" text-anchor="middle" fill="white" font-size="8" font-weight="bold">LAG</text>',
    city: 'Lagos',
    state: 'Lagos',
  },
  {
    name: 'Abuja United',
    shortName: 'ABJ',
    logo: '<circle cx="12" cy="12" r="10" fill="#005C32"/><text x="12" y="16" text-anchor="middle" fill="white" font-size="8" font-weight="bold">ABJ</text>',
    city: 'Abuja',
    state: 'FCT',
  },
  {
    name: 'Port Harcourt Dolphins',
    shortName: 'PHD',
    logo: '<circle cx="12" cy="12" r="10" fill="#071C12"/><text x="12" y="16" text-anchor="middle" fill="white" font-size="7" font-weight="bold">PHD</text>',
    city: 'Port Harcourt',
    state: 'Rivers',
  },
  {
    name: 'Ibadan Warriors',
    shortName: 'IBW',
    logo: '<circle cx="12" cy="12" r="10" fill="#F5F9F6"/><text x="12" y="16" text-anchor="middle" fill="#00854A" font-size="7" font-weight="bold">IBW</text>',
    city: 'Ibadan',
    state: 'Oyo',
  },
  {
    name: 'Enugu Rangers',
    shortName: 'ENG',
    logo: '<circle cx="12" cy="12" r="10" fill="#DCE8E0"/><text x="12" y="16" text-anchor="middle" fill="#071C12" font-size="7" font-weight="bold">ENG</text>',
    city: 'Enugu',
    state: 'Enugu',
  },
  {
    name: 'Kaduna Knights',
    shortName: 'KAD',
    logo: '<circle cx="12" cy="12" r="10" fill="#64746B"/><text x="12" y="16" text-anchor="middle" fill="white" font-size="8" font-weight="bold">KAD</text>',
    city: 'Kaduna',
    state: 'Kaduna',
  },
];

export async function seedTeams() {
  const count = await Team.countDocuments();
  if (count > 0) {
    console.log(`Teams already seeded (${count} records). Skipping.`);
    return;
  }
  
  await Team.insertMany(teams);
  console.log(`✅ Seeded ${teams.length} teams`);
}
