import React, { useCallback, useEffect, useMemo, useState } from "react";
import Select from "react-select";
import { toast, Toaster } from "react-hot-toast";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { apiFetch } from "../../../config/api";
import { useAutoRefresh } from "../../../hooks/useAutoRefresh";
import LoadingScreen from "../../../Components/LoadingScreen";
import { useLang } from "../../../provider/LanguageContext";
import EmptyWorkspace from "../../../Components/EmptyWorkspace";

const toEnglishNumber = (str) =>
  (str || "")
    .toString()
    .replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d))
    .replace("।", ".");

const toBangla = (n) =>
  n
    .toString()
    .replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d])
    .replace(/NaN/, "০");

const shiftDate = (dateStr, days) => {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

const DailyNetExpense = () => {
  const { t } = useLang();
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    const tzOffset = today.getTimezoneOffset() * 60000;
    return new Date(today.getTime() - tzOffset).toISOString().slice(0, 10);
  });
  const [usage, setUsage] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);

  const fetchUsage = useCallback((date) => {
    return apiFetch(`/api/usage/${date}`)
      .then((res) => res.json())
      .then((data) => {
        setUsage(data);
        return data;
      });
  }, []);

  // Fetch all items with price
  useEffect(() => {
    apiFetch(`/api/items`)
      .then((res) => res.json())
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch(() => toast.error("Failed to fetch items"));
  }, []);

  // Fetch usage for the selected date, and restore which items were
  // picked for that day (falls back to the first item).
  useEffect(() => {
    if (!items.length || !selectedDate) return;
    setLoading(true);
    fetchUsage(selectedDate)
      .then((data) => {
        if (Array.isArray(data.selectedItems) && data.selectedItems.length > 0) {
          setSelectedItems(data.selectedItems);
        } else {
          setSelectedItems([items[0].name]);
        }
      })
      .catch(() => toast.error("Failed to fetch usage"))
      .finally(() => setLoading(false));
  }, [items, selectedDate, fetchUsage]);

  // Auto-refresh (polling): pick up usage saved from another device.
  useAutoRefresh(() => {
    fetchUsage(selectedDate).catch(() => {});
  }, [selectedDate, fetchUsage]);

  const visibleUsageItems = useMemo(
    () => (usage?.items || []).filter((item) => selectedItems.includes(item.name)),
    [usage, selectedItems]
  );

  if (loading) return <LoadingScreen />;
  if (!items.length) {
    return (
      <EmptyWorkspace
        title="Your workspace is empty"
        message="Add your items first, then your daily net expense will appear here. You can write in English or Bangla."
      />
    );
  }
  if (!usage) return <LoadingScreen />;

  const itemPriceMap = {};
  items.forEach((item) => {
    const priceNum = parseFloat(toEnglishNumber(item.price));
    itemPriceMap[item.name] = isNaN(priceNum) ? 0 : priceNum;
  });

  let totalSales = 0;
  const salesRows = visibleUsageItems.map((item) => {
    const pcs = parseFloat(item.pieces) || 0;
    const price = itemPriceMap[item.name] || 0;
    const sales = pcs * price;
    totalSales += sales;
    return (
      <tr key={item.name}>
        <td className="border-[3px] px-2 py-1 text-secondary font-extrabold">
          {item.name}
        </td>
        <td className="border-[3px] px-2 py-1 text-right text-secondary font-extrabold">
          {toBangla(pcs)}
        </td>
        <td className="border-[3px] px-2 py-1 text-right text-secondary font-extrabold">
          {toBangla(price)}
        </td>
        <td className="border-[3px] px-2 py-1 text-right text-secondary font-extrabold">
          {toBangla(sales.toFixed(2))}
        </td>
      </tr>
    );
  });

  const totalExpense = parseFloat(usage.totalExpense) || 0;
  const netExpense = totalExpense - totalSales;

  // Save the picked items for this day back into the usage record.
  const handleSave = async () => {
    setSaving(true);
    try {
      const itemsForBackend = items.map((item, idx) => ({
        name: item.name,
        pieces: usage.pieces?.[idx] || "0",
        price: item.price || "0",
        totalSales: (
          (parseFloat(usage.pieces?.[idx]) || 0) * (parseFloat(item.price) || 0)
        ).toFixed(2),
      }));
      const payload = {
        date: selectedDate,
        items: itemsForBackend,
        prices: usage.prices || [],
        retails: usage.retails || [],
        pieces: usage.pieces || [],
        totalExpense: usage.totalExpense || "0",
        selectedItems,
      };
      const res = await apiFetch(`/usage`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        toast.success("সেভ হয়েছে!");
      } else {
        toast.error("সেভ হয়নি!");
      }
    } catch {
      toast.error("সেভ হয়নি!");
    }
    setSaving(false);
  };

  return (
    <>
      <Toaster position="top-center" />
      <div className="p-2 sm:p-4 max-w-full sm:max-w-5xl mx-auto">
        <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-secondary text-center">
          {t("দৈনিক নেট খরচ", "Daily Net Expense")}
        </h2>
        <div className="mb-6 flex flex-col sm:flex-row items-center gap-4 justify-center text-lg sm:text-xl">
          <label className="font-semibold text-secondary">Date:</label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="cursor-pointer p-2 rounded bg-primary/20 text-secondary font-bold border border-primary/40 hover:bg-primary/40 transition-colors text-xl"
              onClick={() => setSelectedDate(shiftDate(selectedDate, -1))}
              aria-label="Previous Day"
            >
              <FaChevronLeft className="text-2xl" />
            </button>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="text-secondary font-bold px-2 py-1 rounded text-lg sm:text-xl"
            />
            <button
              type="button"
              className="cursor-pointer p-2 rounded bg-primary/20 text-secondary font-bold border border-primary/40 hover:bg-primary/40 transition-colors text-xl"
              onClick={() => setSelectedDate(shiftDate(selectedDate, 1))}
              aria-label="Next Day"
            >
              <FaChevronRight className="text-2xl" />
            </button>
          </div>
          <button
            className="bg-accent text-white px-6 py-2 rounded font-bold shadow hover:bg-accent/90 transition disabled:opacity-60"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Saving..." : t("সেভ", "Save")}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse mb-4 text-lg sm:text-xl">
            <thead>
              <tr className="bg-primary/10">
                <th className="border-[3px] px-4 py-2 text-secondary font-extrabold text-lg sm:text-xl">
                  আইটেম
                </th>
                <th className="border-[3px] px-4 py-2 text-secondary font-extrabold text-lg sm:text-xl">
                  পিস
                </th>
                <th className="border-[3px] px-4 py-2 text-secondary font-extrabold text-lg sm:text-xl">
                  দাম
                </th>
                <th className="border-[3px] px-4 py-2 text-secondary font-extrabold text-lg sm:text-xl">
                  {t("মোট বিক্রি", "Total sales")}
                </th>
              </tr>
            </thead>
            <tbody>
              {salesRows}
              <tr className="font-bold bg-primary/20">
                <td
                  className="border-[3px] px-4 py-2 text-secondary text-right text-lg sm:text-xl"
                  colSpan={3}
                >
                  {t("মোট বিক্রি", "Total sales")}
                </td>
                <td className="border-[3px] px-4 py-2 text-right text-secondary text-lg sm:text-xl">
                  {toBangla(totalSales.toFixed(2))}
                </td>
              </tr>
              <tr className="font-bold bg-primary/30">
                <td
                  className="border-[3px] px-4 py-2 text-secondary text-right text-lg sm:text-xl"
                  colSpan={3}
                >
                  {t("মোট খরচ", "Total cost")}
                </td>
                <td className="border-[3px] px-4 py-2 text-right text-secondary text-lg sm:text-xl">
                  {toBangla(totalExpense.toFixed(2))}
                </td>
              </tr>
              <tr className="font-bold bg-primary/40">
                <td
                  className="border-[3px] px-4 py-2 text-secondary text-right text-lg sm:text-xl"
                  colSpan={3}
                >
                  {t("নেট খরচ", "Net expense")}
                </td>
                <td className="border-[3px] px-4 py-2 text-right text-secondary text-lg sm:text-xl">
                  {toBangla(netExpense.toFixed(2))}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="flex items-center flex-wrap gap-2 mb-4 justify-center">
          <label className="text-accent font-semibold min-w-fit">{t("আইটেম:", "Item:")}</label>
          <div className="min-w-[300px]">
            <Select
              isMulti
              options={items.map((item) => ({ value: item.name, label: item.name }))}
              value={selectedItems.map((name) => ({ value: name, label: name }))}
              onChange={(options) =>
                setSelectedItems(options.map((option) => option.value))
              }
              placeholder={t("আইটেম সিলেক্ট করুন...", "Select items...")}
              className="text-sm z-20"
              menuPlacement="top"
              styles={{
                control: (base, state) => ({
                  ...base,
                  backgroundColor: "white",
                  borderColor: state.isFocused ? "#a855f7" : "#d1d5db",
                  boxShadow: state.isFocused
                    ? "0 0 0 2px #c084fc, 0 2px 8px 0 rgba(160, 133, 247, 0.10)"
                    : "0 1px 4px 0 rgba(0,0,0,0.04)",
                  borderRadius: "0.75rem",
                  padding: "4px 8px",
                  fontSize: "0.95rem",
                  color: "#4b5563",
                  minHeight: "44px",
                  transition: "border-color 0.2s, box-shadow 0.2s, background 0.2s",
                }),
                option: (base, state) => ({
                  ...base,
                  backgroundColor: state.isSelected
                    ? "#a855f7"
                    : state.isFocused
                      ? "#f3c7a6"
                      : "white",
                  color: state.isSelected ? "white" : "#4b5563",
                  fontWeight: state.isSelected ? "bold" : "normal",
                  fontSize: "0.95rem",
                  cursor: "pointer",
                  borderRadius: "0.5rem",
                  margin: "2px 4px",
                  transition: "background 0.15s, color 0.15s",
                }),
                placeholder: (base) => ({
                  ...base,
                  color: "#a78bfa",
                  fontSize: "0.95rem",
                  fontWeight: 500,
                  letterSpacing: "0.01em",
                }),
                multiValue: (base) => ({
                  ...base,
                  backgroundColor: "#f3c7a6",
                  borderRadius: "0.5rem",
                  padding: "2px 8px",
                  fontSize: "0.85rem",
                  margin: "2px 2px",
                  boxShadow: "0 1px 2px 0 rgba(0,0,0,0.04)",
                }),
                multiValueLabel: (base) => ({
                  ...base,
                  color: "#4b5563",
                  fontWeight: 500,
                }),
                multiValueRemove: (base) => ({
                  ...base,
                  color: "#a855f7",
                  borderRadius: "0.5rem",
                  ":hover": {
                    backgroundColor: "#a855f7",
                    color: "white",
                  },
                }),
              }}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default DailyNetExpense;
