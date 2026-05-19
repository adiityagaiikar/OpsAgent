"use client";

import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Search, AlertTriangle, Truck, ArrowUpRight, Check, Plus, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { api, InventoryItem } from "@/lib/api";
import { toast } from "sonner"; // Assuming sonner is used, or use another toast library

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Add Item State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newItem, setNewItem] = useState({ itemName: "", currentStock: 0, leadTime: 2, threshold: 10, category: "General" });

  // Edit Item State
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [editForm, setEditForm] = useState({ currentStock: 0, leadTime: 0 });

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const data = await api.getInventory();
      setItems(data);
    } catch (error) {
      console.error("Failed to fetch inventory:", error);
      // toast.error("Failed to load inventory");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleAddItem = async () => {
    try {
      await api.addInventoryItem(newItem);
      setIsAddOpen(false);
      setNewItem({ itemName: "", currentStock: 0, leadTime: 2, threshold: 10, category: "General" });
      fetchInventory();
      // toast.success("Item added successfully");
    } catch (error) {
      console.error("Failed to add item:", error);
      // toast.error("Failed to add item");
    }
  };

  const openEdit = (item: InventoryItem) => {
    setEditingItem(item);
    setEditForm({ currentStock: item.currentStock, leadTime: item.leadTime });
    setIsEditOpen(true);
  };

  const handleUpdateItem = async () => {
    if (!editingItem) return;
    try {
      await api.updateInventoryItem(editingItem._id, editForm);
      setIsEditOpen(false);
      setEditingItem(null);
      fetchInventory(); // Refresh to see new ML status
      // toast.success("Item updated & Risk Recalculated");
    } catch (error) {
      console.error("Failed to update item:", error);
      // toast.error("Failed to update item");
    }
  };

  const filteredItems = items.filter(item =>
    item.itemName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Live Inventory</h2>
          <p className="text-neutral-400">Real-time stock monitoring with AI prediction.</p>
        </div>
        <div className="flex gap-4">
          <div className="relative w-72">
            <Search className="absolute left-3 top-3 h-4 w-4 text-neutral-500" />
            <Input
              placeholder="Search inventory..."
              className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-neutral-600 focus:ring-blue-500/50"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button onClick={() => setIsAddOpen(true)} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="mr-2 h-4 w-4" /> Add Item
          </Button>
        </div>
      </div>

      {/* Main Table Card */}
      <Card className="bg-[#0A0A0A] border-white/5">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-white/5 hover:bg-transparent">
                <TableHead className="text-neutral-500">Item Name</TableHead>
                <TableHead className="text-neutral-500">Stock Level</TableHead>
                <TableHead className="text-neutral-500">Lead Time (Days)</TableHead>
                <TableHead className="text-neutral-500">Status</TableHead>
                <TableHead className="text-neutral-500">Predicted Run-out</TableHead>
                <TableHead className="text-right text-neutral-500">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-neutral-500">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                    Loading Inventory...
                  </TableCell>
                </TableRow>
              ) : filteredItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-neutral-500">
                    No items found. Add one to get started.
                  </TableCell>
                </TableRow>
              ) : (
                filteredItems.map((item) => (
                  <TableRow key={item._id} className="border-white/5 hover:bg-white/5 group">
                    <TableCell className="font-medium text-neutral-200">{item.itemName}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="text-white">{item.currentStock}</span>
                        <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${item.status === 'Critical' ? 'bg-red-500' :
                              item.status?.includes('Warning') ? 'bg-yellow-500' : 'bg-green-500'
                              }`}
                            style={{ width: `${Math.min((item.currentStock / 100) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-neutral-400">{item.leadTime} Days</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`
                        ${item.status === "Critical" ? "border-red-500/30 text-red-400 bg-red-500/10" :
                          item.status?.includes("Warning") ? "border-yellow-500/30 text-yellow-400 bg-yellow-500/10" :
                            "border-green-500/30 text-green-400 bg-green-500/10"}
                    `}>
                        {item.status || "Unknown"}
                      </Badge>
                    </TableCell>
                    <TableCell className={
                      (item.daysLeft || 999) <= 3 ? "text-red-400 font-medium" : "text-neutral-400"
                    }>
                      {item.daysLeft !== undefined ? (item.daysLeft <= 1 ? "Today" : `${item.daysLeft} Days`) : "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="ghost" onClick={() => openEdit(item)} className="text-neutral-400 hover:text-white">
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ADD ITEM DIALOG */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="bg-[#111] border-white/10 text-white sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New Inventory Item</DialogTitle>
            <DialogDescription className="text-neutral-400">
              Enter item details to start tracking.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right text-neutral-400">Name</Label>
              <Input
                id="name"
                value={newItem.itemName}
                onChange={(e) => setNewItem({ ...newItem, itemName: e.target.value })}
                className="col-span-3 bg-white/5 border-white/10 text-white"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="stock" className="text-right text-neutral-400">Stock</Label>
              <Input
                id="stock"
                type="number"
                value={newItem.currentStock}
                onChange={(e) => setNewItem({ ...newItem, currentStock: Number(e.target.value) })}
                className="col-span-3 bg-white/5 border-white/10 text-white"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="lead" className="text-right text-neutral-400">Lead Time</Label>
              <Input
                id="lead"
                type="number"
                value={newItem.leadTime}
                onChange={(e) => setNewItem({ ...newItem, leadTime: Number(e.target.value) })}
                className="col-span-3 bg-white/5 border-white/10 text-white"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddOpen(false)} className="border-white/10 text-white hover:bg-white/5">Cancel</Button>
            <Button onClick={handleAddItem} className="bg-blue-600 hover:bg-blue-700">Add Item</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* EDIT ITEM DIALOG */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="bg-[#111] border-white/10 text-white sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Inventory & AI Context</DialogTitle>
            <DialogDescription className="text-neutral-400">
              Update stock levels or lead times. The AI will recalculate risk immediately.
            </DialogDescription>
          </DialogHeader>
          {editingItem && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label className="text-right text-neutral-400">Item</Label>
                <span className="col-span-3 font-medium">{editingItem.itemName}</span>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-stock" className="text-right text-neutral-400">Stock</Label>
                <div className="col-span-3 flex items-center gap-2">
                  <Button
                    size="icon" variant="outline"
                    className="h-8 w-8 border-white/10 hover:bg-white/5"
                    onClick={() => setEditForm(prev => ({ ...prev, currentStock: Math.max(0, prev.currentStock - 1) }))}
                  >
                    -
                  </Button>
                  <Input
                    id="edit-stock"
                    type="number"
                    value={editForm.currentStock}
                    onChange={(e) => setEditForm({ ...editForm, currentStock: Number(e.target.value) })}
                    className="bg-white/5 border-white/10 text-white text-center"
                  />
                  <Button
                    size="icon" variant="outline"
                    className="h-8 w-8 border-white/10 hover:bg-white/5"
                    onClick={() => setEditForm(prev => ({ ...prev, currentStock: prev.currentStock + 1 }))}
                  >
                    +
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-lead" className="text-right text-neutral-400">Lead Time</Label>
                <Input
                  id="edit-lead"
                  type="number"
                  value={editForm.leadTime}
                  onChange={(e) => setEditForm({ ...editForm, leadTime: Number(e.target.value) })}
                  className="col-span-3 bg-white/5 border-white/10 text-white"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)} className="border-white/10 text-white hover:bg-white/5">Cancel</Button>
            <Button onClick={handleUpdateItem} className="bg-purple-600 hover:bg-purple-700">
              Update & Recalculate Risk
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
