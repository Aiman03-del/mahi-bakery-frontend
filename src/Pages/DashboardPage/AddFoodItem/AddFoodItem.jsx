import React, { useState } from "react";
import { toast, Toaster } from "react-hot-toast";
import { apiFetch } from "../../../config/api";

const TABS = [
  { label: "Food Item", key: "item", hint: "Products you sell" },
  { label: "Ingredient", key: "ingredient", hint: "Raw materials you buy" },
  { label: "Salesman", key: "salesman", hint: "People who sell for you" },
];

const inputCls =
  "w-full rounded-2xl border border-[#e3d3b8] bg-white px-4 py-3 text-[#3a2413] placeholder:text-[#b49b78] focus:outline-none focus:ring-2 focus:ring-[#b4651f]/40 focus:border-[#b4651f] transition";
const labelCls = "block text-sm font-semibold text-[#7a5c3e] mb-1.5";


const AddFoodItem = () => {
  const [activeTab, setActiveTab] = useState("item");
  const [itemName, setItemName] = useState("");
  const [itemPrice, setItemPrice] = useState("");
  const [itemCategory, setItemCategory] = useState("");
  const [ingredientName, setIngredientName] = useState("");
  const [ingredientPrice, setIngredientPrice] = useState(""); // new
  const [salesmanName, setSalesmanName] = useState("");
  const [salesmanPhone, setSalesmanPhone] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!itemName.trim()) return;
    setLoading(true);
    try {
      const res = await apiFetch(`/api/items`, {
        method: "POST",
        body: JSON.stringify({ name: itemName, price: itemPrice, category: itemCategory }),
      });
      if (res.ok) {
        setItemName("");
        setItemPrice("");
        setItemCategory("");
        toast.success("New item added!");
      } else {
        toast.error("Failed to add item!");
      }
    } catch {
      toast.error("Server error!");
    }
    setLoading(false);
  };

  const handleAddIngredient = async (e) => {
    e.preventDefault();
    if (!ingredientName.trim()) return;
    setLoading(true);
    try {
      const res = await apiFetch(`/api/ingredients`, {
        method: "POST",
        body: JSON.stringify({ name: ingredientName, price: ingredientPrice }),
      });
      if (res.ok) {
        setIngredientName("");
        setIngredientPrice("");
        toast.success("New ingredient added!");
      } else {
        toast.error("Failed to add ingredient!");
      }
    } catch {
      toast.error("Server error!");
    }
    setLoading(false);
  };

  const handleAddSalesman = async (e) => {
    e.preventDefault();
    if (!salesmanName.trim()) return; // Only name is required
    setLoading(true);
    try {
      const res = await apiFetch(`/api/salesmen`, {
        method: "POST",
        body: JSON.stringify({ name: salesmanName, phone: salesmanPhone }), // phone can be empty
      });
      if (res.ok) {
        setSalesmanName("");
        setSalesmanPhone("");
        toast.success("New salesman added!");
      } else if (res.status === 409) {
        toast.error("Salesman with this name already exists!");
      } else {
        toast.error("Failed to add salesman!");
      }
    } catch {
      toast.error("Server error!");
    }
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Toaster position="top-center" />
      <div className="text-center mb-8">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#b4651f] font-bold mb-2">Your workspace</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#3a2413]">Add Food Item</h1>
        <p className="text-[#7a5c3e] mt-2">Add a food item, an ingredient, or a salesman — in English or Bangla, as you like.</p>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-6">
        {TABS.map((tab) => (
          <button key={tab.key} type="button" onClick={() => setActiveTab(tab.key)}
            className={`rounded-[18px] border px-3 py-3.5 text-left transition ${activeTab === tab.key ? "bg-[#3a2413] border-[#3a2413] text-[#fdf3df] shadow-[0_16px_32px_-16px_rgba(58,36,19,0.55)]" : "bg-[#fffaf0] border-[#e7d9c3] text-[#3a2413] hover:border-[#b4651f]"}`}>
            <span className="block font-bold text-sm sm:text-base">{tab.label}</span>
            <span className={`block text-[11px] sm:text-xs mt-0.5 ${activeTab === tab.key ? "text-[#d9c39c]" : "text-[#a07c55]"}`}>{tab.hint}</span>
          </button>
        ))}
      </div>
      <div className="bg-[#fffaf0] border border-[#e7d9c3] rounded-[24px] shadow-[0_24px_48px_-24px_rgba(58,36,19,0.35)] p-6 sm:p-8">
        {activeTab === "item" && (
          <form onSubmit={handleAddItem} className="space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#3a2413]">New food item</h2>
            <div><label className={labelCls}>Item name</label>
              <input type="text" placeholder="e.g. Butter Bun" value={itemName} onChange={(e) => setItemName(e.target.value)} className={inputCls} /></div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className={labelCls}>Price (৳)</label>
                <input type="text" inputMode="decimal" placeholder="e.g. 30" value={itemPrice} onChange={(e) => setItemPrice(e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Category</label>
                <input type="text" placeholder="e.g. Bun, Cake, Tray" value={itemCategory} onChange={(e) => setItemCategory(e.target.value)} className={inputCls} /></div>
            </div>
            <button type="submit" disabled={loading} className="w-full bg-[#b4651f] hover:bg-[#9a5518] text-[#fff7ea] font-bold py-3.5 rounded-full transition disabled:opacity-60">{loading ? "Adding..." : "Add item"}</button>
          </form>
        )}
        {activeTab === "ingredient" && (
          <form onSubmit={handleAddIngredient} className="space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#3a2413]">New ingredient</h2>
            <div><label className={labelCls}>Ingredient name</label>
              <input type="text" placeholder="e.g. Flour" value={ingredientName} onChange={(e) => setIngredientName(e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>Price (৳)</label>
              <input type="text" inputMode="decimal" placeholder="e.g. 65" value={ingredientPrice} onChange={(e) => setIngredientPrice(e.target.value)} className={inputCls} /></div>
            <button type="submit" disabled={loading} className="w-full bg-[#b4651f] hover:bg-[#9a5518] text-[#fff7ea] font-bold py-3.5 rounded-full transition disabled:opacity-60">{loading ? "Adding..." : "Add ingredient"}</button>
          </form>
        )}
        {activeTab === "salesman" && (
          <form onSubmit={handleAddSalesman} className="space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#3a2413]">New salesman</h2>
            <div><label className={labelCls}>Name</label>
              <input type="text" placeholder="Salesman name" value={salesmanName} onChange={(e) => setSalesmanName(e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>Phone number</label>
              <input type="text" inputMode="tel" placeholder="01XXXXXXXXX" value={salesmanPhone} onChange={(e) => setSalesmanPhone(e.target.value)} className={inputCls} /></div>
            <button type="submit" disabled={loading} className="w-full bg-[#b4651f] hover:bg-[#9a5518] text-[#fff7ea] font-bold py-3.5 rounded-full transition disabled:opacity-60">{loading ? "Adding..." : "Add salesman"}</button>
          </form>
        )}
      </div>
    </div>
  );
};

export default AddFoodItem;
