const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');

const app = express();
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

app.use(cors());
app.use(express.json());

// Подключаем роуты
const authRoutes = require('./routes/auth');
const ticketRoutes = require('./routes/tickets'); // <-- ДОБАВИЛИ ЭТУ СТРОКУ

app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes); // <-- И ЭТУ СТРОКУ


app.get('/', (req, res) => {
  res.send('API is running...');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});