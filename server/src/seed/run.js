import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabase } from './seed.js';

const force = process.argv.includes('--force');

try {
  await connectDB();
  await seedDatabase({ force });
  await disconnectDB();
  process.exit(0);
} catch (error) {
  console.error('[seed] failed:', error);
  await disconnectDB().catch(() => {});
  process.exit(1);
}
