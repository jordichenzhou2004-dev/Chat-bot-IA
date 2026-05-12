import bcrypt from 'bcryptjs'
import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import jwt from 'jsonwebtoken'
import { rateLimit } from 'express-rate-limit'

dotenv.config()

const app = express()
const PORT = Number.parseInt(process.env.API_PORT ?? '3001', 10)

const couchDbUrl = process.env.COUCHDB_URL ?? 'http://127.0.0.1:5984'
const couchDbName = process.env.COUCHDB_DB ?? 'login'
const couchDbUser = process.env.COUCHDB_USER ?? ''
const couchDbPassword = process.env.COUCHDB_PASSWORD ?? ''
const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-secret-change-in-production'
const JWT_EXPIRES_IN = '7d'

app.use(cors())
app.use(express.json())

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Demasiados intentos. Espera 15 minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
})

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { error: 'Demasiados registros desde esta IP. Espera 1 hora.' },
  standardHeaders: true,
  legacyHeaders: false,
})

function handleApiError(res, error, label) {
  console.error(`${label}:`, error)

  if (error instanceof Error && error.message.includes('(401)')) {
    return res.status(502).json({
      error:
        'CouchDB requiere autenticacion. Configura COUCHDB_USER y COUCHDB_PASSWORD en el archivo .env y reinicia la API.',
    })
  }

  return res.status(500).json({ error: 'internal server error' })
}

function buildAuthHeader() {
  if (!couchDbUser || !couchDbPassword) return null
  const raw = `${couchDbUser}:${couchDbPassword}`
  return `Basic ${Buffer.from(raw).toString('base64')}`
}

function buildHeaders() {
  const headers = { 'Content-Type': 'application/json' }
  const authHeader = buildAuthHeader()
  if (authHeader) headers.Authorization = authHeader
  return headers
}

function signToken(user) {
  return jwt.sign(
    {
      id: user._id ?? user.id,
      username: user.username,
      email: user.email,
      created_at: user.created_at,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN },
  )
}

async function getUserByUsername(username) {
  const findUrl = `${couchDbUrl}/${couchDbName}/_find`
  const response = await fetch(findUrl, {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify({
      selector: { username: { $eq: username } },
      limit: 1,
      fields: ['_id', 'username', 'email', 'password_hash', 'created_at'],
    }),
  })

  if (!response.ok) {
    const message = await response.text()
    throw new Error(`CouchDB _find failed (${response.status}): ${message}`)
  }

  const payload = await response.json()
  return payload.docs?.[0] ?? null
}

async function createUser({ username, email, password }) {
  const existingByUsername = await getUserByUsername(username)
  if (existingByUsername) {
    return { error: 'username already exists', status: 409 }
  }

  const findByEmailUrl = `${couchDbUrl}/${couchDbName}/_find`
  const findByEmail = await fetch(findByEmailUrl, {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify({
      selector: { email: { $eq: email } },
      limit: 1,
      fields: ['_id'],
    }),
  })

  if (!findByEmail.ok) {
    const message = await findByEmail.text()
    throw new Error(`CouchDB email lookup failed (${findByEmail.status}): ${message}`)
  }

  const emailPayload = await findByEmail.json()
  if (emailPayload.docs?.length > 0) {
    return { error: 'email already exists', status: 409 }
  }

  const passwordHash = await bcrypt.hash(password, 12)
  const now = new Date().toISOString().slice(0, 10)
  const docId = `user_${username}`
  const insertUrl = `${couchDbUrl}/${couchDbName}/${encodeURIComponent(docId)}`
  const insertResponse = await fetch(insertUrl, {
    method: 'PUT',
    headers: buildHeaders(),
    body: JSON.stringify({
      _id: docId,
      username,
      email,
      password_hash: passwordHash,
      created_at: now,
    }),
  })

  if (!insertResponse.ok) {
    const message = await insertResponse.text()
    throw new Error(`CouchDB insert failed (${insertResponse.status}): ${message}`)
  }

  return {
    user: { id: docId, username, email, created_at: now },
    status: 201,
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.get('/api/auth/verify', (req, res) => {
  const auth = req.headers.authorization
  if (!auth?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' })
  }
  try {
    const payload = jwt.verify(auth.slice(7), JWT_SECRET)
    return res.json({
      ok: true,
      user: {
        id: payload.id,
        username: payload.username,
        email: payload.email,
        created_at: payload.created_at,
      },
    })
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
})

app.post('/api/auth/login', loginLimiter, async (req, res) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({ error: 'username and password are required' })
    }

    const user = await getUserByUsername(username)

    if (!user) {
      return res.status(401).json({ error: 'invalid credentials' })
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash)

    if (!passwordMatches) {
      return res.status(401).json({ error: 'invalid credentials' })
    }

    const token = signToken(user)

    return res.json({
      ok: true,
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        created_at: user.created_at,
      },
    })
  } catch (error) {
    return handleApiError(res, error, 'Login error')
  }
})

app.post('/api/auth/register', registerLimiter, async (req, res) => {
  try {
    const { username, email, password } = req.body

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'username, email and password are required' })
    }

    if (password.length < 8) {
      return res.status(400).json({ error: 'password must have at least 8 characters' })
    }

    const created = await createUser({ username, email, password })

    if (created.error) {
      return res.status(created.status).json({ error: created.error })
    }

    const token = signToken(created.user)

    return res.status(created.status).json({
      ok: true,
      token,
      user: created.user,
    })
  } catch (error) {
    return handleApiError(res, error, 'Register error')
  }
})

app.listen(PORT, () => {
  console.log(`CouchDB target: ${couchDbUrl}/${couchDbName}`)
  console.log(
    `CouchDB auth: ${couchDbUser && couchDbPassword ? 'enabled (basic auth)' : 'disabled'}`,
  )
  console.log(`API running on http://localhost:${PORT}`)
})
