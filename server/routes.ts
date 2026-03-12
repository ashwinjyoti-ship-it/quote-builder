import type { Express } from "express";
import { type Server } from "http";
import { storage } from "./storage";
import { insertEquipmentSchema } from "@shared/schema";

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  // GET all equipment
  app.get("/api/equipment", async (req, res) => {
    const items = await storage.getAllEquipment();
    res.json(items);
  });

  // GET search equipment
  app.get("/api/equipment/search", async (req, res) => {
    const q = (req.query.q as string) || "";
    if (!q.trim()) {
      const items = await storage.getAllEquipment();
      return res.json(items);
    }
    const results = await storage.searchEquipment(q);
    res.json(results);
  });

  // POST create equipment
  app.post("/api/equipment", async (req, res) => {
    try {
      const data = insertEquipmentSchema.parse(req.body);
      const item = await storage.createEquipment(data);
      res.status(201).json(item);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // PATCH update equipment
  app.patch("/api/equipment/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    try {
      const data = insertEquipmentSchema.partial().parse(req.body);
      const item = await storage.updateEquipment(id, data);
      if (!item) return res.status(404).json({ error: "Not found" });
      res.json(item);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // DELETE equipment
  app.delete("/api/equipment/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const ok = await storage.deleteEquipment(id);
    if (!ok) return res.status(404).json({ error: "Not found" });
    res.json({ success: true });
  });

  return httpServer;
}
