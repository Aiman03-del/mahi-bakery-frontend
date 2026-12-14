import React, { useMemo, useCallback, useEffect, useRef, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import Select from "react-select";
import { Toaster } from "react-hot-toast";
import useDailyCalculation from "./useDailyCalculation";
import DatePickerWithControls from "./DatePickerWithControls";
import IngredientRow from "./IngredientRow";
import SaveButton from "./SaveButton";
import { useLang } from "../../../provider/LanguageContext";
import EmptyWorkspace from "../../../Components/EmptyWorkspace";
import LoadingScreen from "../../../Components/LoadingScreen";

const MemoizedIngredientRow = React.memo(IngredientRow);

const DailyCalculation = () => {
  const { t } = useLang();
  const {
    selectedDate,
    setSelectedDate,
    displayDate,
    loading,
    items,
    ingredients,
    values,
    prices,
    retails,
    pieces,
    inputRefs,
    priceRefs,
    retailRefs,
    piecesRefs,
    handleChange,
    handlePriceChange,
    handleRetailChange,
    handlePiecesChange,
    handlePriceKeyDown,
    handleRetailKeyDown,
    toBangla,
    rowSum,
    handleSave,
    isDatePickerOpen,
    setIsDatePickerOpen,
    defaultPrices,
    getPrice,
    savedSelectedItems,
  } = useDailyCalculation();

  // Which item columns are shown for this day (saved with the record)
  const [selectedItems, setSelectedItems] = useState([]);
  const syncedDateRef = useRef(null);

  useEffect(() => {
    if (!items.length || !savedSelectedItems) return;
    if (savedSelectedItems.date !== selectedDate) return;
    if (syncedDateRef.current === selectedDate) return;
    syncedDateRef.current = selectedDate;
    setSelectedItems(
      savedSelectedItems.selectedItems.length > 0
        ? savedSelectedItems.selectedItems
        : items.slice(0, 1)
    );
  }, [items, selectedDate, savedSelectedItems]);

  const visibleItems = useMemo(
    () => items.filter((item) => selectedItems.includes(item)),
    [items, selectedItems]
  );
  const visibleIndexes = useMemo(
    () => visibleItems.map((item) => items.indexOf(item)),
    [visibleItems, items]
  );

  // react-hook-form setup
  const { control, handleSubmit, setValue, getValues } = useForm({
    defaultValues: {
      values,
      prices,
      retails,
      pieces,
    },
    mode: "onChange",
  });

  // Update form values when data changes (sync with state)
  React.useEffect(() => {
    setValue("values", values);
    setValue("prices", prices);
    setValue("retails", retails);
    setValue("pieces", pieces);
  }, [values, prices, retails, pieces, setValue]);

  // Memoize handlers to avoid unnecessary re-renders
const memoHandleChange = useCallback(
  (rowIdx, colIdx, e) => {
    const event = { ...e };
    handleChange(rowIdx, colIdx, event);
    const numericVal = event.target.value.replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d).toString());
    const newValues = getValues("values").map((arr) => [...arr]);
    newValues[rowIdx][colIdx] = numericVal;
    setValue("values", newValues);
  },
  [handleChange, getValues, setValue]
);

  const memoHandlePriceChange = useCallback(
    (rowIdx, e) => {
      handlePriceChange(rowIdx, e);
      const newPrices = [...getValues("prices")];
      newPrices[rowIdx] = e.target.value;
      setValue("prices", newPrices);
    },
    [handlePriceChange, getValues, setValue]
  );
  const memoHandleRetailChange = useCallback(
    (rowIdx, e) => {
      handleRetailChange(rowIdx, e);
      const newRetails = [...getValues("retails")];
      newRetails[rowIdx] = e.target.value;
      setValue("retails", newRetails);
    },
    [handleRetailChange, getValues, setValue]
  );
  const memoHandlePiecesChange = useCallback(
    (colIdx, e) => {
      handlePiecesChange(colIdx, e);
      const newPieces = [...getValues("pieces")];
      newPieces[colIdx] = e.target.value;
      setValue("pieces", newPieces);
    },
    [handlePiecesChange, getValues, setValue]
  );
  const memoHandlePriceKeyDown = useCallback(handlePriceKeyDown, [prices]);
  const memoHandleRetailKeyDown = useCallback(handleRetailKeyDown, [retails]);
  const memoToBangla = useCallback(toBangla, []);
  const memoRowSum = useCallback(rowSum, [values]);

  // Handlers for the visible (selected) columns only; they translate
  // back to the item's real column index before touching state.
  const visibleHandleChange = useCallback(
    (rowIdx, visibleColIdx, e) =>
      memoHandleChange(rowIdx, visibleIndexes[visibleColIdx], e),
    [memoHandleChange, visibleIndexes]
  );
  const focusVisibleCell = useCallback(
    (rowIdx, visibleColIdx) => {
      const colIdx = visibleIndexes[visibleColIdx];
      inputRefs.current[rowIdx]?.[colIdx]?.current?.focus();
    },
    [inputRefs, visibleIndexes]
  );
  const visibleHandleKeyDown = useCallback(
    (rowIdx, visibleColIdx, e) => {
      let nextRow = rowIdx;
      let nextCol = visibleColIdx;
      if (e.key === "Enter" || e.key === "ArrowDown") {
        nextRow = (rowIdx + 1) % ingredients.length;
      } else if (e.key === "ArrowUp") {
        if (rowIdx === 0) {
          const colIdx = visibleIndexes[visibleColIdx];
          if (piecesRefs.current[colIdx]?.current) {
            e.preventDefault();
            piecesRefs.current[colIdx].current.focus();
          }
          return;
        }
        nextRow = (rowIdx - 1 + ingredients.length) % ingredients.length;
      } else if (e.key === "ArrowRight") {
        nextCol = (visibleColIdx + 1) % visibleIndexes.length;
      } else if (e.key === "ArrowLeft") {
        nextCol =
          (visibleColIdx - 1 + visibleIndexes.length) % visibleIndexes.length;
      } else {
        return;
      }
      e.preventDefault();
      focusVisibleCell(nextRow, nextCol);
    },
    [ingredients.length, visibleIndexes, piecesRefs, focusVisibleCell]
  );
  const visiblePiecesKeyDown = useCallback(
    (visibleColIdx, e) => {
      if (e.key === "Enter" || e.key === "ArrowDown") {
        e.preventDefault();
        focusVisibleCell(0, visibleColIdx);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        const next = (visibleColIdx + 1) % visibleIndexes.length;
        piecesRefs.current[visibleIndexes[next]]?.current?.focus();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        const next =
          (visibleColIdx - 1 + visibleIndexes.length) % visibleIndexes.length;
        piecesRefs.current[visibleIndexes[next]]?.current?.focus();
      }
    },
    [focusVisibleCell, piecesRefs, visibleIndexes]
  );

  // Total over the visible columns only
  const visibleTotalAmount = useMemo(
    () =>
      ingredients.reduce((sum, _ingredient, rowIdx) => {
        if (!values[rowIdx]) return sum;
        const rowTotal = visibleIndexes.reduce(
          (rowSumAcc, colIdx) => rowSumAcc + (parseFloat(values[rowIdx][colIdx]) || 0),
          0
        );
        const price =
          parseFloat(
            String(getPrice(rowIdx)).replace(/[০-৯]/g, (d) =>
              "০১২৩৪৫৬৭৮৯".indexOf(d)
            )
          ) || 0;
        const retail =
          parseFloat(
            String(retails[rowIdx] ?? "").replace(/[০-৯]/g, (d) =>
              "০১২৩৪৫৬৭৮৯".indexOf(d)
            )
          ) || 0;
        return sum + rowTotal * price + retail;
      }, 0),
    [ingredients, values, visibleIndexes, getPrice, retails]
  );

  const onSave = async () => {
    // Other devices pick this up via auto-refresh polling.
    await handleSave(selectedItems);
  };

  // Memoize ingredient rows
  const ingredientRows = useMemo(
    () =>
      ingredients.map((ingredient, rowIdx) => (
        <MemoizedIngredientRow
          key={rowIdx}
          ingredient={ingredient}
          rowIdx={rowIdx}
          items={visibleItems}
          values={values.map((row) => visibleIndexes.map((colIdx) => row[colIdx]))}
          prices={prices}
          retails={retails}
          inputRefs={{
            current: inputRefs.current.map((row) =>
              visibleIndexes.map((colIdx) => row[colIdx])
            ),
          }}
          priceRefs={priceRefs}
          retailRefs={retailRefs}
          handleChange={visibleHandleChange}
          handleKeyDown={visibleHandleKeyDown}
          handlePriceChange={memoHandlePriceChange}
          handlePriceKeyDown={memoHandlePriceKeyDown}
          handleRetailChange={memoHandleRetailChange}
          handleRetailKeyDown={memoHandleRetailKeyDown}
          toBangla={memoToBangla}
          rowSum={memoRowSum}
          // Pass getPrice and defaultPrices
          getPrice={getPrice}
          defaultPrices={defaultPrices}
        />
      )),
    [
      ingredients,
      visibleItems,
      visibleIndexes,
      values,
      prices,
      retails,
      inputRefs,
      priceRefs,
      retailRefs,
      visibleHandleChange,
      visibleHandleKeyDown,
      memoHandlePriceChange,
      memoHandlePriceKeyDown,
      memoHandleRetailChange,
      memoHandleRetailKeyDown,
      memoToBangla,
      memoRowSum,
      // Add getPrice and defaultPrices to dependencies
      getPrice,
      defaultPrices,
    ]
  );

  if (loading) return <LoadingScreen />;
  if (!items.length || !ingredients.length) {
    return (
      <EmptyWorkspace
        title="Your workspace is empty"
        message="Add your items and ingredients first, then your daily calculation will appear here. You can write in English or Bangla."
      />
    );
  }
  if (
    values.length !== ingredients.length ||
    prices.length !== ingredients.length ||
    values.some((row) => row.length !== items.length)
  ) {
    return <LoadingScreen />;
  }

  return (
    <form
      onSubmit={handleSubmit(onSave)}
      className="p-2 pt-10 sm:p-4 overflow-auto min-h-screen"
      onKeyDown={(e) => {
        if (
          e.key === "Enter" &&
          e.target.tagName !== "TEXTAREA" &&
          e.target.type !== "submit" &&
          e.target.type !== "button"
        ) {
          e.preventDefault();
        }
      }}
    >
      <Toaster position="top-center" />
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-2">
        <h2 className="text-center text-sm md:text-xl font-bold text-secondary">
          {t("🧮 দৈনিক ইনগ্রেডিয়েন্ট ইউজ (কেজি)", "🧮 Daily Ingredient Use (kg)")}
        </h2>
        <div className="flex items-center justify-between">
          <DatePickerWithControls
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            displayDate={displayDate}
            isDatePickerOpen={isDatePickerOpen}
            setIsDatePickerOpen={setIsDatePickerOpen}
          />
          <SaveButton loading={loading} />
        </div>
      </div>
      <div className="w-full overflow-x-auto">
        <table className="min-w-[600px] sm:min-w-full table-auto border-collapse w-full text-[10px] xs:text-xs sm:text-sm text-secondary">
          <thead className="bg-primary/10 text-left">
            <tr>
              <th
                className="border-[3px] px-2 py-2 text-nowrap  left-0 text-secondary font-bold sticky top-0 z-30"
                style={{
                  background: "var(--color-primary, #f3c7a6)",
                  transition: "background 0.2s",
                }}
              >
                ইনগ্রেডিয়েন্ট
              </th>
              {visibleItems.map((item, i) => (
                <th
                  key={i}
                  className="border-[3px] px-2 py-2 text-nowrap text-secondary font-bold min-w-[120px] max-w-[120px] w-[120px] sticky top-0 z-30 text-center"
                  style={{
                    background: "var(--color-primary, #f3c7a6)",
                    transition: "background 0.2s",
                  }}
                >
                  {item}
                </th>
              ))}
              <th
                className="border-[3px] px-1 py-2 text-nowrap text-secondary font-bold min-w-[60px] w-[60px] sticky top-0 z-30"
                style={{
                  background: "var(--color-primary, #f3c7a6)",
                  transition: "background 0.2s",
                }}
              >
                {t("খুচরা (৳)", "Retail (৳)")}
              </th>
              <th className="border-[3px] px-2 py-2 text-nowrap text-secondary font-bold sticky top-0 z-30">
                {t("মোট (kg)", "Total (kg)")}
              </th>
              <th
                className="border-[3px] px-1 py-2 text-nowrap text-secondary font-bold min-w-[60px] w-[60px] sticky top-0 z-30"
                style={{
                  background: "var(--color-primary, #f3c7a6)",
                  transition: "background 0.2s",
                }}
              >
                {t("দর (৳)", "Rate (৳)")}
              </th>
              <th className="border-[3px] px-2 py-2 text-nowrap text-secondary font-bold sticky top-0 z-30">
                {t("মোট দাম (৳)", "Total price (৳)")}
              </th>
            </tr>
            {/* নতুন: পিস ইনপুটের জন্য একটি নতুন row */}
            <tr>
              <td
                className="border-[3px] px-2 py-2 font-bold text-nowrap sticky left-0 z-20 text-secondary"
                style={{
                  background: "var(--color-primary, #f3c7a6)",
                  transition: "background 0.2s",
                }}
              >
                <span>{t("পিস", "Pieces")}</span>
              </td>
              {visibleItems.map((item, visibleColIdx) => {
                const colIdx = visibleIndexes[visibleColIdx];
                return (
                <td key={colIdx} className="border-[3px] px-1 py-1 bg-primary/10">
                  <Controller
                    name={`pieces.${colIdx}`}
                    control={control}
                    render={({ field }) => (
                      <input
                        {...field}
                        type="text"
                        inputMode="numeric"
                        pattern="[০-৯]*"
                        min="0"
                        placeholder="পিস"
                        value={pieces[colIdx] ? toBangla(pieces[colIdx]) : ""}
                        onChange={(e) => {
                          field.onChange(e);
                          memoHandlePiecesChange(colIdx, e);
                        }}
                        onKeyDown={(e) => visiblePiecesKeyDown(visibleColIdx, e)}
                        ref={piecesRefs.current[colIdx]}
                        className="min-w-0 w-full p-1 rounded text-[10px] xs:text-xs sm:text-sm text-center font-bold focus:outline-none focus:ring-0 focus:border-transparent overflow-x-auto text-ellipsis"
                        style={{ direction: "ltr" }}
                      />
                    )}
                  />
                </td>
                );
              })}
              {/* খালি ঘরগুলো */}
              <td className="border-[3px] px-1 py-1 bg-primary/10"></td>
              <td className="border-[3px] px-2 py-1 bg-primary/10"></td>
              <td className="border-[3px] px-1 py-1 bg-primary/10"></td>
              <td className="border-[3px] px-2 py-1 bg-primary/10"></td>
            </tr>
          </thead>
          <tbody>
            {ingredientRows}
            {/* মোট হিসাবের row (দর পর্যন্ত) */}
            <tr className="bg-primary/20 font-bold">
              <td
                className="border-[3px] px-2 py-2 text-secondary text-right font-bold"
                colSpan={visibleItems.length + 4}
              >
                মোট
              </td>
              <td className="border-[3px] px-2 py-2 text-right font-bold">
                {toBangla(visibleTotalAmount.toFixed(2))}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-center flex-wrap gap-2 mt-4">
        <label className="text-accent font-semibold min-w-fit">{t("আইটেম:", "Item:")}</label>
        <div className="min-w-[300px]">
          <Select
            isMulti
            options={items.map((item) => ({ value: item, label: item }))}
            value={selectedItems.map((item) => ({ value: item, label: item }))}
            onChange={(options) =>
              setSelectedItems(options.map((option) => option.value))
            }
            placeholder={t("আইটেম সিলেক্ট করুন...", "Select items...")}
            className="text-sm z-20"
            menuPlacement="top"
            classNames={{
              control: ({ isFocused }) =>
                [
                  "bg-white border",
                  isFocused
                    ? "border-[#9c4f1f] ring-2 ring-[#f3c7a6] shadow-lg"
                    : "border-gray-300 shadow",
                  "rounded-xl px-2 py-1 min-h-[44px] text-gray-600 text-[0.95rem] transition-all",
                ].join(" "),
              option: ({ isSelected, isFocused }) =>
                [
                  isSelected
                    ? "bg-[#f3c7a6] text-[#9c4f1f] font-bold"
                    : isFocused
                      ? "bg-[#9c4f1f] text-white"
                      : "bg-white text-[#9c4f1f]",
                  "cursor-pointer rounded-lg mx-1 my-0.5 px-3 py-2 text-[0.95rem] transition-colors",
                ].join(" "),
              menuList: () => "text-[#9c4f1f]",
              placeholder: () =>
                "text-violet-400 text-[0.95rem] font-medium tracking-wide",
              multiValue: () =>
                "bg-[#f3c7a6] rounded-lg px-2 py-1 text-[0.85rem] mx-0.5 my-0.5",
            }}
          />
        </div>
      </div>
      {/* SaveButton is now inside the form, so it will submit the form */}
      {/* <SaveButton loading={loading} handleSave={handleSave} /> */}
    </form>
  );
};

export default React.memo(DailyCalculation);
