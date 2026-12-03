const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// 1. СОЗДАТЬ ЗАЯВКУ (Доступно любому авторизованному пользователю)
router.post('/', protect, async (req, res) => {
  const { title, description } = req.body;
  try {
    const ticket = await prisma.ticket.create({
      data: {
        title,
        description,
        userId: req.user.userId
      }
    });
    res.status(201).json(ticket);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// 2. ПОЛУЧИТЬ ВСЕ ЗАЯВКИ (Админ видит все, юзер - только свои)
router.get('/', protect, async (req, res) => {
  try {
    let tickets;
    if (req.user.role === 'ADMIN') {
      // Админ видит все заявки
      tickets = await prisma.ticket.findMany({ include: { user: { select: { email: true } } } });
    } else {
      // Юзер видит только свои
      tickets = await prisma.ticket.findMany({ where: { userId: req.user.userId } });
    }
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// 3. ИЗМЕНИТЬ СТАТУС (Только для админа)
router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const updatedTicket = await prisma.ticket.update({
      where: { id: parseInt(id) },
      data: { status }
    });
    res.json(updatedTicket);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// 4. УДАЛИТЬ ЗАЯВКУ (Только для админа)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.ticket.delete({ where: { id: parseInt(id) } });
    res.json({ message: 'Ticket deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;