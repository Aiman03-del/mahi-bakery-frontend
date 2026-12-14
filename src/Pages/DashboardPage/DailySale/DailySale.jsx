import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast, Toaster } from "react-hot-toast";
import {
  FaChevronLeft,
  FaChevronRight,
  FaRegCalendarAlt,
} from "react-icons/fa";
import { MdCancel } from "react-icons/md";
import { apiFetch } from "../../../config/api";
import { useAutoRefresh } from "../../../hooks/useAutoRefresh";
import EmptyWorkspace from "../../../Components/EmptyWorkspace";
import LoadingScreen from "../../../Components/LoadingScreen";
import { useLang } from "../../../provider/LanguageContext";

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

const toBangla = (n) => String(n).replace(/\d/g, (d) => BN_DIGITS[d]);

const toEnglishNumber = (value) =>
  parseFloat(
    String(value ?? "").replace(/[০-৯]/g, (d) => BN_DIGITS.indexOf(d))
  ) || 0;

// Quantity cell with arrow-key navigation between salesmen (rows) and
// categories (columns), same as the live page.
const QtyInput = ({
  value,
  onChange,
  inputRef,
  rowIdx,
  colIdx,
  focused,
  setFocused,
  inputRefs,
  salesmenLength,
  categoryCount,
}) => {
  const focusCell = (row, col) => {
    setFocused({ row, col });
    setTimeout(() => {
      inputRefs.current[row]?.[col]?.current?.focus();
    }, 0);
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      focusCell(Math.min(rowIdx + 1, salesmenLength - 1), colIdx);
      e.preventDefault();
    } else if (e.key === "ArrowUp") {
      focusCell(Math.max(rowIdx - 1, 0), colIdx);
      e.preventDefault();
    } else if (e.key === "ArrowRight") {
      focusCell(rowIdx, Math.min(colIdx + 1, categoryCount - 1));
      e.preventDefault();
    } else if (e.key === "ArrowLeft") {
      focusCell(rowIdx, Math.max(colIdx - 1, 0));
      e.preventDefault();
    } else if (e.key === "Enter" && rowIdx < salesmenLength - 1) {
      focusCell(rowIdx + 1, colIdx);
      e.preventDefault();
    }
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      pattern="[০-৯]*"
      min="0"
      value={value}
      onChange={onChange}
      ref={inputRef}
      onFocus={() => setFocused({ row: rowIdx, col: colIdx })}
      onKeyDown={handleKeyDown}
      className={`px-2 py-1 rounded w-full outline-none transition text-xs sm:text-sm text-center ${
        focused.row === rowIdx && focused.col === colIdx
          ? "ring-accent bg-white"
          : ""
      }`}
      onWheel={(e) => e.target.blur()}
      onKeyDownCapture={(e) => {
        if (e.key === "ArrowUp" || e.key === "ArrowDown") e.preventDefault();
      }}
      placeholder="০"
    />
  );
};

const SalesmanSaleCard = ({
  salesman,
  rowIdx,
  categories,
  inputs,
  handleInput,
  inputRefs,
  focused,
  setFocused,
  salesmenLength,
  extraInputs,
  handleExtraInput,
  getSalesmanTotals,
  getSalesmanSummary,
}) => {
  const { t } = useLang();
  const { catTotals, grand } = useMemo(
    () => getSalesmanTotals(salesman._id),
    [getSalesmanTotals, salesman._id]
  );
  const summary = getSalesmanSummary(salesman._id);
  const prevDue = extraInputs[salesman._id]?.prevDue || "০";

  return (
    <div className="mb-6 sm:mb-8 rounded-lg shadow-xl p-2 sm:p-4">
      <div className="font-bold text-base sm:text-lg mb-2 text-secondary text-center break-words">
        {salesman.name}
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full w-full border mb-2 text-xs sm:text-sm">
          <thead>
            <tr className="bg-accent/10 text-secondary">
              <th className="p-2 border whitespace-nowrap">{t("ক্যাটেগরি", "Category")}</th>
              <th className="p-2 border whitespace-nowrap">{t("পরিমাণ", "Quantity")}</th>
              <th className="p-2 border whitespace-nowrap">{t("মোট", "Total")}</th>
            </tr>
          </thead>
          <tbody className="text-secondary">
            {categories.map((category, colIdx) => (
              <tr key={category}>
                <td className="p-2 border">{category}</td>
                <td className="p-2 border">
                  <QtyInput
                    value={inputs[salesman._id]?.[category] || ""}
                    onChange={(e) =>
                      handleInput(salesman._id, category, e.target.value)
                    }
                    inputRef={inputRefs.current[rowIdx]?.[colIdx]}
                    rowIdx={rowIdx}
                    colIdx={colIdx}
                    focused={focused}
                    setFocused={setFocused}
                    inputRefs={inputRefs}
                    salesmenLength={salesmenLength}
                    categoryCount={categories.length}
                  />
                </td>
                <td className="p-2 border text-right">
                  {catTotals[category]
                    ? toBangla(catTotals[category].toFixed(2))
                    : "—"}
                </td>
              </tr>
            ))}
            <tr className="font-bold bg-accent/10">
              <td className="p-2 border text-right" colSpan={2}>
                {t("মোট মালমূল্য", "Total goods value")}
              </td>
              <td className="p-2 border text-right">
                {grand ? toBangla(grand.toFixed(2)) : "—"}
              </td>
            </tr>
            <tr>
              <td className="p-2 border text-right" colSpan={2}>
                {t("পূর্বের বাকি", "Previous due")}
              </td>
              <td className="p-2 border text-right">
                <span className="block px-2 py-1 bg-gray-100 rounded text-gray-700 min-w-[60px]">
                  {prevDue}
                </span>
              </td>
            </tr>
            <tr className="font-bold bg-accent/10">
              <td className="p-2 border text-right" colSpan={2}>
                {t("মোট পাওনা", "Total due")}
              </td>
              <td className="p-2 border text-right">
                {summary.totalDue !== undefined
                  ? toBangla(summary.totalDue.toFixed(2))
                  : "—"}
              </td>
            </tr>
            <tr>
              <td className="p-2 border text-right" colSpan={2}>
                {t("জমা", "Deposit")}
              </td>
              <td className="p-2 border text-right">
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[০-৯]*"
                  min="0"
                  value={extraInputs[salesman._id]?.deposit || ""}
                  onChange={(e) =>
                    handleExtraInput(salesman._id, "deposit", e.target.value)
                  }
                  className="border px-2 py-1 rounded w-16 sm:w-20 text-xs sm:text-sm text-right"
                  placeholder="০"
                />
              </td>
            </tr>
            <tr className="font-bold bg-accent/10">
              <td className="p-2 border text-right" colSpan={2}>
                {t("বর্তমান বাকি", "Current due")}
              </td>
              <td className="p-2 border text-right">
                {summary.currDue !== undefined
                  ? toBangla(summary.currDue.toFixed(2))
                  : "—"}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

const DailySale = () => {
  const { t } = useLang();
  const [date, setDate] = useState(() => {
    const today = new Date();
    const tzOffset = today.getTimezoneOffset() * 60000;
    return new Date(today.getTime() - tzOffset).toISOString().slice(0, 10);
  });
  const [salesmen, setSalesmen] = useState([]);
  const [categories, setCategories] = useState([]); // [{ category, price }]
  const [inputs, setInputs] = useState({}); // { salesmanId: { category: qty } }
  const [extraInputs, setExtraInputs] = useState({}); // { salesmanId: { prevDue, deposit } }
  const [dailyData, setDailyData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [focused, setFocused] = useState({ row: 0, col: 0 });
  const inputRefs = useRef([]);
  const dirtyRef = useRef(false); // unsaved typing — polling must not wipe it

  const categoryNames = useMemo(
    () => categories.map((c) => c.category),
    [categories]
  );

  useEffect(() => {
    apiFetch(`/api/salesmen`)
      .then((res) => res.json())
      .then((data) => setSalesmen(Array.isArray(data) ? data : []))
      .catch(() => setSalesmen([]));
    apiFetch(`/api/categories`)
      .then((res) => res.json())
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => setCategories([]));
  }, []);

  const fetchDailySale = useCallback((forDate, { silent = false } = {}) => {
    if (!silent) setLoading(true);
    return apiFetch(`/api/daily-sale/${forDate}`)
      .then((res) => res.json())
      .then((data) => setDailyData(Array.isArray(data) ? data : []))
      .catch(() => {
        if (!silent) setDailyData([]);
      })
      .finally(() => {
        if (!silent) setLoading(false);
      });
  }, []);

  useEffect(() => {
    dirtyRef.current = false;
    fetchDailySale(date);
  }, [date, fetchDailySale]);

  // Auto-refresh (polling): pick up saves from another device, but never
  // while this device has unsaved typing in the form.
  useAutoRefresh(() => {
    if (!dirtyRef.current) fetchDailySale(date, { silent: true });
  }, [date, fetchDailySale]);

  useEffect(() => {
    inputRefs.current = salesmen.map(() =>
      categoryNames.map(() => React.createRef())
    );
  }, [salesmen, categoryNames]);

  // Fill the form from the saved day (backend already carries prevDue
  // forward from the salesman's last entry).
  useEffect(() => {
    if (!Array.isArray(dailyData) || !dailyData.length) {
      setInputs({});
      setExtraInputs({});
      return;
    }
    const nextInputs = {};
    const nextExtra = {};
    for (const sale of dailyData) {
      if (Array.isArray(sale.categories)) {
        nextInputs[sale.salesmanId] = {};
        for (const entry of sale.categories) {
          nextInputs[sale.salesmanId][entry.name] = toBangla(entry.qty ?? "");
        }
      }
      nextExtra[sale.salesmanId] = {
        prevDue:
          sale.prevDue !== undefined && sale.prevDue !== null
            ? toBangla(sale.prevDue)
            : "",
        deposit:
          sale.deposit !== undefined && sale.deposit !== null
            ? toBangla(sale.deposit)
            : "",
      };
    }
    setInputs(nextInputs);
    setExtraInputs(nextExtra);
  }, [dailyData]);

  const handleInput = (salesmanId, category, value) => {
    dirtyRef.current = true;
    const banglaValue = value
      .replace(/[^০-৯0-9]/g, "")
      .replace(/\d/g, (d) => BN_DIGITS[d]);
    setInputs((prev) => ({
      ...prev,
      [salesmanId]: { ...prev[salesmanId], [category]: banglaValue },
    }));
  };

  const handleExtraInput = (salesmanId, field, value) => {
    dirtyRef.current = true;
    const banglaValue = value
      .replace(/[^০-৯0-9.]/g, "")
      .replace(/\d/g, (d) => BN_DIGITS[d]);
    setExtraInputs((prev) => ({
      ...prev,
      [salesmanId]: { ...prev[salesmanId], [field]: banglaValue },
    }));
  };

  const getQty = useCallback(
    (salesmanId, category) => toEnglishNumber(inputs[salesmanId]?.[category]),
    [inputs]
  );

  const getExtraNumber = useCallback(
    (salesmanId, field) => toEnglishNumber(extraInputs[salesmanId]?.[field]),
    [extraInputs]
  );

  const getCategoryPrice = useCallback(
    (category) => {
      const found = categories.find((c) => c.category === category);
      return found ? toEnglishNumber(found.price) : 0;
    },
    [categories]
  );

  const getSalesmanTotals = useCallback(
    (salesmanId) => {
      const catTotals = {};
      let grand = 0;
      for (const category of categoryNames) {
        const total = getQty(salesmanId, category) * getCategoryPrice(category);
        catTotals[category] = total;
        grand += total;
      }
      return { catTotals, grand };
    },
    [categoryNames, getQty, getCategoryPrice]
  );

  const getSalesmanSummary = useCallback(
    (salesmanId) => {
      const { grand } = getSalesmanTotals(salesmanId);
      const prevDue = getExtraNumber(salesmanId, "prevDue");
      const deposit = getExtraNumber(salesmanId, "deposit");
      const totalDue = grand + prevDue;
      return { grand, prevDue, totalDue, deposit, currDue: totalDue - deposit };
    },
    [getSalesmanTotals, getExtraNumber]
  );

  const summary = useMemo(() => {
    let totalGrand = 0;
    let totalDue = 0;
    let totalDeposit = 0;
    let totalCurrDue = 0;
    salesmen.forEach((salesman) => {
      const s = getSalesmanSummary(salesman._id);
      totalGrand += s.grand || 0;
      totalDue += s.totalDue || 0;
      totalDeposit += s.deposit || 0;
      totalCurrDue += s.currDue || 0;
    });
    return { totalGrand, totalDue, totalDeposit, totalCurrDue };
  }, [salesmen, getSalesmanSummary]);

  const shiftDate = (days) => {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    setDate(d.toISOString().slice(0, 10));
  };

  const handleSaveAll = async () => {
    setSaving(true);
    const sales = salesmen.map((salesman) => {
      const categoryEntries = categoryNames.map((category) => {
        const qty = getQty(salesman._id, category);
        const total = qty * getCategoryPrice(category);
        return { name: category, qty, total: Number(total.toFixed(2)) };
      });
      const totalAmount = categoryEntries.reduce((sum, c) => sum + c.total, 0);
      const prevDue = getExtraNumber(salesman._id, "prevDue");
      const deposit = getExtraNumber(salesman._id, "deposit");
      const totalDue = totalAmount + prevDue;
      const currDue = totalDue - deposit;
      return {
        salesmanId: salesman._id,
        date,
        categories: categoryEntries,
        totalAmount: Number(totalAmount.toFixed(2)),
        prevDue: Number(prevDue.toFixed(2)),
        totalDue: Number(totalDue.toFixed(2)),
        deposit: Number(deposit.toFixed(2)),
        currDue: Number(currDue.toFixed(2)),
        selectedCategories: categoryNames,
      };
    });

    try {
      const res = await apiFetch(`/api/daily-sale`, {
        method: "POST",
        body: JSON.stringify({ date, sales }),
      });
      if (!res.ok) throw new Error("Save failed");
      toast.success("সেভ হয়েছে!");
      dirtyRef.current = false;
      fetchDailySale(date); // immediate refetch after own save
    } catch (err) {
      toast.error("সেভ হয়নি!");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-2 sm:p-4 max-w-5xl sm:max-w-3xl mx-auto w-full">
      <Toaster position="top-center" />
      <h1 className="text-lg sm:text-xl font-bold mb-4 text-accent text-center">
        Daily Sale Entry
      </h1>
      <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row items-center gap-2 sm:gap-4 justify-between w-full">
        <div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto">
          <label className="text-accent font-semibold min-w-fit">Date:</label>
          <div className="flex items-center bg-white border border-primary/40 rounded-lg shadow-sm px-2 py-1 gap-1 focus-within:ring-2 focus-within:ring-accent transition">
            <button
              type="button"
              className="p-2 rounded hover:bg-primary/10 text-secondary transition-colors"
              onClick={() => shiftDate(-1)}
              aria-label="আগের দিন"
            >
              <FaChevronLeft />
            </button>
            <span className="text-accent/80 pl-1">
              <FaRegCalendarAlt />
            </span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="border-none outline-none bg-transparent px-1 py-1 rounded text-base font-semibold text-secondary focus:ring-0 focus:outline-none min-w-[120px]"
              style={{ minWidth: 120 }}
            />
            <button
              type="button"
              className="p-2 rounded hover:bg-primary/10 text-secondary transition-colors"
              onClick={() => shiftDate(1)}
              aria-label="পরের দিন"
            >
              <FaChevronRight />
            </button>
          </div>
        </div>
        <div>
          <div className="flex gap-2">
            <button
              className="bg-accent text-white px-6 py-2 rounded font-bold shadow hover:bg-accent/90 transition w-full sm:w-auto max-w-xs flex items-center justify-center gap-2"
              onClick={handleSaveAll}
              disabled={saving}
            >
              {saving ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5 text-white"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    />
                  </svg>
                  সেভ হচ্ছে...
                </>
              ) : (
                "Save All"
              )}
            </button>
            <button
              className="bg-accent text-white px-4 py-2 rounded font-bold shadow hover:text-accent cursor-pointer hover:bg-primary/90 transition w-full sm:w-auto max-w-xs flex items-center justify-center gap-2"
              onClick={() => setShowSummary(true)}
              type="button"
            >
              Watch summary
            </button>
          </div>
        </div>
      </div>

      {showSummary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-primary rounded-lg shadow-lg p-6 min-w-[320px] max-w-xs w-full relative">
            <button
              className="absolute top-2 right-2 text-secondary hover:text-accent text-xl"
              onClick={() => setShowSummary(false)}
              aria-label="Close"
              type="button"
            >
              <MdCancel className="cursor-pointer" />
            </button>
            <h2 className="text-lg font-bold text-accent mb-4 text-center">
              Summary
            </h2>
            <div className="space-y-2 text-secondary">
              <div className="flex justify-between">
                <span>{t("মোট মালমূল্য:", "Total goods value:")}</span>
                <span className="font-bold">
                  {toBangla(summary.totalGrand.toFixed(2))}
                </span>
              </div>
              <div className="flex justify-between">
                <span>{t("মোট পাওনা:", "Total due:")}</span>
                <span className="font-bold">
                  {toBangla(summary.totalDue.toFixed(2))}
                </span>
              </div>
              <div className="flex justify-between">
                <span>{t("মোট জমা:", "Total deposit:")}</span>
                <span className="font-bold">
                  {toBangla(summary.totalDeposit.toFixed(2))}
                </span>
              </div>
              <div className="flex justify-between">
                <span>{t("মোট বর্তমান বাকি:", "Total current due:")}</span>
                <span className="font-bold">
                  {toBangla(summary.totalCurrDue.toFixed(2))}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {loading ? (
          <LoadingScreen />
        ) : !salesmen.length ? (
          <EmptyWorkspace
            title="Your workspace is empty"
            message="Add your salesmen and items first, then daily sale entry will appear here. You can write in English or Bangla."
          />
        ) : (
          salesmen.map((salesman, rowIdx) => (
            <SalesmanSaleCard
              key={salesman._id}
              salesman={salesman}
              rowIdx={rowIdx}
              categories={categoryNames}
              inputs={inputs}
              handleInput={handleInput}
              inputRefs={inputRefs}
              focused={focused}
              setFocused={setFocused}
              salesmenLength={salesmen.length}
              extraInputs={extraInputs}
              handleExtraInput={handleExtraInput}
              getSalesmanTotals={getSalesmanTotals}
              getSalesmanSummary={getSalesmanSummary}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default DailySale;
