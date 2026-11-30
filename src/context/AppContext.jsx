import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "../auth/AuthContext";
import { supabase } from "../lib/supabase";
import { defaultCategories } from "../data/defaultCategories";
import { getExchangeRate } from "../utils/exchangeRates";

const AppContext = createContext(null);
const uid = () => crypto.randomUUID();
const tables = ["transactions", "categories", "budgets", "settings"];
const defaults = {
  id: "preferences",
  name: "",
  currency: "IDR",
  dateFormat: "dd MMM yyyy",
  theme: "system",
};

export function AppProvider({ children }) {
  const { user } = useAuth();
  const [data, setData] = useState({
    transactions: [],
    categories: [],
    budgets: [],
    settings: [],
  });
  const [ready, setReady] = useState(false);
  const [exchangeRates, setExchangeRates] = useState({});
  const [exchangeRateError, setExchangeRateError] = useState("");
  const targetCurrency =
    data.settings.find((x) => x.id === "preferences")?.currency || "IDR";
  const refresh = useCallback(async () => {
    if (!user) {
      setData({ transactions: [], categories: [], budgets: [], settings: [] });
      return;
    }
    const results = await Promise.all(
      tables.map((table) =>
        supabase
          .from(table)
          .select("*")
          .then(({ data, error }) => {
            if (error) throw error;
            return data || [];
          }),
      ),
    );
    let [transactions, categories, budgets, settings] = results;
    if (!categories.length) {
      const seed = defaultCategories.map((item) => ({
        ...item,
        user_id: user.id,
      }));
      const { data: inserted, error } = await supabase
        .from("categories")
        .insert(seed)
        .select();
      if (error) throw error;
      categories = inserted || [];
    }
    if (!settings.length) {
      const { data: inserted, error } = await supabase
        .from("settings")
        .insert({
          ...defaults,
          name: user.user_metadata?.full_name || "",
          user_id: user.id,
        })
        .select();
      if (error) throw error;
      settings = inserted || [];
    }
    setData({ transactions, categories, budgets, settings });
  }, [user?.id]);
  useEffect(() => {
    let active = true;
    setReady(false);
    refresh()
      .catch((error) => {
        console.error("BalanceKu data load failed:", error);
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, [refresh]);
  const insert = async (table, input) => {
    const { error } = await supabase
      .from(table)
      .insert({ ...input, user_id: user.id });
    if (error) throw error;
    await refresh();
  };
  const update = async (table, input) => {
    const { id, ...values } = input;
    const { error } = await supabase
      .from(table)
      .update(values)
      .eq("id", id)
      .eq("user_id", user.id);
    if (error) throw error;
    await refresh();
  };
  const remove = async (table, id) => {
    const { error } = await supabase
      .from(table)
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);
    if (error) throw error;
    await refresh();
  };
  const addTransaction = async (input) =>
    insert("transactions", {
      ...input,
      id: uid(),
      currency: input.currency || targetCurrency,
      amount: Number(input.amount),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  const updateTransaction = async (input) =>
    update("transactions", {
      ...input,
      currency: input.currency || targetCurrency,
      amount: Number(input.amount),
      updatedAt: new Date().toISOString(),
    });
  const deleteTransaction = (id) => remove("transactions", id);
  const saveCategory = async (input) =>
    input.id
      ? update("categories", input)
      : insert("categories", { ...input, id: uid(), isDefault: false });
  const deleteCategory = async (id, replacementId) => {
    const { data: linked, error } = await supabase
      .from("transactions")
      .select("id")
      .eq("categoryId", id)
      .eq("user_id", user.id);
    if (error) throw error;
    if (linked?.length && !replacementId)
      throw new Error(
        "This category is used by transactions. Choose a replacement category first.",
      );
    if (linked?.length) {
      const { error: updateError } = await supabase
        .from("transactions")
        .update({
          categoryId: replacementId,
          updatedAt: new Date().toISOString(),
        })
        .eq("categoryId", id)
        .eq("user_id", user.id);
      if (updateError) throw updateError;
    }
    await remove("categories", id);
  };
  const saveBudget = async (input) => {
    const monthYear = `${input.year}-${String(input.month).padStart(2, "0")}`;
    const values = {
      ...input,
      currency: input.currency || targetCurrency,
      amount: Number(input.amount),
      monthYear,
    };
    if (input.id) await update("budgets", values);
    else await insert("budgets", { ...values, id: uid() });
  };
  const deleteBudget = (id) => remove("budgets", id);
  const saveSettings = async (input) => {
    const current = data.settings.find((x) => x.id === "preferences");
    if (current)
      await update("settings", { ...current, ...input, id: "preferences" });
    else await insert("settings", { ...defaults, ...input, id: "preferences" });
  };
  const clearAllData = async () => {
    for (const table of ["transactions", "budgets"]) {
      const { error } = await supabase
        .from(table)
        .delete()
        .eq("user_id", user.id);
      if (error) throw error;
    }
    const { error: catError } = await supabase
      .from("categories")
      .delete()
      .eq("user_id", user.id);
    if (catError) throw catError;
    const { error: settingsError } = await supabase
      .from("settings")
      .delete()
      .eq("user_id", user.id);
    if (settingsError) throw settingsError;
    await refresh();
  };
  useEffect(() => {
    const sourceCurrencies = [
      ...new Set(
        data.transactions
          .map((t) => t.currency || targetCurrency)
          .concat(data.budgets.map((b) => b.currency || targetCurrency)),
      ),
    ].filter((code) => code !== targetCurrency);
    let active = true;
    setExchangeRates({});
    setExchangeRateError("");
    Promise.all(
      sourceCurrencies.map(async (from) => {
        try {
          const rate = await getExchangeRate(from, targetCurrency);
          return [from, rate];
        } catch (error) {
          setExchangeRateError(
            error.message || "Unable to load exchange rates.",
          );
          return [from, null];
        }
      }),
    ).then((entries) => {
      if (active) setExchangeRates(Object.fromEntries(entries));
    });
    if (!sourceCurrencies.length) setExchangeRates({});
    return () => {
      active = false;
    };
  }, [data.transactions, data.budgets, targetCurrency]);
  const convertAmount = (amount, fromCurrency = targetCurrency) => {
    const value = Number(amount) || 0;
    if (!fromCurrency || fromCurrency === targetCurrency) return value;
    const rate = exchangeRates[fromCurrency];
    return Number.isFinite(rate) ? value * rate : value;
  };
  useEffect(() => {
    const theme =
      data.settings.find((x) => x.id === "preferences")?.theme || "system";
    const resolved =
      theme === "system"
        ? window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light"
        : theme;
    document.documentElement.dataset.theme = resolved;
  }, [data.settings]);
  const value = useMemo(
    () => ({
      ...data,
      ready,
      refresh,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      saveCategory,
      deleteCategory,
      saveBudget,
      deleteBudget,
      saveSettings,
      clearAllData,
      convertAmount,
      exchangeRateError,
    }),
    [
      data,
      ready,
      refresh,
      user?.id,
      exchangeRates,
      exchangeRateError,
      targetCurrency,
    ],
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}
