import type { Equipment, InsertEquipment } from "@shared/schema";

// In-memory equipment store — works without a backend
// Initial seed data from NCPA Rate Chart

const INITIAL_EQUIPMENT: Equipment[] = [
  { id: 1, name: "D&B M4 MONITORS (FLOOR)", category: "Monitors", ratePerItem: 2500 },
  { id: 2, name: "SENNHEISER G4 IN-EAR MONITORS", category: "Monitors", ratePerItem: 1500 },
  { id: 3, name: "SHURE SM58", category: "Microphones", ratePerItem: 300 },
  { id: 4, name: "SHURE SM57", category: "Microphones", ratePerItem: 300 },
  { id: 5, name: "SHURE WIRELESS ULXD SM58/HEADSET/LAPEL", category: "Wireless", ratePerItem: 1500 },
  { id: 6, name: "SHURE SM81", category: "Microphones", ratePerItem: 550 },
  { id: 7, name: "SHURE BETA 98", category: "Microphones", ratePerItem: 500 },
  { id: 8, name: "NEUMANN KM184", category: "Microphones", ratePerItem: 750 },
  { id: 9, name: "SENNHEISER GUN MICS", category: "Microphones", ratePerItem: 600 },
  { id: 10, name: "FLOOR MICS", category: "Microphones", ratePerItem: 500 },
  { id: 11, name: "AKG C411", category: "Microphones", ratePerItem: 500 },
  { id: 12, name: "BSS DI BOX", category: "DI Boxes", ratePerItem: 250 },
  { id: 13, name: "2 TRACK RECORDING", category: "Recording", ratePerItem: 3000 },
  { id: 14, name: "MULTITRACK RECORDING", category: "Recording", ratePerItem: 12000 },
  { id: 15, name: "GOOSENECK PODIUM MICS (SHURE)", category: "Microphones", ratePerItem: 1000 },
  { id: 16, name: "ALTAIR WIRELESS INTERCOMMS/BELTPACK", category: "Intercomms", ratePerItem: 2500 },
  { id: 17, name: "SENNHEISER E604 (DRUM KIT MICS)", category: "Microphones", ratePerItem: 550 },
  { id: 18, name: "SHURE BETA 91", category: "Microphones", ratePerItem: 550 },
  { id: 19, name: "SHURE BETA 52 A", category: "Microphones", ratePerItem: 550 },
];

// Simple reactive store using event emitter pattern
type Listener = () => void;

class EquipmentStore {
  private items: Equipment[];
  private nextId: number;
  private listeners: Listener[] = [];

  constructor() {
    this.items = [...INITIAL_EQUIPMENT];
    this.nextId = INITIAL_EQUIPMENT.length + 1;
  }

  subscribe(fn: Listener) {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter(l => l !== fn);
    };
  }

  private notify() {
    this.listeners.forEach(fn => fn());
  }

  getAll(): Equipment[] {
    return [...this.items].sort((a, b) => a.name.localeCompare(b.name));
  }

  search(query: string): Equipment[] {
    const q = query.toLowerCase();
    return this.items
      .filter(e => e.name.toLowerCase().includes(q) || e.category.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  create(data: InsertEquipment): Equipment {
    const item: Equipment = { ...data, id: this.nextId++ };
    this.items.push(item);
    this.notify();
    return item;
  }

  update(id: number, data: Partial<InsertEquipment>): Equipment | undefined {
    const idx = this.items.findIndex(i => i.id === id);
    if (idx === -1) return undefined;
    this.items[idx] = { ...this.items[idx], ...data };
    this.notify();
    return this.items[idx];
  }

  delete(id: number): boolean {
    const before = this.items.length;
    this.items = this.items.filter(i => i.id !== id);
    const deleted = this.items.length < before;
    if (deleted) this.notify();
    return deleted;
  }
}

export const equipmentStore = new EquipmentStore();
