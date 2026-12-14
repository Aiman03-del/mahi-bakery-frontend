import React, { useEffect, useMemo, useState } from "react";
import { Toaster } from "react-hot-toast";
import DatePicker from "./DatePicker";
import SalesmanTable from "./SalesmanTable";
import CalendarModal from "./CalendarModal";
import useSalesmanOrder from "./useSalesmanOrder";
import { toBangla } from "./helpers";
import { apiFetch } from "../../../config/api";
import LoadingScreen from "../../../Components/LoadingScreen";
import { useLang } from "../../../provider/LanguageContext";
import EmptyWorkspace from "../../../Components/EmptyWorkspace";

const SalesmanOrder = () => {
  const { t } = useLang();
  const {
    items,
    salesmen,
    loading,
    cellValues,
    ghorerMal,
    date,
    setDate,
    showDateModal,
    setShowDateModal,
    saving,
    inputRefs,
    calendarDate,
    setCalendarDate,
    handleCellChange,
    handleCellBlur,
    handleGhorerMalChange,
    handleKeyDown,
    handleSaveAll,
    getTotalPieces,
    totalGhorerMal,
    totalMotPcs,
  } = useSalesmanOrder();

  const [categories, setCategories] = useState([]);

  useEffect(() => {
    apiFetch(`/api/categories`)
      .then((res) => res.json())
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => setCategories([]));
  }, []);

  const categoryNames = useMemo(
    () => categories.map((c) => c.category),
    [categories]
  );

  // Total pieces per category, summed from the items in that category.
  const categoryTotals = useMemo(() => {
    const totals = {};
    categoryNames.forEach((name) => {
      totals[name] = 0;
    });
    items.forEach((item) => {
      if (item.category && Object.prototype.hasOwnProperty.call(totals, item.category)) {
        totals[item.category] += getTotalPieces(item._id) || 0;
      }
    });
    return totals;
    // getTotalPieces reads cellValues/ghorerMal/salesmen, so depend on those
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, categoryNames, cellValues, ghorerMal, salesmen]);

  if (loading) return <LoadingScreen />;
  if (!salesmen.length || !items.length) {
    return (
      <EmptyWorkspace
        title="Your workspace is empty"
        message="Add your salesmen and items first, then salesman orders will appear here. You can write in English or Bangla."
      />
    );
  }

  return (
    <>
      <Toaster position="top-center" />
      <div className="p-2 sm:p-4 max-w-full sm:max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-accent text-center flex-1">
            Salesman Order
          </h1>
          <DatePicker
            date={date}
            setDate={setDate}
            setShowDateModal={setShowDateModal}
            saving={saving}
            handleSaveAll={handleSaveAll}
          />
        </div>
        <CalendarModal
          show={showDateModal}
          onClose={() => setShowDateModal(false)}
          date={date}
          calendarDate={calendarDate}
          setCalendarDate={setCalendarDate}
          setDate={setDate}
        />
        <div className="rounded-xl shadow-lg p-2 sm:p-4 border border-accent/20 overflow-x-auto mb-2">
          <SalesmanTable
            items={items}
            salesmen={salesmen}
            cellValues={cellValues}
            handleCellChange={handleCellChange}
            handleCellBlur={handleCellBlur}
            ghorerMal={ghorerMal}
            handleGhorerMalChange={handleGhorerMalChange}
            inputRefs={inputRefs}
            handleKeyDown={handleKeyDown}
            getTotalPieces={getTotalPieces}
            totalGhorerMal={totalGhorerMal}
            totalMotPcs={totalMotPcs}
            toBangla={toBangla}
          />
          <div className="overflow-x-auto mt-2">
            <table className="w-full border-collapse rounded-xl shadow text-base sm:text-lg">
              <thead>
                <tr className="bg-primary/20">
                  <th className="border px-4 py-2 text-secondary font-bold whitespace-nowrap">
                    ক্যাটাগরি
                  </th>
                  <th className="border px-4 py-2 text-secondary font-bold whitespace-nowrap">
                    {t("মোট পিস", "Total pieces")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {categoryNames.map((name) => (
                  <tr key={name}>
                    <td className="border px-4 py-2 text-secondary whitespace-nowrap">
                      {name}
                    </td>
                    <td className="border px-4 py-2 text-secondary text-right font-bold whitespace-nowrap">
                      {toBangla(categoryTotals[name] || 0)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-primary/10">
                  <td className="border px-4 py-2 text-secondary whitespace-nowrap">
                    {t("মোট ঘরের মাল", "Total house stock")}
                  </td>
                  <td className="font-bold border px-4 py-2 text-secondary text-right whitespace-nowrap">
                    {toBangla(totalGhorerMal)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="block sm:hidden text-xs text-gray-400 text-center mt-2">
          {t("টেবিলটি দেখতে ডানদিকে স্ক্রল করুন।", "Scroll right to see the table.")}
        </div>
        <style>
          {`
          .custom-calendar .react-calendar__month-view__weekdays__weekday abbr {
            font-weight: bold;
          }
          .custom-calendar .react-calendar__navigation__label {
            color: var(--color-secondary, #a05a2c);
            font-weight: bold;
          }
          .custom-calendar .react-calendar__navigation button {
            color: var(--color-secondary, #a05a2c);
            font-weight: bold;
          }
          .custom-calendar .calendar-holiday {
            color: var(--color-secondary, #a05a2c) !important;
            font-weight: bold;
          }
          .custom-calendar .calendar-weekday {
            color: #222 !important;
            font-weight: bold;
          }
          `}
        </style>
      </div>
    </>
  );
};

export default SalesmanOrder;
