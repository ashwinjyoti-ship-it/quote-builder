import { Hono } from 'hono'
import { cors } from 'hono/cors'

// Equipment schema
interface Equipment {
  id: number
  name: string
  category: string
  ratePerItem: number
}

interface InsertEquipment {
  name: string
  category: string
  ratePerItem: number
}

// In-memory storage
class MemStorage {
  private items: Map<number, Equipment>
  private nextId: number

  constructor() {
    this.items = new Map()
    this.nextId = 1
    this.seed()
  }

  private seed() {
    const initialData: InsertEquipment[] = [
      { name: "D&B M4 MONITORS (FLOOR)", category: "Monitors", ratePerItem: 2500 },
      { name: "SENNHEISER G4 IN-EAR MONITORS", category: "Monitors", ratePerItem: 1500 },
      { name: "SHURE SM58", category: "Microphones", ratePerItem: 300 },
      { name: "SHURE SM57", category: "Microphones", ratePerItem: 300 },
      { name: "SHURE WIRELESS ULXD SM58/HEADSET/LAPEL", category: "Wireless", ratePerItem: 1500 },
      { name: "SHURE SM81", category: "Microphones", ratePerItem: 550 },
      { name: "SHURE BETA 98", category: "Microphones", ratePerItem: 500 },
      { name: "NEUMANN KM184", category: "Microphones", ratePerItem: 750 },
      { name: "SENNHEISER GUN MICS", category: "Microphones", ratePerItem: 600 },
      { name: "FLOOR MICS", category: "Microphones", ratePerItem: 500 },
      { name: "AKG C411", category: "Microphones", ratePerItem: 500 },
      { name: "BSS DI BOX", category: "DI Boxes", ratePerItem: 250 },
      { name: "2 TRACK RECORDING", category: "Recording", ratePerItem: 3000 },
      { name: "MULTITRACK RECORDING", category: "Recording", ratePerItem: 12000 },
      { name: "GOOSENECK PODIUM MICS (SHURE)", category: "Microphones", ratePerItem: 1000 },
      { name: "ALTAIR WIRELESS INTERCOMMS/BELTPACK", category: "Intercomms", ratePerItem: 2500 },
      { name: "SENNHEISER E604 (DRUM KIT MICS)", category: "Microphones", ratePerItem: 550 },
      { name: "SHURE BETA 91", category: "Microphones", ratePerItem: 550 },
      { name: "SHURE BETA 52 A", category: "Microphones", ratePerItem: 550 },
    ]

    for (const item of initialData) {
      const id = this.nextId++
      this.items.set(id, { ...item, id })
    }
  }

  getAllEquipment(): Equipment[] {
    return Array.from(this.items.values()).sort((a, b) => a.name.localeCompare(b.name))
  }

  getEquipmentById(id: number): Equipment | undefined {
    return this.items.get(id)
  }

  createEquipment(item: InsertEquipment): Equipment {
    const id = this.nextId++
    const newItem: Equipment = { ...item, id }
    this.items.set(id, newItem)
    return newItem
  }

  updateEquipment(id: number, item: Partial<InsertEquipment>): Equipment | undefined {
    const existing = this.items.get(id)
    if (!existing) return undefined
    const updated = { ...existing, ...item }
    this.items.set(id, updated)
    return updated
  }

  deleteEquipment(id: number): boolean {
    return this.items.delete(id)
  }

  searchEquipment(query: string): Equipment[] {
    const q = query.toLowerCase()
    return Array.from(this.items.values())
      .filter(item => item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name))
  }
}

const storage = new MemStorage()

const app = new Hono()

// Enable CORS for API routes
app.use('/api/*', cors())

// API Routes only - static files handled by Cloudflare Pages

// GET all equipment
app.get('/api/equipment', (c) => {
  const items = storage.getAllEquipment()
  return c.json(items)
})

// GET search equipment
app.get('/api/equipment/search', (c) => {
  const q = c.req.query('q') || ''
  if (!q.trim()) {
    const items = storage.getAllEquipment()
    return c.json(items)
  }
  const results = storage.searchEquipment(q)
  return c.json(results)
})

// POST create equipment
app.post('/api/equipment', async (c) => {
  try {
    const data = await c.req.json()
    
    // Basic validation
    if (!data.name || !data.category || typeof data.ratePerItem !== 'number') {
      return c.json({ error: 'Invalid data' }, 400)
    }
    
    const item = storage.createEquipment(data)
    return c.json(item, 201)
  } catch (err: any) {
    return c.json({ error: err.message }, 400)
  }
})

// PATCH update equipment
app.patch('/api/equipment/:id', async (c) => {
  const id = parseInt(c.req.param('id'))
  if (isNaN(id)) {
    return c.json({ error: 'Invalid id' }, 400)
  }
  
  try {
    const data = await c.req.json()
    const item = storage.updateEquipment(id, data)
    if (!item) {
      return c.json({ error: 'Not found' }, 404)
    }
    return c.json(item)
  } catch (err: any) {
    return c.json({ error: err.message }, 400)
  }
})

// DELETE equipment
app.delete('/api/equipment/:id', (c) => {
  const id = parseInt(c.req.param('id'))
  if (isNaN(id)) {
    return c.json({ error: 'Invalid id' }, 400)
  }
  
  const ok = storage.deleteEquipment(id)
  if (!ok) {
    return c.json({ error: 'Not found' }, 404)
  }
  return c.json({ success: true })
})

// Pass through all other requests (Cloudflare Pages handles static files)
app.all('*', (c) => {
  return c.env.ASSETS.fetch(c.req.raw)
})

export default app
