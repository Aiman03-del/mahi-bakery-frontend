import { useCallback, useState } from "react";
import { toast } from "react-hot-toast";
import { apiFetch } from "../../../config/api";

export default function useSalesmen() {
  const [salesmen, setSalesmen] = useState([]);

  const fetchSalesmen = useCallback(async () => {
    try {
      const res = await apiFetch(`/api/salesmen`);
      const data = await res.json();
      setSalesmen(data || []);
    } catch {
      toast.error("Failed to fetch salesmen");
    }
  }, []);

  const handleSaveSalesman = async (id, name, phone) => {
    await apiFetch(`/api/salesmen/${id}`, {
      method: "PUT",
      body: JSON.stringify({ name, phone }),
    });
    fetchSalesmen();
  };

  const handleDeleteSalesman = async id => {
    if (!window.confirm("Are you sure to delete this salesman?")) return;
    await apiFetch(`/api/salesmen/${id}`, { method: "DELETE" });
    fetchSalesmen();
  };

  return {
    salesmen,
    fetchSalesmen,
    handleSaveSalesman,
    handleDeleteSalesman,
  };
}
