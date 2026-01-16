import express from 'express'
import cors from 'cors'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const app = express()

// =======================
// MIDDLEWARES
// =======================
app.use(express.json())

app.use(
  cors({
    origin: '*', // depois podemos restringir
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  })
)

// =======================
// REGISTER
// =======================
app.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Dados inválidos' })
    }

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password, // depois criptografamos
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    })

    return res.status(201).json(user)
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ message: 'Email já cadastrado' })
    }

    console.error(error)
    return res.status(500).json({ message: 'Erro interno do servidor' })
  }
})

// =======================
// LOGIN
// =======================
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ message: 'Dados inválidos' })
    }

    const user = await prisma.user.findUnique({
      where: { email },
    })

    if (!user || user.password !== password) {
      return res.status(401).json({ message: 'Email ou senha inválidos' })
    }

    return res.status(200).json({
      id: user.id,
      name: user.name,
      email: user.email,
    })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: 'Erro interno do servidor' })
  }
})

// =======================
// HEALTH CHECK
// =======================
app.get('/', (req, res) => {
  res.send('🚀 API rodando com sucesso!')
})

// =======================
// SERVER
// =======================
const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`)
})
