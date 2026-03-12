import { equipment, type Equipment, type InsertEquipment } from "@shared/schema";

export interface IStorage {
  getAllEquipment(): Promise<Equipment[]>;
  getEquipmentById(id: number): Promise<Equipment | undefined>;
  createEquipment(item: InsertEquipment): Promise<Equipment>;
  updateEquipment(id: number, item: Partial<InsertEquipment>): Promise<Equipment | undefined>;
  deleteEquipment(id: number): Promise<boolean>;
  searchEquipment(query: string): Promise<Equipment[]>;
}

export class MemStorage implements IStorage {
  private items: Map<number, Equipment>;
  private nextId: number;

  constructor() {
    this.items = new Map();
    this.nextId = 1;
    this.seed();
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
    ];

    for (const item of initialData) {
      const id = this.nextId++;
      this.items.set(id, { ...item, id });
    }
  }

  async getAllEquipment(): Promise<Equipment[]> {
    return Array.from(this.items.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  async getEquipmentById(id: number): Promise<Equipment | undefined> {
    return this.items.get(id);
  }

  async createEquipment(item: InsertEquipment): Promise<Equipment> {
    const id = this.nextId++;
    const newItem: Equipment = { ...item, id };
    this.items.set(id, newItem);
    return newItem;
  }

  async updateEquipment(id: number, item: Partial<InsertEquipment>): Promise<Equipment | undefined> {
    const existing = this.items.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...item };
    this.items.set(id, updated);
    return updated;
  }

  async deleteEquipment(id: number): Promise<boolean> {
    return this.items.delete(id);
  }

  async searchEquipment(query: string): Promise<Equipment[]> {
    const q = query.toLowerCase();
    return Array.from(this.items.values())
      .filter(item => item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
  }
}

export const storage = new MemStorage();
