import 'dotenv/config';

import { prisma, pool } from './src/lib/db';
import { hashPassword } from 'better-auth/crypto';

async function main() {
  const email = 'admin@phuquoc.jobs';
  const password = 'password123';
  
  console.log(`Setting up admin account: ${email}...`);
  console.log(`Connecting to: ${process.env.DATABASE_URL}`);

  try {
    // 1. Hash the password
    const hashedPassword = await hashPassword(password);

    // 2. Check if user already exists
    let user = await prisma.user.findUnique({
      where: { email },
    });

    if (user) {
      console.log('User already exists, updating role and status...');
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          role: 'ADMIN',
          isActive: true,
          isLocked: false,
        },
      });

      // Update or create credential account
      const existingAccount = await prisma.account.findFirst({
        where: { userId: user.id, providerId: 'credential' },
      });

      if (existingAccount) {
        await prisma.account.update({
          where: { id: existingAccount.id },
          data: { password: hashedPassword },
        });
      } else {
        await prisma.account.create({
          data: {
            userId: user.id,
            accountId: user.id,
            providerId: 'credential',
            password: hashedPassword,
          },
        });
      }
      console.log('Admin account updated successfully!');
    } else {
      console.log('Creating new admin user...');
      user = await prisma.user.create({
        data: {
          name: 'System Admin',
          email,
          emailVerified: true,
          role: 'ADMIN',
          isActive: true,
          isLocked: false,
        },
      });

      await prisma.account.create({
        data: {
          userId: user.id,
          accountId: user.id,
          providerId: 'credential',
          password: hashedPassword,
        },
      });
      console.log('Admin account created successfully!');
    }

    console.log('\n--- Admin Credentials ---');
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
    console.log('-------------------------\n');

  } catch (error) {
    console.error('Failed to seed admin user:', error);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main();
