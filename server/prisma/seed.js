import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function findOrCreateUser({ email, create }) {
  const existingUser = await db.user.findUnique({ where: { email } });
  return existingUser || db.user.create({ data: await create() });
}

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@ratewise.local";
  const admin = await findOrCreateUser({
    email: adminEmail,
    create: async () => ({
      name: process.env.ADMIN_NAME || "RateWise Administrator",
      email: adminEmail,
      password: await bcrypt.hash(process.env.ADMIN_PASSWORD || "ChangeMe123!", 12),
      role: "ADMIN",
    }),
  });

  const owner = await findOrCreateUser({
    email: "owner@ratewise.local",
    create: async () => ({
      name: "Jordan Store Owner Account",
      email: "owner@ratewise.local",
      address: "12 Market Street, Austin, TX",
      password: await bcrypt.hash("OwnerPass1!", 12),
      role: "STORE_OWNER",
    }),
  });

  await findOrCreateUser({
    email: "user@ratewise.local",
    create: async () => ({
      name: "Taylor Customer Account",
      email: "user@ratewise.local",
      address: "Austin, TX",
      password: await bcrypt.hash("UserPass1!", 12),
      role: "USER",
    }),
  });

  const sampleStores = [
    {
      name: "Northstar Coffee House",
      email: "hello@northstar.example",
      address: "1201 East 6th Street, Austin, TX",
    },
    {
      name: "Juniper & Grain Market",
      email: "team@juniper.example",
      address: "405 Congress Avenue, Austin, TX",
    },
    {
      name: "Common Ground Books",
      email: "books@commonground.example",
      address: "88 South Lamar Blvd, Austin, TX",
    },
  ];

  for (const store of sampleStores) {
    const existingStore = await db.store.findFirst({
      where: { name: store.name },
    });
    if (!existingStore) {
      await db.store.create({ data: { ...store, ownerId: owner.id } });
    }
  }

  console.log(
    `Seeded admin ${admin.email}; development accounts owner@ratewise.local / OwnerPass1!, user@ratewise.local / UserPass1!`,
  );
}

main()
  .catch((error) => {
    console.error("Database seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
