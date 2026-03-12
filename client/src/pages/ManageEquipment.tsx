import { useState, useEffect } from "react";
import { Link } from "wouter";
import { equipmentStore } from "@/lib/equipmentStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, ArrowLeft, Search, Package } from "lucide-react";
import type { Equipment, InsertEquipment } from "@shared/schema";

const CATEGORIES = [
  "Microphones",
  "Monitors",
  "Wireless",
  "DI Boxes",
  "Recording",
  "Intercomms",
  "General",
];

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function EquipmentForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial?: Partial<InsertEquipment>;
  onSubmit: (data: InsertEquipment) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState(initial?.category ?? "General");
  const [rate, setRate] = useState(String(initial?.ratePerItem ?? ""));
  const [customCategory, setCustomCategory] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const rateNum = parseInt(rate);
    if (isNaN(rateNum) || rateNum < 0) return;
    const finalCategory = category === "__custom__" ? (customCategory.trim() || "General") : category;
    onSubmit({ name: name.trim(), category: finalCategory, ratePerItem: rateNum });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="eq-name" className="text-sm">Equipment Name</Label>
        <Input
          id="eq-name"
          data-testid="input-eq-name"
          placeholder="e.g. SHURE SM58"
          value={name}
          onChange={e => setName(e.target.value)}
          required
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="eq-cat" className="text-sm">Category</Label>
        <select
          id="eq-cat"
          data-testid="select-eq-category"
          value={category}
          onChange={e => setCategory(e.target.value)}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
        >
          {CATEGORIES.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
          <option value="__custom__">+ Custom category</option>
        </select>
        {category === "__custom__" && (
          <Input
            data-testid="input-custom-category"
            placeholder="Enter category name"
            value={customCategory}
            onChange={e => setCustomCategory(e.target.value)}
            className="mt-1.5"
          />
        )}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="eq-rate" className="text-sm">Rate per Item (₹)</Label>
        <Input
          id="eq-rate"
          data-testid="input-eq-rate"
          type="number"
          min={0}
          placeholder="e.g. 1500"
          value={rate}
          onChange={e => setRate(e.target.value)}
          required
        />
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} data-testid="button-cancel-form">
          Cancel
        </Button>
        <Button type="submit" disabled={!name.trim() || !rate} data-testid="button-save-equipment">
          Save Equipment
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function ManageEquipment() {
  const [allEquipment, setAllEquipment] = useState(() => equipmentStore.getAll());
  const [search, setSearch] = useState("");
  const [editingItem, setEditingItem] = useState<Equipment | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const unsub = equipmentStore.subscribe(() => setAllEquipment(equipmentStore.getAll()));
    return unsub;
  }, []);

  const filtered = allEquipment.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.category.toLowerCase().includes(search.toLowerCase())
  );

  const grouped: Record<string, Equipment[]> = {};
  for (const item of filtered) {
    if (!grouped[item.category]) grouped[item.category] = [];
    grouped[item.category].push(item);
  }

  const handleCreate = (data: InsertEquipment) => {
    equipmentStore.create(data);
    setAddOpen(false);
    toast({ title: "Equipment added" });
  };

  const handleUpdate = (data: InsertEquipment) => {
    if (!editingItem) return;
    equipmentStore.update(editingItem.id, data);
    setEditingItem(null);
    toast({ title: "Equipment updated" });
  };

  const handleDelete = () => {
    if (deleteId === null) return;
    equipmentStore.delete(deleteId);
    setDeleteId(null);
    toast({ title: "Equipment deleted" });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/">
            <Button data-testid="button-back-to-builder" variant="ghost" size="icon" className="h-8 w-8">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-foreground">Manage Equipment</h1>
            <p className="text-sm text-muted-foreground">{allEquipment.length} items in database</p>
          </div>
        </div>
        <Button
          data-testid="button-add-equipment"
          size="sm"
          className="gap-2"
          onClick={() => setAddOpen(true)}
        >
          <Plus className="h-4 w-4" />
          Add Equipment
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          data-testid="input-manage-search"
          placeholder="Filter by name or category..."
          className="pl-9"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="space-y-4">
        {Object.entries(grouped).map(([category, items]) => (
          <Card key={category}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Package className="h-4 w-4 text-muted-foreground" />
                {category}
                <Badge variant="secondary" className="ml-auto font-mono text-xs">{items.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="divide-y divide-border/50">
                {items.map(item => (
                  <div
                    key={item.id}
                    data-testid={`manage-row-${item.id}`}
                    className="flex items-center gap-3 py-2.5 group"
                  >
                    <span className="flex-1 text-sm font-medium">{item.name}</span>
                    <span
                      data-testid={`manage-rate-${item.id}`}
                      className="font-mono text-sm text-muted-foreground w-24 text-right"
                    >
                      {formatINR(item.ratePerItem)}
                    </span>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        data-testid={`button-edit-${item.id}`}
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => setEditingItem(item)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        data-testid={`button-delete-${item.id}`}
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => setDeleteId(item.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            {search ? `No equipment matching "${search}"` : "No equipment found"}
          </div>
        )}
      </div>

      {/* Add Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent data-testid="dialog-add-equipment">
          <DialogHeader>
            <DialogTitle>Add Equipment</DialogTitle>
          </DialogHeader>
          <EquipmentForm
            onSubmit={handleCreate}
            onCancel={() => setAddOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editingItem} onOpenChange={open => !open && setEditingItem(null)}>
        <DialogContent data-testid="dialog-edit-equipment">
          <DialogHeader>
            <DialogTitle>Edit Equipment</DialogTitle>
          </DialogHeader>
          {editingItem && (
            <EquipmentForm
              initial={editingItem}
              onSubmit={handleUpdate}
              onCancel={() => setEditingItem(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={deleteId !== null} onOpenChange={open => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Equipment</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this item? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              data-testid="button-confirm-delete"
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
