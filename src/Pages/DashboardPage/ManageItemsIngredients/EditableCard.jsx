import React, { useState } from "react";

const EditableCard = ({
  item,
  onSave,
  onDelete,
  type,
  onEditSave,
  categoryOptions,
  editableName,
}) => {
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState(item.name || "");
  const [price, setPrice] = useState(item.price || "");
  const [category, setCategory] = useState(item.category || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    if (type === "item") {
      await onSave(item._id, name, price, category);
    } else {
      await onSave(item._id, name, price);
    }
    setEdit(false);
    setSaving(false);
    if (onEditSave) onEditSave();
  };

  const handleKeyDown = async (e) => {
    if (e.key === "Enter") {
      await handleSave();
    }
  };

  const handleCancel = () => {
    setEdit(false);
    setName(item.name || "");
    setPrice(item.price || "");
    setCategory(item.category || "");
  };

  return (
    <div className="bg-white border border-accent/30 rounded-xl shadow-lg p-4 flex items-center justify-between gap-4 mb-4 transition hover:shadow-xl hover:border-accent/60">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
        <span className="text-2xl select-none">
          {type === "item" ? "🍞" : "🥣"}
        </span>
        <div>
          {edit && editableName ? (
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border border-accent/40 rounded px-3 py-1 text-secondary w-36 font-semibold mb-1 focus:outline-none focus:ring-2 focus:ring-accent/30 transition"
              placeholder="নাম"
              autoFocus
              style={{ marginBottom: 4 }}
              disabled={saving}
              onKeyDown={handleKeyDown}
            />
          ) : (
            <span className="font-semibold text-secondary text-lg">
              {item.name}
            </span>
          )}
          <div className="text-sm text-gray-500 mt-1">
            {edit ? (
              <>
                <input
                  type="text"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="border border-accent/40 rounded px-3 py-1 text-secondary w-28 mt-1 focus:outline-none focus:ring-2 focus:ring-accent/30 transition"
                  placeholder="দাম (৳)"
                  onKeyDown={handleKeyDown}
                  disabled={saving}
                />
                {type === "item" && categoryOptions && (
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="border border-accent/40 rounded px-3 py-1 text-secondary w-32 ml-2 focus:outline-none focus:ring-2 focus:ring-accent/30 transition"
                    disabled={saving}
                  >
                    {categoryOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                )}
              </>
            ) : (
              <span>
                <span className="font-bold text-accent">
                  {item.price ? item.price : "—"}
                </span>
                <span className="ml-1">৳</span>
                {type === "item" && (
                  <span className="ml-2 text-xs text-accent">
                    {item.category ? `(${item.category})` : ""}
                  </span>
                )}
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="flex gap-2">
        {edit ? (
          <>
            <button
              className="bg-green-500 text-white px-4 py-1 rounded shadow hover:bg-green-600 transition"
              onClick={handleSave}
              disabled={saving}
            >
              Save
            </button>
            <button
              className="bg-gray-400 text-white px-4 py-1 rounded shadow hover:bg-gray-500 transition"
              onClick={handleCancel}
              disabled={saving}
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              className="bg-primary text-white px-4 py-1 rounded shadow hover:bg-accent transition"
              onClick={() => setEdit(true)}
            >
              Edit
            </button>
            <button
              className="bg-white text-accent px-4 py-1 rounded border border-accent shadow hover:bg-accent hover:text-white transition"
              onClick={() => onDelete(item._id)}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default EditableCard;
