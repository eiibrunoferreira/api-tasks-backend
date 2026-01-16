import express from 'express'
import cors from 'cors'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const app = express()

app.use(cors())
app.use(express.json())

// =======================
// REGISTER
// =======================
app.post('/Register', async (req, res) => {
  try {
    const { name, email, password } = req.body

    // validação básica
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Dados inválidos' })
    }

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password, // depois vamos criptografar
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    })

    return res.status(201).json(user)
  } catch (error) {
    // email duplicado
    if (error.code === 'P2002') {
      return res.status(409).json({ message: 'Email já cadastrado' })
    }

    console.error('Erro ao registrar usuário:', error)
    return res.status(500).json({ message: 'Erro interno do servidor' })
  }
})

// =======================
// LIST USERS (DEV)
// =======================
app.get('/Register', async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
      },
    })

    return res.status(200).json(users)
  } catch (error) {
    console.error('Erro ao listar usuários:', error)
    return res.status(500).json({ message: 'Erro ao buscar usuários' })
  }
})



// =======================
// LOGIN
// =======================
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    // validação básica
    if (!email || !password) {
      return res.status(400).json({ message: 'Email e senha são obrigatórios' })
    }

    // procura usuário pelo email
    const user = await prisma.user.findUnique({
      where: { email },
    })

    // email não encontrado
    if (!user) {
      return res.status(401).json({ message: 'Email ou senha inválidos' })
    }

    // senha incorreta (SEM CRIPTOGRAFIA POR ENQUANTO)
    if (user.password !== password) {
      return res.status(401).json({ message: 'Email ou senha inválidos' })
    }

    // login OK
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
const PORT = 3000
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`)
})


/*
eiibrunoferreira
zn29pjxskdLbAN9x
*/