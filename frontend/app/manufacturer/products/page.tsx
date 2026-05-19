"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import {
  Package,
  Plus,
  Search,
  Tag,
  TrendingUp,
  TrendingDown,
  Edit2,
  Trash2,
  X,
  CheckCircle,
} from "lucide-react";

const initialProducts = [
  { id: 1, name: "Industrial Gear Set A", category: "Mechanical", sku: "GEA-001", price: 4500, stock: 120, status: "In Stock" },
  { id: 2, name: "Hydraulic Pump Unit", category: "Hydraulics", sku: "HPU-204", price: 18200, stock: 34, status: "In Stock" },
  { id: 3, name: "Steel Coupling — Type B", category: "Mechanical", sku: "SCB-078", price: 950, stock: 7, status: "Low Stock" },
  { id: 4, name: "Control Valve 2-inch", category: "Valves", sku: "CV2-311", price: 3200, stock: 0, status: "Out of Stock" },
  { id: 5, name: "Electric Motor 5HP", category: "Electrical", sku: "EM5-019", price: 22000, stock: 55, status: "In Stock" },
  { id: 6, name: "Pressure Gauge — 150 PSI", category: "Instruments", sku: "PG1-450", price: 780, stock: 12, status: "Low Stock" },
];

const statusStyle: Record<string, string> = {
  "In Stock": "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  "Low Stock": "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  "Out of Stock": "bg-red-500/10 text-red-400 border-red-500/20",
};

export default function ProductCatalogPage() {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    name: "", category: "", sku: "", price: "", stock: "",
  });

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const totalProducts = products.length;
  const inStock = products.filter((p) => p.status === "In Stock").length;
  const lowStock = products.filter((p) => p.status === "Low Stock").length;
  const outOfStock = products.filter((p) => p.status === "Out of Stock").length;

  const getStockStatus = (stock: number) => {
    if (stock === 0) return "Out of Stock";
    if (stock <= 10) return "Low Stock";
    return "In Stock";
  };

  const handleSave = () => {
    if (!form.name || !form.sku) return;
    const stockNum = parseInt(form.stock) || 0;
    if (editId !== null) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editId
            ? { ...p, ...form, price: parseFloat(form.price) || 0, stock: stockNum, status: getStockStatus(stockNum) }
            : p
        )
      );
    } else {
      const newProduct = {
        id: Date.now(),
        name: form.name,
        category: form.category,
        sku: form.sku,
        price: parseFloat(form.price) || 0,
        stock: stockNum,
        status: getStockStatus(stockNum),
      };
      setProducts((prev) => [newProduct, ...prev]);
    }
    setForm({ name: "", category: "", sku: "", price: "", stock: "" });
    setShowForm(false);
    setEditId(null);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleEdit = (p: typeof initialProducts[0]) => {
    setForm({ name: p.name, category: p.category, sku: p.sku, price: String(p.price), stock: String(p.stock) });
    setEditId(p.id);
    setShowForm(true);
  };

  const handleDelete = (id: number) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Product Catalog</h2>
          <p className="text-neutral-400">Manage your product listings and inventory.</p>
        </div>
        <Button
          className="bg-blue-600 hover:bg-blue-700 text-white shadow-[0_0_20px_-4px_rgba(37,99,235,0.5)]"
          onClick={() => { setShowForm(true); setEditId(null); setForm({ name: "", category: "", sku: "", price: "", stock: "" }); }}
        >
          <Plus className="mr-2 h-4 w-4" /> Add Product
        </Button>
      </div>

      {/* Saved Toast */}
      <AnimatePresence>
        {saved && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm px-4 py-2 rounded-xl w-fit"
          >
            <CheckCircle className="h-4 w-4" /> Product saved successfully.
          </motion.div>
        )}
      </AnimatePresence>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: "Total Products", value: totalProducts, color: "blue", icon: Package },
          { label: "In Stock", value: inStock, color: "emerald", icon: TrendingUp },
          { label: "Low Stock", value: lowStock, color: "yellow", icon: TrendingDown },
          { label: "Out of Stock", value: outOfStock, color: "red", icon: Tag },
        ].map(({ label, value, color, icon: Icon }) => (
          <Card key={label} className="border-white/5 bg-white/5 ring-1 ring-white/10 backdrop-blur-sm hover:bg-white/10 transition-colors group">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-neutral-400">{label}</CardTitle>
              <div className={`h-8 w-8 rounded-lg bg-${color}-500/10 flex items-center justify-center text-${color}-500 group-hover:scale-110 transition-transform`}>
                <Icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add / Edit Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <Card className="border-blue-500/20 bg-blue-500/5 ring-1 ring-blue-500/10">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-white text-base">{editId ? "Edit Product" : "Add New Product"}</CardTitle>
                <button onClick={() => { setShowForm(false); setEditId(null); }} className="text-neutral-500 hover:text-white transition-colors">
                  <X className="h-4 w-4" />
                </button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  <Input placeholder="Product Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="col-span-2 bg-white/5 border-white/10 text-white placeholder:text-neutral-500" />
                  <Input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="bg-white/5 border-white/10 text-white placeholder:text-neutral-500" />
                  <Input placeholder="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="bg-white/5 border-white/10 text-white placeholder:text-neutral-500" />
                  <Input placeholder="Price (₹)" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="bg-white/5 border-white/10 text-white placeholder:text-neutral-500" />
                  <Input placeholder="Stock Qty" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="bg-white/5 border-white/10 text-white placeholder:text-neutral-500" />
                </div>
                <div className="flex gap-2 mt-4">
                  <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white">
                    {editId ? "Save Changes" : "Add Product"}
                  </Button>
                  <Button variant="ghost" onClick={() => { setShowForm(false); setEditId(null); }} className="text-neutral-400 hover:text-white">
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
        <Input
          placeholder="Search by name, SKU, or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 bg-white/5 border-white/10 text-white placeholder:text-neutral-500"
        />
      </div>

      {/* Product Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence>
          {filtered.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: i * 0.04 }}
            >
              <Card className="border-white/5 bg-white/5 ring-1 ring-white/10 hover:bg-white/10 hover:ring-white/20 transition-all group">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 ring-1 ring-blue-500/20 group-hover:scale-110 transition-transform">
                      <Package className="h-5 w-5" />
                    </div>
                    <Badge variant="outline" className={statusStyle[p.status]}>
                      {p.status}
                    </Badge>
                  </div>

                  <h3 className="text-white font-semibold text-sm mb-1 group-hover:text-blue-300 transition-colors">{p.name}</h3>
                  <p className="text-xs text-neutral-500 mb-3">{p.category} · <span className="font-mono">{p.sku}</span></p>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-neutral-500">Price</p>
                      <p className="text-white font-bold font-mono">₹{p.price.toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-neutral-500">Stock</p>
                      <p className={`font-bold ${p.stock === 0 ? "text-red-400" : p.stock <= 10 ? "text-yellow-400" : "text-emerald-400"}`}>
                        {p.stock} units
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4 pt-4 border-t border-white/5">
                    <Button size="sm" variant="ghost" onClick={() => handleEdit(p)}
                      className="flex-1 text-neutral-400 hover:text-white hover:bg-white/10 h-8 text-xs">
                      <Edit2 className="mr-1 h-3 w-3" /> Edit
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => handleDelete(p.id)}
                      className="flex-1 text-neutral-400 hover:text-red-400 hover:bg-red-500/10 h-8 text-xs">
                      <Trash2 className="mr-1 h-3 w-3" /> Remove
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-20 text-neutral-600">
          <Package className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>No products found for "{search}"</p>
        </div>
      )}
    </div>
  );
}
