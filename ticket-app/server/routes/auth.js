const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const router = express.Router();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

router.post('/register', async (req, res) => {
  const { email, password, fullName, phone } = req.body;
  
  if (!email || !password || !fullName || !phone) {
    return res.status(400).json({ message: 'Все поля обязательны для заполнения' });
  }

  if (/[а-яА-ЯёЁ]/.test(email)) {
    return res.status(400).json({ message: 'Email должен содержать только латинские буквы' });
  }

  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  if (!passwordRegex.test(password)) {
    return res.status(400).json({ message: 'Пароль слишком простой. Нужны: 8+ символов, заглавные, строчные, цифры и спецсимволы.' });
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ message: 'Пользователь с таким email уже существует' });

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await prisma.user.create({
      data: { 
        email, 
        passwordHash, 
        fullName, 
        phone, 
        role: 'USER' 
      }
    });

    res.status(201).json({ message: 'Пользователь успешно создан', userId: newUser.id });
  } catch (error) {
    console.error("ОШИБКА БД ПРИ РЕГИСТРАЦИИ:", error); 
    res.status(500).json({ message: 'Ошибка сервера', details: error.message }); 
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(400).json({ message: 'Неверный email или пароль' });

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) return res.status(400).json({ message: 'Неверный email или пароль' });


    const token = jwt.sign(
      { userId: user.id, role: user.role }, 
      process.env.JWT_SECRET, 
      { expiresIn: '1d' }
    );
    
    res.json({ 
      token, 
      user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role } 
    });
  } catch (error) {
    console.error("ОШИБКА БД ПРИ ЛОГИНЕ:", error);
    res.status(500).json({ message: 'Ошибка сервера', details: error.message });
  }
});

module.exports = router;