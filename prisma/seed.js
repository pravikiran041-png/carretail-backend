const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🚗 Seeding DriveUSA database...\n');

  // 1. Create a seed dealer user
  const hashedPassword = await bcrypt.hash('dealer123', 10);

  const seedUser = await prisma.user.upsert({
    where: { email: 'dealer@driveusa.com' },
    update: {},
    create: {
      email: 'dealer@driveusa.com',
      password: hashedPassword,
      firstName: 'Premium',
      lastName: 'Motors',
      role: 'DEALER',
    },
  });

  const seedDealer = await prisma.dealer.upsert({
    where: { userId: seedUser.id },
    update: {},
    create: {
      userId: seedUser.id,
      businessName: 'Premium Motors USA',
      address: '1200 Auto Mall Drive',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90001',
      licenseNumber: 'DLR-USA-0001',
      isVerified: true,
    },
  });

  console.log(`✅ Dealer: ${seedDealer.businessName} (${seedUser.email})`);

  // 2. Sample vehicles with Unsplash HD images
  const vehicles = [
    {
      title: '2024 Tesla Model 3 Long Range',
      make: 'Tesla',
      model: 'Model 3',
      year: 2024,
      price: 42990,
      mileage: 850,
      color: 'Pearl White',
      transmission: 'Automatic',
      fuelType: 'Electric',
      bodyType: 'Sedan',
      description: 'Pristine condition Tesla Model 3 Long Range with Autopilot. Single owner, garaged. Full self-driving capability included. Premium interior with white seats.',
      images: [
        'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800&q=80',
        'https://images.unsplash.com/photo-1554744512-d6c603f27c54?w=800&q=80',
      ],
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90001',
    },
    {
      title: '2023 BMW M4 Competition',
      make: 'BMW',
      model: 'M4',
      year: 2023,
      price: 78500,
      mileage: 4200,
      color: 'Isle of Man Green',
      transmission: 'Automatic',
      fuelType: 'Gasoline',
      bodyType: 'Coupe',
      description: 'Stunning BMW M4 Competition with M Carbon bucket seats, carbon fiber roof, and M Driver\'s Package. Track-ready beast with 503 HP twin-turbo inline-6.',
      images: [
        'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=800&q=80',
        'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&q=80',
      ],
      city: 'Miami',
      state: 'FL',
      zipCode: '33101',
    },
    {
      title: '2024 Ford Mustang GT Premium',
      make: 'Ford',
      model: 'Mustang GT',
      year: 2024,
      price: 44990,
      mileage: 1500,
      color: 'Grabber Blue',
      transmission: 'Manual',
      fuelType: 'Gasoline',
      bodyType: 'Coupe',
      description: 'All-new 7th gen Mustang GT with the legendary 5.0L Coyote V8 producing 480 HP. 6-speed manual, Performance Pack, active exhaust, and MagneRide suspension.',
      images: [
        'https://images.unsplash.com/photo-1584345604476-8ec5f82d661f?w=800&q=80',
        'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800&q=80',
      ],
      city: 'Dallas',
      state: 'TX',
      zipCode: '75201',
    },
    {
      title: '2023 Mercedes-Benz GLE 450',
      make: 'Mercedes-Benz',
      model: 'GLE 450',
      year: 2023,
      price: 67800,
      mileage: 8900,
      color: 'Obsidian Black',
      transmission: 'Automatic',
      fuelType: 'Hybrid',
      bodyType: 'SUV',
      description: 'Luxury SUV with 48V mild-hybrid powertrain. AMG Line exterior, Burmester sound system, panoramic sunroof, and MBUX infotainment with augmented reality navigation.',
      images: [
        'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800&q=80',
        'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800&q=80',
      ],
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
    },
    {
      title: '2024 Porsche 911 Carrera S',
      make: 'Porsche',
      model: '911 Carrera S',
      year: 2024,
      price: 124900,
      mileage: 600,
      color: 'GT Silver',
      transmission: 'Automatic',
      fuelType: 'Gasoline',
      bodyType: 'Coupe',
      description: 'Iconic 911 Carrera S with 3.0L twin-turbo flat-6, 443 HP, PDK transmission, sport exhaust, PASM suspension, and Sport Chrono Package. Virtually new.',
      images: [
        'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80',
        'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800&q=80',
      ],
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94102',
    },
    {
      title: '2023 Toyota RAV4 Hybrid XSE',
      make: 'Toyota',
      model: 'RAV4 Hybrid',
      year: 2023,
      price: 36450,
      mileage: 12000,
      color: 'Blueprint',
      transmission: 'Automatic',
      fuelType: 'Hybrid',
      bodyType: 'SUV',
      description: 'America\'s best-selling SUV in hybrid trim. All-wheel drive, 40 MPG combined, heated steering wheel, JBL audio, panoramic moonroof, and Toyota Safety Sense 2.5+.',
      images: [
        'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&q=80',
        'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&q=80',
      ],
      city: 'Chicago',
      state: 'IL',
      zipCode: '60601',
    },
    {
      title: '2024 Chevrolet Corvette Stingray',
      make: 'Chevrolet',
      model: 'Corvette',
      year: 2024,
      price: 69995,
      mileage: 300,
      color: 'Torch Red',
      transmission: 'Automatic',
      fuelType: 'Gasoline',
      bodyType: 'Coupe',
      description: 'Mid-engine American supercar. 6.2L V8 with 490 HP, Z51 Performance Package, magnetic ride control, carbon fiber aero, and performance data recorder. Barely driven.',
      images: [
        'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&q=80',
        'https://images.unsplash.com/photo-1525609004556-c46c137f6754?w=800&q=80',
      ],
      city: 'Las Vegas',
      state: 'NV',
      zipCode: '89101',
    },
    {
      title: '2023 Audi Q5 Sportback Premium Plus',
      make: 'Audi',
      model: 'Q5 Sportback',
      year: 2023,
      price: 52400,
      mileage: 6500,
      color: 'Navarra Blue',
      transmission: 'Automatic',
      fuelType: 'Gasoline',
      bodyType: 'SUV',
      description: 'Sleek coupe-style luxury SUV. Quattro AWD, virtual cockpit, Bang & Olufsen 3D audio, S line sport package, adaptive cruise, and matrix LED headlights.',
      images: [
        'https://images.unsplash.com/photo-1606611013016-969c19ba27ea?w=800&q=80',
        'https://images.unsplash.com/photo-1542362567-b07e54358753?w=800&q=80',
      ],
      city: 'Seattle',
      state: 'WA',
      zipCode: '98101',
    },
  ];

  // 3. Insert vehicles
  for (const vehicle of vehicles) {
    const existing = await prisma.car.findFirst({
      where: { title: vehicle.title, dealerId: seedDealer.id },
    });

    if (!existing) {
      await prisma.car.create({
        data: {
          dealerId: seedDealer.id,
          ...vehicle,
          status: 'APPROVED',
          isAvailable: true,
        },
      });
      console.log(`  ✅ ${vehicle.title}`);
    } else {
      console.log(`  ⏭️  ${vehicle.title} (already exists)`);
    }
  }

  console.log('\n🎉 Seeding complete! 8 premium vehicles added.');
  console.log('   Dealer login: dealer@driveusa.com / dealer123\n');
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
