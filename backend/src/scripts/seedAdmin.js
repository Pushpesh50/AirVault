import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import { User } from '../models/User.js';

const targetEmail = process.argv[2]?.trim().toLowerCase();

async function run() {
  await connectDatabase();

  if (targetEmail) {
    const existing = await User.findOne({ email: targetEmail });
    if (!existing) {
      console.error(`No user found with email: ${targetEmail}`);
      process.exitCode = 1;
      return;
    }

    existing.role = 'admin';
    existing.isActive = true;
    await existing.save();
    console.info(`Promoted ${existing.email} to admin.`);
    return;
  }

  const email = (process.env.ADMIN_EMAIL || 'admin@airvault.local').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'Admin@12345';
  const name = process.env.ADMIN_NAME || 'AirVault Admin';

  let admin = await User.findOne({ email });
  if (admin) {
    admin.role = 'admin';
    admin.isActive = true;
    await admin.save();
    console.info(`Existing user ${admin.email} is ready as admin.`);
    return;
  }

  admin = await User.create({
    name,
    email,
    password,
    role: 'admin',
    companyName: 'Advanced Air Parts Pty Ltd',
  });

  console.info(`Created admin account: ${admin.email}`);
  if (!process.env.ADMIN_PASSWORD) {
    console.info(`Default dev password: ${password}`);
  }
}

try {
  await run();
} finally {
  await mongoose.disconnect();
}
