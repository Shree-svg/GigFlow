import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import User from '../models/User';
import Lead from '../models/Lead';
import { UserRole, LeadStatus, LeadSource } from '../types';
import { demoSeedingAllowed } from '../utils/demoSeed';

const MONGO_URI = process.env.MONGO_URI!;

const run = async () => {
  // Despite the name this must never run against a real production DB by
  // default: it wipes users/leads and recreates known-password demo
  // accounts. Requires SEED_DEMO_ACCOUNTS=true, plus
  // SEED_DEMO_IN_PRODUCTION=true when NODE_ENV=production.
  if (!demoSeedingAllowed()) return;
  if (!MONGO_URI) throw new Error('MONGO_URI environment variable is not defined');
  await mongoose.connect(MONGO_URI);
  console.log('Connected to DB');
  await User.deleteMany({});
  await Lead.deleteMany({});
  const admin = await User.create({ name: 'Elena Rostova', email: 'admin@smartleads.com', password: 'Password123', role: UserRole.ADMIN });
  const sales1 = await User.create({ name: 'Sarah Connor', email: 'sales@smartleads.com', password: 'Password123', role: UserRole.SALES });
  const sales2 = await User.create({ name: 'Marcus Wright', email: 'marcus@smartleads.com', password: 'Password123', role: UserRole.SALES });
  await Lead.create([
    { name: 'John Miller', email: 'john@techcorp.com', status: LeadStatus.NEW, source: LeadSource.WEBSITE, createdBy: sales1._id },
    { name: 'Alice Smith', email: 'alice@designco.io', status: LeadStatus.CONTACTED, source: LeadSource.INSTAGRAM, createdBy: sales1._id },
    { name: 'Bob Johnson', email: 'bob@salesforce.org', status: LeadStatus.QUALIFIED, source: LeadSource.REFERRAL, createdBy: admin._id },
    { name: 'Nikola Tesla', email: 'nikola@currents.io', status: LeadStatus.NEW, source: LeadSource.WEBSITE, createdBy: admin._id },
    { name: 'Grace Hopper', email: 'grace@compiler.edu', status: LeadStatus.QUALIFIED, source: LeadSource.WEBSITE, createdBy: sales2._id },
  ]);
  console.log('✅ Seeded demo accounts (passwords are not printed; see seed source, throwaway DBs only).');
  await mongoose.disconnect();
};

run().catch(console.error);
