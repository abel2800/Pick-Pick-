import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@pickpick.app' },
    update: {},
    create: {
      email: 'admin@pickpick.app',
      passwordHash: adminPassword,
      fullName: 'Admin User',
      isDriver: false,
      phone: '+251911000000'
    }
  });

  console.log('Created admin user:', admin.email);

  // Create sample drivers
  const drivers = [
    {
      email: 'driver1@pickpick.app',
      passwordHash: await bcrypt.hash('driver123', 10),
      fullName: 'Ahmed Hassan',
      phone: '+251911111111',
      isDriver: true
    },
    {
      email: 'driver2@pickpick.app',
      passwordHash: await bcrypt.hash('driver123', 10),
      fullName: 'Fatima Ali',
      phone: '+251922222222',
      isDriver: true
    },
    {
      email: 'driver3@pickpick.app',
      passwordHash: await bcrypt.hash('driver123', 10),
      fullName: 'Mekonnen Tadesse',
      phone: '+251933333333',
      isDriver: true
    }
  ];

  for (const driverData of drivers) {
    const driver = await prisma.user.upsert({
      where: { email: driverData.email },
      update: {},
      create: driverData
    });

    // Create driver profile
    await prisma.profile.upsert({
      where: { userId: driver.id },
      update: {},
      create: {
        userId: driver.id,
        bio: `Professional driver in Addis Ababa`,
        rating: 4.5 + Math.random() * 0.5
      }
    });

    // Create vehicle
    await prisma.vehicle.upsert({
      where: { driverId: driver.id },
      update: {},
      create: {
        driverId: driver.id,
        plate: `AA ${Math.floor(Math.random() * 900) + 100} ${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${Math.floor(Math.random() * 900) + 100}`,
        model: ['Toyota Corolla', 'Honda Civic', 'Hyundai Elantra', 'Ford Focus'][Math.floor(Math.random() * 4)],
        color: ['White', 'Black', 'Silver', 'Blue', 'Red'][Math.floor(Math.random() * 5)],
        seats: 4
      }
    });

    console.log(`Created driver: ${driver.fullName} with vehicle`);
  }

  // Create sample riders
  const riders = [
    {
      email: 'rider1@pickpick.app',
      passwordHash: await bcrypt.hash('rider123', 10),
      fullName: 'Alemayehu Kebede',
      phone: '+251944444444',
      isDriver: false
    },
    {
      email: 'rider2@pickpick.app',
      passwordHash: await bcrypt.hash('rider123', 10),
      fullName: 'Hanan Mohamed',
      phone: '+251955555555',
      isDriver: false
    }
  ];

  for (const riderData of riders) {
    const rider = await prisma.user.upsert({
      where: { email: riderData.email },
      update: {},
      create: riderData
    });

    // Create rider profile
    await prisma.profile.upsert({
      where: { userId: rider.id },
      update: {},
      create: {
        userId: rider.id,
        bio: 'Frequent rider in Addis Ababa',
        rating: 5.0
      }
    });

    console.log(`Created rider: ${rider.fullName}`);
  }

  // Create sample rides
  const sampleRides = [
    {
      riderId: (await prisma.user.findUnique({ where: { email: 'rider1@pickpick.app' } }))!.id,
      driverId: (await prisma.user.findUnique({ where: { email: 'driver1@pickpick.app' } }))!.id,
      originLat: 9.0054,
      originLng: 38.7636,
      originAddr: 'Bole, Addis Ababa',
      destLat: 9.0192,
      destLng: 38.8019,
      destAddr: 'Piassa, Addis Ababa',
      distanceKm: 8.5,
      durationSec: 1800,
      fare: 150.0,
      status: 'COMPLETED' as const
    },
    {
      riderId: (await prisma.user.findUnique({ where: { email: 'rider2@pickpick.app' } }))!.id,
      driverId: (await prisma.user.findUnique({ where: { email: 'driver2@pickpick.app' } }))!.id,
      originLat: 9.0331,
      originLng: 38.7498,
      originAddr: 'Kazanchis, Addis Ababa',
      destLat: 8.9806,
      destLng: 38.7578,
      destAddr: 'Merkato, Addis Ababa',
      distanceKm: 12.3,
      durationSec: 2400,
      fare: 220.0,
      status: 'COMPLETED' as const
    }
  ];

  for (const rideData of sampleRides) {
    const ride = await prisma.ride.create({
      data: rideData
    });

    // Create payment for completed rides
    if (rideData.status === 'COMPLETED') {
      await prisma.payment.create({
        data: {
          rideId: ride.id,
          amount: rideData.fare!,
          method: Math.random() > 0.5 ? 'TELEBIRR' : 'CBE',
          status: 'SUCCESS'
        }
      });
    }

    console.log(`Created sample ride: ${ride.id}`);
  }

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
