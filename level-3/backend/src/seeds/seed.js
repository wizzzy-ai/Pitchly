import 'dotenv/config';
import { connectDatabase } from '../config/database.js';
import { seedPitches } from './pitches.js';
import { seedTeams } from './teams.js';
import { seedMatches } from './matches.js';

async function seed() {
  try {
    console.log('🌱 Starting database seed...');
    await connectDatabase();
    
    await seedTeams();
    await seedPitches();
    await seedMatches();
    
    console.log('✅ Database seeding completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
}

seed();
