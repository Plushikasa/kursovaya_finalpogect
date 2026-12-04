const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const router = express.Router();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

router.post('/', protect, async (req, res) => {
  const { title, description } = req.body;
  if (!title || !description) return res.status(400).json({ message: 'Заполните все поля' });

  try {
    const ticket = await prisma.ticket.create({
      data: { 
        title, 
        description, 
        userId: req.user.userId,
        history: {
          create: { status: 'NEW' }
        }
      }
    });
    res.status(201).json(ticket);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при создании' });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    let tickets;
    const includeOptions = { 
      user: { select: { fullName: true } },
      history: { orderBy: { createdAt: 'desc' } }
    };

    if (req.user.role === 'ADMIN') {
      tickets = await prisma.ticket.findMany({ include: includeOptions, orderBy: { createdAt: 'desc' } });
    } else {
      tickets = await prisma.ticket.findMany({ where: { userId: req.user.userId }, include: includeOptions, orderBy: { createdAt: 'desc' } });
    }
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при загрузке' });
  }
});

router.put('/:id', protect, async (req, res) => {
  const { id } = req.params;
  const { title, description } = req.body;
  if (!title || !description) return res.status(400).json({ message: 'Заполните все поля' });

  try {
    const ticket = await prisma.ticket.findUnique({ where: { id: parseInt(id) } });
    if (!ticket) return res.status(404).json({ message: 'Заявка не найдена' });
    if (ticket.userId !== req.user.userId) return res.status(403).json({ message: 'Нет прав' });
    if (ticket.status !== 'NEW') return res.status(400).json({ message: 'Редактировать можно только новые заявки' });

    const updated = await prisma.ticket.update({
      where: { id: parseInt(id) },
      data: { title, description }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при обновлении' });
  }
});


router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const validStatuses = ['NEW', 'IN_PROGRESS', 'CLOSED'];
  
  if (!validStatuses.includes(status)) return res.status(400).json({ message: 'Неверный статус' });

  try {
    const ticket = await prisma.ticket.findUnique({ where: { id: parseInt(id) } });
    if (!ticket) return res.status(404).json({ message: 'Заявка не найдена' });
    if (ticket.status === status) return res.json(ticket);

    const updated = await prisma.ticket.update({ 
      where: { id: parseInt(id) }, 
      data: { 
        status,
        history: {
          create: { status }
        }
      } 
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при смене статуса' });
  }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  const { id } = req.params;
  try {
    const ticket = await prisma.ticket.findUnique({ where: { id: parseInt(id) } });
    if (!ticket) return res.status(404).json({ message: 'Заявка не найдена' });

    await prisma.ticket.delete({ where: { id: parseInt(id) } });
    res.json({ message: 'Удалено' });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при удалении' });
  }
});

module.exports = router;