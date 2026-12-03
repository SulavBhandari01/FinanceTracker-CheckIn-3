import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const currencies = [
  ['USD', 'United States Dollar', '$'],
  ['EUR', 'Euro', '€'],
  ['GBP', 'British Pound', '£'],
  ['AUD', 'Australian Dollar', 'A$'],
  ['CAD', 'Canadian Dollar', 'C$'],
  ['INR', 'Indian Rupee', '₹'],
  ['NPR', 'Nepalese Rupee', 'रु'],
].map(([code, name, symbol]) => ({ code, name, symbol }));

await prisma.currency.createMany({ data: currencies, skipDuplicates: true });
console.log(`Seeded ${currencies.length} currencies.`);
await prisma.$disconnect();
