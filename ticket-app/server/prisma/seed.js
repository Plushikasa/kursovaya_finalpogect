const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function main() {
  // Проверяем, что переменная загрузилась
  if (!process.env.DATABASE_URL) {
    console.error('❌ Ошибка: DATABASE_URL не найден в .env файле!');
    process.exit(1);
  }

  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  const prisma = new PrismaClient({ adapter });

  try {
    const adminEmail = 'admin@company.com';
    const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
    
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash('Admin123!', 10);
      await prisma.user.create({
        data: { 
          email: adminEmail, 
          passwordHash, 
          fullName: 'Главный Администратор', 
          phone: '+7(999)000-00-00', 
          role: 'ADMIN' 
        }
      });
      console.log('✅ Админ успешно создан!');
      console.log('   Email: admin@company.com');
      console.log('   Пароль: Admin123!');
    } else {
      console.log('ℹ️ Админ уже существует в базе данных.');
    }
  } catch (error) {
    console.error('❌ Произошла ошибка при выполнении сида:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();