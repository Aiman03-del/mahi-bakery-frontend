import React, { useState } from "react";
import { apiFetch } from "../../../config/api";

// Category cards with an editable price (updates every item in the
// category) — click a card to see which items belong to it.
const CategoriesTab = ({ categories, fetchCategories, items = [] }) => {
  const [editingIndex, setEditingIndex] = useState(null);
  const [price, setPrice] = useState("");
  const [saving, setSaving] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const startEdit = (index, currentPrice) => {
    setEditingIndex(index);
    setPrice(currentPrice || "");
  };

  const savePrice = async (category) => {
    setSaving(true);
    await apiFetch(`/api/categories/${encodeURIComponent(category)}`, {
      method: "PUT",
      body: JSON.stringify({ price }),
    });
    setEditingIndex(null);
    setSaving(false);
    fetchCategories();
  };

  const selectedItems = selectedCategory
    ? items.filter((item) => item.category === selectedCategory)
    : [];

  return (
    <div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {categories.map((category, index) => (
          <div
            key={category.category}
            className={`bg-white border border-accent/30 rounded-xl shadow-lg p-4 flex items-center justify-between gap-4 mb-4 cursor-pointer transition ${
              selectedCategory === category.category ? "ring-2 ring-accent" : ""
            }`}
            onClick={() => setSelectedCategory(category.category)}
          >
            <span className="font-semibold text-secondary text-lg">
              {category.category}
            </span>
            <div className="flex items-center gap-2">
              {editingIndex === index ? (
                <>
                  <input
                    type="text"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="border border-accent/40 rounded px-3 py-1 text-secondary w-24 font-semibold focus:outline-none focus:ring-2 focus:ring-accent/30 transition"
                    placeholder="দাম (৳)"
                    disabled={saving}
                  />
                  <button
                    className="bg-green-500 text-white px-3 py-1 rounded shadow hover:bg-green-600 transition"
                    onClick={() => savePrice(category.category)}
                    disabled={saving}
                  >
                    Save
                  </button>
                  <button
                    className="bg-gray-400 text-white px-3 py-1 rounded shadow hover:bg-gray-500 transition"
                    onClick={() => setEditingIndex(null)}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <span className="font-bold text-accent">
                    {category.price ? category.price : "—"}
                  </span>
                  <span className="ml-1">৳</span>
                  <button
                    className="bg-primary text-white px-3 py-1 rounded shadow hover:bg-accent transition"
                    onClick={(e) => {
                      e.stopPropagation();
                      startEdit(index, category.price);
                    }}
                  >
                    Edit
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
      {selectedCategory && (
        <div className="mt-6">
          <h3 className="text-lg font-bold text-accent mb-2">
            {selectedCategory} ক্যাটেগরির আইটেমসমূহ:
          </h3>
          {selectedItems.length > 0 ? (
            <ul className="list-disc ml-6">
              {selectedItems.map((item) => (
                <li key={item._id} className="mb-1 text-secondary font-semibold">
                  {item.name}
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-gray-400">এই ক্যাটেগরিতে কোনো আইটেম নেই।</div>
          )}
        </div>
      )}
    </div>
  );
};

export default CategoriesTab;
