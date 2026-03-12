import { useState, useRef, useEffect } from "react";
import { Link } from "wouter";
import { equipmentStore } from "@/lib/equipmentStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import {
  Plus, Trash2, FileText, ArrowLeft, Copy, Check,
  Settings, ChevronRight, Search, Package, IndianRupee
} from "lucide-react";
import type { Equipment } from "@shared/schema";

interface QuoteItem {
  equipment: Equipment;
  quantity: number;
}

type AppView = "builder" | "quote";

const GST_RATE = 0.18;

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function useEquipment() {
  const [items, setItems] = useState(() => equipmentStore.getAll());
  useEffect(() => {
    const unsub = equipmentStore.subscribe(() => setItems(equipmentStore.getAll()));
    return unsub;
  }, []);
  return items;
}

function EquipmentSearch({
  onSelect,
  excludeIds,
}: {
  onSelect: (item: Equipment, qty: number) => void;
  excludeIds: number[];
}) {
  const [query, setQuery] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [showDropdown, setShowDropdown] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const allEquipment = useEquipment();

  const displayItems = query.length === 0
    ? allEquipment
    : equipmentStore.search(query);

  const filtered = displayItems.filter(e => !excludeIds.includes(e.id));

  const handleSelect = (item: Equipment) => {
    onSelect(item, quantity);
    setQuery("");
    setQuantity(1);
    setShowDropdown(false);
    setHighlighted(0);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showDropdown || filtered.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlighted(h => Math.min(h + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlighted(h => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[highlighted]) handleSelect(filtered[highlighted]);
    } else if (e.key === "Escape") {
      setShowDropdown(false);
    }
  };

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        inputRef.current && !inputRef.current.contains(e.target as Node) &&
        dropdownRef.current && !dropdownRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="flex gap-3 items-start">
      <div className="relative flex-1">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            ref={inputRef}
            data-testid="input-equipment-search"
            placeholder="Type to search equipment..."
            className="pl-9"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setShowDropdown(true);
              setHighlighted(0);
            }}
            onFocus={() => setShowDropdown(true)}
            onKeyDown={handleKeyDown}
          />
        </div>
        {showDropdown && filtered.length > 0 && (
          <div
            ref={dropdownRef}
            className="autocomplete-dropdown absolute z-50 w-full mt-1 bg-card border border-border rounded-md shadow-lg overflow-hidden max-h-72 overflow-y-auto"
          >
            {filtered.map((item, idx) => (
              <button
                key={item.id}
                data-testid={`dropdown-item-${item.id}`}
                className={`w-full text-left px-4 py-2.5 flex items-center justify-between hover:bg-accent/10 transition-colors text-sm ${
                  idx === highlighted ? "bg-accent/10" : ""
                }`}
                onMouseEnter={() => setHighlighted(idx)}
                onMouseDown={() => handleSelect(item)}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Package className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <span className="font-medium truncate">{item.name}</span>
                  <Badge variant="outline" className="text-xs hidden sm:inline-flex shrink-0">{item.category}</Badge>
                </span>
                <span className="text-muted-foreground font-mono text-xs shrink-0 ml-2">{formatINR(item.ratePerItem)}</span>
              </button>
            ))}
          </div>
        )}
        {showDropdown && query.length > 0 && filtered.length === 0 && (
          <div className="autocomplete-dropdown absolute z-50 w-full mt-1 bg-card border border-border rounded-md shadow-sm px-4 py-3 text-sm text-muted-foreground">
            No equipment found for &ldquo;{query}&rdquo;
          </div>
        )}
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <label className="text-xs text-muted-foreground whitespace-nowrap">Qty</label>
        <Input
          data-testid="input-quantity"
          type="number"
          min={1}
          max={999}
          value={quantity}
          onChange={e => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
          className="w-20 text-center"
        />
      </div>
    </div>
  );
}

function QuoteItemRow({
  item,
  onRemove,
  onQtyChange,
}: {
  item: QuoteItem;
  onRemove: () => void;
  onQtyChange: (qty: number) => void;
}) {
  const subtotal = item.equipment.ratePerItem * item.quantity;
  return (
    <div
      data-testid={`quote-item-row-${item.equipment.id}`}
      className="flex items-center gap-3 py-2.5 border-b border-border/50 last:border-0 group"
    >
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{item.equipment.name}</p>
        <p className="text-xs text-muted-foreground">{formatINR(item.equipment.ratePerItem)} / item</p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Input
          data-testid={`input-qty-${item.equipment.id}`}
          type="number"
          min={1}
          max={999}
          value={item.quantity}
          onChange={e => onQtyChange(Math.max(1, parseInt(e.target.value) || 1))}
          className="w-16 text-center h-8 text-sm"
        />
        <span className="text-sm font-mono text-foreground w-24 text-right">{formatINR(subtotal)}</span>
        <Button
          data-testid={`button-remove-${item.equipment.id}`}
          variant="ghost"
          size="icon"
          className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive"
          onClick={onRemove}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}

function generatePlainTextInvoice(items: QuoteItem[], notes: string, quoteNumber: string, date: string): string {
  const subtotal = items.reduce((s, i) => s + i.equipment.ratePerItem * i.quantity, 0);
  const gst = Math.round(subtotal * GST_RATE);
  const total = subtotal + gst;

  const LINE = "─".repeat(62);

  let out = "";
  out += `NATIONAL CENTRE FOR THE PERFORMING ARTS\n`;
  out += `Sound Equipment Hire — Quote\n`;
  out += `${LINE}\n`;
  out += `Quote No : ${quoteNumber}\n`;
  out += `Date     : ${date}\n`;
  out += `${LINE}\n\n`;
  out += `${"ITEM".padEnd(38)} ${"QTY".padStart(4)} ${"RATE".padStart(8)} ${"AMOUNT".padStart(10)}\n`;
  out += `${LINE}\n`;

  for (const item of items) {
    const name = item.equipment.name.length > 37 ? item.equipment.name.slice(0, 34) + "..." : item.equipment.name;
    const qty = String(item.quantity).padStart(4);
    const rate = String(item.equipment.ratePerItem).padStart(8);
    const amount = String(item.equipment.ratePerItem * item.quantity).padStart(10);
    out += `${name.padEnd(38)} ${qty} ${rate} ${amount}\n`;
  }

  out += `${LINE}\n`;
  out += `${"Subtotal".padEnd(54)} ${String(subtotal).padStart(8)}\n`;
  out += `${"GST @ 18%".padEnd(54)} ${String(gst).padStart(8)}\n`;
  out += `${LINE}\n`;
  out += `${"TOTAL (INR)".padEnd(54)} ${String(total).padStart(8)}\n`;
  out += `${LINE}\n`;

  if (notes.trim()) {
    out += `\nNOTES\n${LINE}\n${notes.trim()}\n`;
  }

  out += `\nAll amounts in Indian Rupees (INR). GST @ 18% included.\n`;
  out += `This is a computer generated quote.\n`;

  return out;
}

function InvoiceView({
  items,
  notes,
  onBack,
}: {
  items: QuoteItem[];
  notes: string;
  onBack: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const today = new Date();
  const dateStr = today.toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" });
  const quoteNum = `QT-${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, "0")}${String(today.getDate()).padStart(2, "0")}-${Math.floor(Math.random() * 900 + 100)}`;

  const subtotal = items.reduce((s, i) => s + i.equipment.ratePerItem * i.quantity, 0);
  const gst = Math.round(subtotal * GST_RATE);
  const total = subtotal + gst;

  const handleCopy = async () => {
    const text = generatePlainTextInvoice(items, notes, quoteNum, dateStr);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast({ title: "Copied to clipboard", description: "Paste directly into your email." });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast({ title: "Copy failed", description: "Please select and copy manually.", variant: "destructive" });
    }
  };

  return (
    <div>
      {/* Action bar */}
      <div className="no-print flex items-center justify-between mb-6">
        <Button
          data-testid="button-back-to-edit"
          variant="outline"
          size="sm"
          onClick={onBack}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Edit
        </Button>
        <Button
          data-testid="button-copy-invoice"
          variant="default"
          size="sm"
          onClick={handleCopy}
          className="gap-2"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied!" : "Copy for Email"}
        </Button>
      </div>

      {/* Invoice Card */}
      <div
        data-testid="invoice-card"
        className="invoice-container bg-white dark:bg-card rounded-xl shadow-md border border-border overflow-hidden"
      >
        {/* Header */}
        <div className="bg-[hsl(222,47%,14%)] dark:bg-[hsl(222,47%,10%)] px-8 py-6 text-white">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 32 32" fill="none" className="h-8 w-8 shrink-0" aria-label="NCPA">
                <rect width="32" height="32" rx="6" fill="hsl(222,47%,22%)"/>
                <path d="M7 10h14M7 14h10M7 18h12M7 22h8" stroke="hsl(42,96%,55%)" strokeWidth="2" strokeLinecap="round"/>
                <circle cx="24" cy="22" r="4" fill="hsl(42,96%,55%)"/>
                <path d="M22.5 22l1 1 2-2" stroke="hsl(222,47%,14%)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <div>
                <p className="text-xs text-white/60 uppercase tracking-wider">National Centre for the Performing Arts</p>
                <h1 className="text-base font-semibold text-white">Sound Equipment Hire</h1>
              </div>
            </div>
            <div className="text-right shrink-0 ml-4">
              <p className="text-xs text-white/50 uppercase tracking-wide">Quote</p>
              <p className="text-base font-mono font-semibold text-yellow-300">{quoteNum}</p>
              <p className="text-xs text-white/60 mt-1">{dateStr}</p>
            </div>
          </div>
        </div>

        {/* Line items */}
        <div className="px-8 py-6">
          <div className="grid grid-cols-12 gap-2 pb-2 border-b border-border text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            <div className="col-span-5">Item / Description</div>
            <div className="col-span-2 text-center">Category</div>
            <div className="col-span-1 text-center">Qty</div>
            <div className="col-span-2 text-right">Rate</div>
            <div className="col-span-2 text-right">Amount</div>
          </div>

          {items.map((item, idx) => (
            <div
              key={item.equipment.id}
              data-testid={`invoice-line-${item.equipment.id}`}
              className={`grid grid-cols-12 gap-2 py-3 text-sm border-b border-border/40 ${idx % 2 === 1 ? "bg-muted/20" : ""}`}
            >
              <div className="col-span-5 font-medium text-foreground">{item.equipment.name}</div>
              <div className="col-span-2 text-center">
                <Badge variant="secondary" className="text-xs font-normal">{item.equipment.category}</Badge>
              </div>
              <div className="col-span-1 text-center text-muted-foreground">{item.quantity}</div>
              <div className="col-span-2 text-right font-mono text-muted-foreground">{formatINR(item.equipment.ratePerItem)}</div>
              <div className="col-span-2 text-right font-mono font-medium">{formatINR(item.equipment.ratePerItem * item.quantity)}</div>
            </div>
          ))}

          {/* Totals */}
          <div className="mt-4 flex justify-end">
            <div className="w-64 space-y-2">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-mono">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>GST @ 18%</span>
                <span className="font-mono">{formatINR(gst)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold text-base">
                <span>Total (INR)</span>
                <span className="font-mono">{formatINR(total)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Notes */}
        {notes.trim() && (
          <div className="px-8 pb-6">
            <Separator className="mb-4" />
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Notes</p>
            <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">{notes.trim()}</p>
          </div>
        )}

        <div className="bg-muted/30 px-8 py-4 text-xs text-muted-foreground flex items-center justify-between">
          <span>All amounts in Indian Rupees (INR) · GST @ 18% included</span>
          <span>Computer generated quote · Not a tax invoice</span>
        </div>
      </div>

      {/* Plain text copy */}
      <div className="mt-6 no-print">
        <p className="text-xs text-muted-foreground mb-2 font-medium">Plain text version (for email paste):</p>
        <pre className="invoice-copy text-xs">
          {generatePlainTextInvoice(items, notes, quoteNum, dateStr)}
        </pre>
      </div>
    </div>
  );
}

export default function QuoteBuilder() {
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [notes, setNotes] = useState("");
  const [view, setView] = useState<AppView>("builder");

  const addItem = (equipment: Equipment, quantity: number) => {
    setItems(prev => {
      const existing = prev.find(i => i.equipment.id === equipment.id);
      if (existing) {
        return prev.map(i =>
          i.equipment.id === equipment.id
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      }
      return [...prev, { equipment, quantity }];
    });
  };

  const removeItem = (id: number) => {
    setItems(prev => prev.filter(i => i.equipment.id !== id));
  };

  const updateQty = (id: number, qty: number) => {
    setItems(prev => prev.map(i => i.equipment.id === id ? { ...i, quantity: qty } : i));
  };

  const subtotal = items.reduce((s, i) => s + i.equipment.ratePerItem * i.quantity, 0);
  const gst = Math.round(subtotal * GST_RATE);
  const total = subtotal + gst;

  if (view === "quote") {
    return (
      <InvoiceView
        items={items}
        notes={notes}
        onBack={() => setView("builder")}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">New Quote</h1>
          <p className="text-sm text-muted-foreground">Select equipment and quantities to build a hire quote</p>
        </div>
        <Link href="/manage">
          <Button
            data-testid="link-manage-equipment"
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <Settings className="h-4 w-4" />
            Manage Equipment
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Add Equipment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <EquipmentSearch onSelect={addItem} excludeIds={[]} />
          <p className="text-xs text-muted-foreground mt-2">
            Search by name or category · Use arrow keys to navigate · Press Enter to add
          </p>
        </CardContent>
      </Card>

      {items.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Quote Items ({items.length})
              </CardTitle>
              <Button
                data-testid="button-clear-all"
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive text-xs h-7"
                onClick={() => setItems([])}
              >
                Clear all
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3 pb-1.5 text-xs text-muted-foreground uppercase tracking-wide">
              <span className="flex-1">Item</span>
              <span className="w-16 text-center">Qty</span>
              <span className="w-24 text-right">Amount</span>
              <span className="w-7" />
            </div>
            {items.map(item => (
              <QuoteItemRow
                key={item.equipment.id}
                item={item}
                onRemove={() => removeItem(item.equipment.id)}
                onQtyChange={qty => updateQty(item.equipment.id, qty)}
              />
            ))}

            <div className="mt-4 pt-4 border-t border-border space-y-1.5">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-mono">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>GST @ 18%</span>
                <span className="font-mono">{formatINR(gst)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base pt-1 border-t border-border">
                <span>Total (INR)</span>
                <span className="font-mono">{formatINR(total)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Additional Notes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            data-testid="textarea-notes"
            placeholder="Enter any additional notes, terms, or conditions to appear at the bottom of the quote..."
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={3}
            className="resize-none text-sm"
          />
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        {items.length === 0 && (
          <p className="text-sm text-muted-foreground">Add at least one item to create a quote</p>
        )}
        <div className="ml-auto">
          <Button
            data-testid="button-create-quote"
            size="lg"
            disabled={items.length === 0}
            onClick={() => setView("quote")}
            className="gap-2"
          >
            <FileText className="h-4 w-4" />
            Create Quote
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
