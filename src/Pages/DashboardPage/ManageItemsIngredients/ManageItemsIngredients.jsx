import React, { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import EditableCard from "./EditableCard";
import EditableSalesmanCard from "./EditableSalesmanCard";
import CategoriesTab from "./CategoriesTab";
import { getTimestampFromObjectId, paginate } from "./helpers";
import useSalesmen from "./useSalesmen";
import { apiFetch } from "../../../config/api";

const PAGE_SIZE = 6;

const CATEGORY_OPTIONS = [
  { value: "", label: "ক্যাটেগরি" },
  { value: "কাচা", label: "কাচা" },
  { value: "বড়", label: "বড়" },
  { value: "ট্রে", label: "ট্রে" },
  { value: "পেস্ট্রি", label: "পেস্ট্রি" },
];

const TABS = [
  { key: "items", label: "Items" },
  { key: "ingredients", label: "Ingredients" },
  { key: "salesmen", label: "Salesmen" },
  { key: "categories", label: "Categories" },
];

const ManageItemsIngredients = () => {
  const [items, setItems] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("items");
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");

  const {
    salesmen,
    fetchSalesmen,
    handleSaveSalesman,
    handleDeleteSalesman,
  } = useSalesmen();

  const fetchData = useCallback(
    async (keepPage = false) => {
      setLoading(true);
      const res = await apiFetch(`/api/manage`);
      const data = await res.json();
      setItems(data.items || []);
      setIngredients(data.ingredients || []);
      await fetchSalesmen();
      setLoading(false);
      if (!keepPage) setPage(0);
    },
    [fetchSalesmen]
  );

  const fetchCategories = useCallback(async () => {
    const res = await apiFetch(`/api/categories`);
    const data = await res.json();
    setCategories(Array.isArray(data) ? data : []);
  }, []);

  useEffect(() => {
    fetchData();
    fetchCategories();
  }, [fetchData, fetchCategories]);

  // Reset pagination when tab or search changes
  useEffect(() => {
    setPage(0);
  }, [activeTab, search]);

  // Sort: পুরাতন (createdAt/objectId timestamp ছোট) উপরে, নতুন নিচে
  const sortOldFirst = (arr) =>
    [...arr].sort(
      (a, b) =>
        (a.createdAt
          ? new Date(a.createdAt).getTime()
          : getTimestampFromObjectId(a._id)) -
        (b.createdAt
          ? new Date(b.createdAt).getTime()
          : getTimestampFromObjectId(b._id))
    );
  const sortNewFirst = (arr) =>
    [...arr].sort(
      (a, b) =>
        (b.createdAt
          ? new Date(b.createdAt).getTime()
          : getTimestampFromObjectId(b._id)) -
        (a.createdAt
          ? new Date(a.createdAt).getTime()
          : getTimestampFromObjectId(a._id))
    );

  const handlePrev = () => setPage((p) => Math.max(0, p - 1));
  const handleNext = (total) =>
    setPage((p) => (p + 1 < Math.ceil(total / PAGE_SIZE) ? p + 1 : p));

  const handleSaveItem = async (id, name, price, category) => {
    await apiFetch(`/api/items/${id}`, {
      method: "PUT",
      body: JSON.stringify({ name, price, category }),
    });
  };

  const handleDeleteItem = async (id) => {
    if (!window.confirm("Are you sure to delete this item?")) return;
    await apiFetch(`/api/items/${id}`, { method: "DELETE" });
    fetchData();
  };

  const handleSaveIngredient = async (id, name, price) => {
    await apiFetch(`/api/ingredients/${id}`, {
      method: "PUT",
      body: JSON.stringify({ name, price }),
    });
  };

  const handleDeleteIngredient = async (id) => {
    if (!window.confirm("Are you sure to delete this ingredient?")) return;
    await apiFetch(`/api/ingredients/${id}`, { method: "DELETE" });
    fetchData();
  };

  // Search matches float to the top; the rest keep the old/new pagination.
  const splitBySearch = (data) => {
    if (!search) return { matches: [], rest: data };
    const query = search.toLowerCase();
    return {
      matches: data.filter((entry) =>
        (entry.name || "").toLowerCase().includes(query)
      ),
      rest: data.filter(
        (entry) => !(entry.name || "").toLowerCase().includes(query)
      ),
    };
  };

  const renderSection = (data, type) => {
    if (!data.length) {
      return <div className="text-gray-400 text-center">No {type} found.</div>;
    }
    const { matches, rest } = splitBySearch(data);

    // পুরাতন ৩টা, নতুন ৩টা (pagination), duplicates removed
    const oldItems = paginate(sortOldFirst(rest), page, Math.ceil(PAGE_SIZE / 2));
    const newItems = paginate(sortNewFirst(rest), page, Math.floor(PAGE_SIZE / 2));
    const pageItems = [];
    const seen = new Set();
    [...oldItems, ...newItems].forEach((item) => {
      if (!seen.has(item._id)) {
        pageItems.push(item);
        seen.add(item._id);
      }
    });

    const renderCard = (item) => (
      <EditableCard
        item={item}
        onSave={
          type === "item"
            ? (id, name, price, category) =>
                handleSaveItem(
                  id,
                  name,
                  price,
                  category !== undefined ? category : item.category || ""
                )
            : handleSaveIngredient
        }
        onDelete={type === "item" ? handleDeleteItem : handleDeleteIngredient}
        type={type}
        onEditSave={() => fetchData(true)}
        categoryOptions={type === "item" ? CATEGORY_OPTIONS : undefined}
        editableName
      />
    );

    return (
      <>
        <AnimatePresence>
          {matches.map((item) => (
            <motion.div
              key={item._id}
              initial={{ scale: 0.95, opacity: 0, y: -20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: -20 }}
              transition={{ duration: 0.25 }}
            >
              {renderCard(item)}
            </motion.div>
          ))}
        </AnimatePresence>
        <AnimatePresence>
          {pageItems.map((item) => (
            <motion.div
              key={item._id}
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ duration: 0.2 }}
            >
              {renderCard(item)}
            </motion.div>
          ))}
        </AnimatePresence>
        <div className="flex justify-center gap-4 mt-4">
          <button
            className="px-3 py-1 rounded bg-gray-200 text-secondary font-semibold disabled:opacity-50"
            onClick={handlePrev}
            disabled={page === 0}
          >
            Prev
          </button>
          <button
            className="px-3 py-1 rounded bg-gray-200 text-secondary font-semibold disabled:opacity-50"
            onClick={() => handleNext(rest.length)}
            disabled={(page + 1) * PAGE_SIZE >= rest.length}
          >
            Next
          </button>
        </div>
      </>
    );
  };

  const renderSalesmen = () => {
    if (!salesmen.length) {
      return <div className="text-gray-400 text-center">No salesmen found.</div>;
    }
    const { matches, rest } = splitBySearch(salesmen);
    const renderCard = (salesman) => (
      <EditableSalesmanCard
        salesman={salesman}
        onSave={handleSaveSalesman}
        onDelete={handleDeleteSalesman}
        onEditSave={fetchSalesmen}
      />
    );
    return (
      <>
        <AnimatePresence>
          {matches.map((salesman) => (
            <motion.div
              key={salesman._id}
              initial={{ scale: 0.95, opacity: 0, y: -20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: -20 }}
              transition={{ duration: 0.25 }}
            >
              {renderCard(salesman)}
            </motion.div>
          ))}
        </AnimatePresence>
        <AnimatePresence>
          {rest.map((salesman) => (
            <motion.div
              key={salesman._id}
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ duration: 0.2 }}
            >
              {renderCard(salesman)}
            </motion.div>
          ))}
        </AnimatePresence>
      </>
    );
  };

  const searchPlaceholder =
    activeTab === "items"
      ? "Search items..."
      : activeTab === "ingredients"
        ? "Search ingredients..."
        : "Search salesmen...";

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-center mb-6 text-accent">
        Managing
      </h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 mb-6 gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            className={`px-4 py-2 rounded-t-lg font-semibold ${
              activeTab === tab.key
                ? "bg-accent text-white"
                : "bg-gray-200 text-secondary"
            }`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="flex justify-center mb-4">
        {(activeTab === "items" ||
          activeTab === "ingredients" ||
          activeTab === "salesmen") && (
          <div className="relative w-72">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
              <svg
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <circle cx="11" cy="11" r="7" />
                <line x1="16.5" y1="16.5" x2="21" y2="21" />
              </svg>
            </span>
            <input
              type="text"
              placeholder={searchPlaceholder}
              className="pl-10 pr-8 py-2 rounded border focus:border-accent focus:ring-1 focus:ring-accent outline-none w-full transition-all duration-150 shadow-sm text-accent font-semibold"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoComplete="off"
            />
            {search && (
              <button
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-accent focus:outline-none"
                onClick={() => setSearch("")}
                tabIndex={-1}
                type="button"
                aria-label="Clear search"
              >
                <svg
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <line x1="6" y1="6" x2="18" y2="18" />
                  <line x1="6" y1="18" x2="18" y2="6" />
                </svg>
              </button>
            )}
          </div>
        )}
      </div>
      {loading ? (
        <div className="text-center">Loading...</div>
      ) : (
        <>
          {activeTab === "items" && (
            <div>
              <h2 className="text-lg font-semibold mb-4 text-secondary">
                Food Items
              </h2>
              {renderSection(items, "item")}
            </div>
          )}
          {activeTab === "ingredients" && (
            <div>
              <h2 className="text-lg font-semibold mb-4 text-secondary">
                Ingredients
              </h2>
              {renderSection(ingredients, "ingredient")}
            </div>
          )}
          {activeTab === "salesmen" && (
            <div>
              <h2 className="text-lg font-semibold mb-4 text-secondary">
                Salesmen
              </h2>
              {renderSalesmen()}
            </div>
          )}
          {activeTab === "categories" && (
            <div>
              <h2 className="text-lg font-semibold mb-4 text-secondary">
                Categories
              </h2>
              <CategoriesTab
                categories={categories}
                fetchCategories={fetchCategories}
                items={items}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ManageItemsIngredients;
