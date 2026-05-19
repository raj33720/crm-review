import { faker } from '@faker-js/faker';
import bcrypt from 'bcrypt';
import { Lead } from '../modules/leads/leads.model.js';
import { User } from '../modules/users/users.model.js';
import { connectDB } from '../config/db.js';

const LEAD_COUNT = 15000;
const BATCH_SIZE = 1000;
const SEED_PASSWORD = 'Password@123';

async function seed() {
  await connectDB();

  // Clean existing data
  await Lead.deleteMany({});
  await User.deleteMany({});
  console.log('[Seed] Cleared existing data');

  // Hash a real password so seeded users can actually log in
  const hashedPassword = await bcrypt.hash(SEED_PASSWORD, 10);

  // Create an admin user
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@crm.com',
    password: SEED_PASSWORD, // Will be hashed by pre-save hook
    role: 'admin',
  });
  console.log(`[Seed] Admin created: admin@crm.com / ${SEED_PASSWORD}`);

  // Create sample sales reps (bypass pre-save hook with insertMany for speed)
  const salesReps = await User.insertMany(
    Array.from({ length: 5 }, () => ({
      name: faker.person.fullName(),
      email: faker.internet.email().toLowerCase(),
      password: hashedPassword,
      role: 'sales_rep',
    }))
  );

  const ownerIds = [admin._id, ...salesReps.map((o) => o._id)];
  const statuses = ['New', 'Contacted', 'Qualified', 'Lost', 'Won'];

  console.log('[Seed] Starting leads generation...');
  for (let i = 0; i < LEAD_COUNT; i += BATCH_SIZE) {
    const batch = Array.from(
      { length: Math.min(BATCH_SIZE, LEAD_COUNT - i) },
      () => ({
        name: faker.person.fullName(),
        email: faker.internet.email(),
        company: faker.company.name(),
        status: faker.helpers.arrayElement(statuses),
        owner: faker.helpers.arrayElement(ownerIds),
        createdAt: faker.date.between({ from: '2024-01-01', to: '2026-05-17' }),
      })
    );

    await Lead.insertMany(batch, { ordered: false });
    console.log(`[Seed] ${Math.min(i + BATCH_SIZE, LEAD_COUNT)} / ${LEAD_COUNT} leads`);
  }

  console.log('\n[Seed] Complete!');
  console.log('[Seed] Login credentials:');
  console.log(`  Admin:     admin@crm.com / ${SEED_PASSWORD}`);
  console.log(`  Sales Rep: ${salesReps[0].email} / ${SEED_PASSWORD}`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('[Seed] Error:', err);
  process.exit(1);
});
