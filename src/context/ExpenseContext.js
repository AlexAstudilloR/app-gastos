import React, { createContext, useState, useEffect, useCallback } from 'react';
import * as Notifications from 'expo-notifications';
import { 
  initDB, 
  getExpenses, 
  addExpense, 
  deleteExpense, 
  getIncomes,
  addIncome,
  deleteIncome,
  updateExpense,
  updateIncome,
  getBudgets, 
  saveBudget, 
  deleteBudget,
  getGoals,
  addGoal,
  updateGoalProgress,
  deleteGoal,
  clearAllData,
  getUserName,
  setUserName,
  getThemeSetting,
  setThemeSetting
} from '../database/database';
import { CATEGORIES } from '../utils/constants';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const ExpenseContext = createContext();

export const ExpenseProvider = ({ children }) => {
  const [expenses, setExpenses] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [goals, setGoals] = useState([]);
  const [userName, setUserNameState] = useState(null);
  const [theme, setThemeState] = useState('light');
  const [isDBReady, setIsDBReady] = useState(false);

  useEffect(() => {
    const setupDB = async () => {
      try {
        await initDB();
        setIsDBReady(true);
      } catch (error) {
        console.error('Error configurando DB:', error);
      }

      try {
        await Notifications.requestPermissionsAsync();
      } catch (e) {
        console.log('El entorno actual no soporta pedir permisos de notificaciones remotos.');
      }
    };
    setupDB();
  }, []);

  const refreshData = useCallback(async () => {
    if (!isDBReady) return;
    try {
      const name = await getUserName();
      setUserNameState(name);

      const dbTheme = await getThemeSetting();
      setThemeState(dbTheme);

      const expensesData = await getExpenses();
      setExpenses(expensesData);

      const incomesData = await getIncomes();
      setIncomes(incomesData);

      const budgetsData = await getBudgets();
      setBudgets(budgetsData);

      const goalsData = await getGoals();
      setGoals(goalsData);
    } catch (error) {
      console.error('Error refrescando datos:', error);
    }
  }, [isDBReady]);

  useEffect(() => {
    if (isDBReady) {
      refreshData();
    }
  }, [isDBReady, refreshData]);

  const checkBudgetLimits = async (newAmount, category) => {
    const currentBudget = budgets.find(b => b.category === category);
    if (!currentBudget) return;

    const currentMonthExpenses = expenses.filter(e => {
        if (!e.date) return false;
        const [year, month] = e.date.split('-');
        const now = new Date();
        return Number(year) === now.getFullYear() && (Number(month) - 1) === now.getMonth() && e.category === category;
    });

    const totalSpentBefore = currentMonthExpenses.reduce((sum, curr) => sum + curr.amount, 0);
    const totalSpentAfter = totalSpentBefore + newAmount;
    
    const limit = currentBudget.limit_amount;
    const catLabel = CATEGORIES.find(c => c.id === category)?.label || category;

    if (totalSpentBefore < limit && totalSpentAfter >= limit) {
      try {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `¡Presupuesto superado! 🚨`,
            body: `Has superado tu límite de $${limit} para ${catLabel}.`,
          },
          trigger: null,
        });
      } catch (error) { console.log('No se pudo programar la notificación'); }
    } else if (totalSpentBefore < limit * 0.8 && totalSpentAfter >= limit * 0.8) {
      try {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `Cuidado con tus gastos ⚠️`,
            body: `Has alcanzado el 80% de tu presupuesto en ${catLabel}.`,
          },
          trigger: null,
        });
      } catch (error) { console.log('No se pudo programar la notificación'); }
    }
  };

  const handleAddExpense = async (amount, category, date, note) => {
    try {
      await checkBudgetLimits(amount, category);
      await addExpense(amount, category, date, note);
      await refreshData();
      return true;
    } catch (error) {
      console.error(error);
      return false;
    }
  };

  const handleDeleteExpense = async (id) => {
    try {
      await deleteExpense(id);
      await refreshData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddIncome = async (amount, category, date, note) => {
    try {
      await addIncome(amount, category, date, note);
      await refreshData();
      return true;
    } catch (error) {
      console.error(error);
      return false;
    }
  };

  const handleDeleteIncome = async (id) => {
    try {
      await deleteIncome(id);
      await refreshData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleUpdateExpense = async (id, amount, category, date, note) => {
    try {
      await updateExpense(id, amount, category, date, note);
      await refreshData();
      return true;
    } catch (error) {
      console.error(error);
      return false;
    }
  };

  const handleUpdateIncome = async (id, amount, category, date, note) => {
    try {
      await updateIncome(id, amount, category, date, note);
      await refreshData();
      return true;
    } catch (error) {
      console.error(error);
      return false;
    }
  };

  const handleSaveBudget = async (category, limit_amount) => {
    try {
      await saveBudget(category, limit_amount);
      await refreshData();
      return true;
    } catch (error) {
      console.error(error);
      return false;
    }
  };

  const handleDeleteBudget = async (category) => {
    try {
      await deleteBudget(category);
      await refreshData();
    } catch (error) {
      console.error(error);
    }
  };

  const updateUserName = async (name) => {
    try {
      await setUserName(name);
      await refreshData();
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const updateTheme = async (newTheme) => {
    try {
      await setThemeSetting(newTheme);
      await refreshData();
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const handleAddGoal = async (title, target_amount, target_date) => {
    try {
      await addGoal(title, target_amount, target_date);
      await refreshData();
      return true;
    } catch (error) {
      console.error(error);
      return false;
    }
  };

  const handleUpdateGoalProgress = async (id, current_amount) => {
    try {
      await updateGoalProgress(id, current_amount);
      await refreshData();
      return true;
    } catch (error) {
      console.error(error);
      return false;
    }
  };

  const handleDeleteGoal = async (id) => {
    try {
      await deleteGoal(id);
      await refreshData();
      return true;
    } catch (error) {
      console.error(error);
      return false;
    }
  };

  const handleClearAll = async () => {
    try {
      await clearAllData();
      await refreshData();
      return true;
    } catch (error) {
      console.error(error);
      return false;
    }
  };

  return (
    <ExpenseContext.Provider
      value={{
        isDBReady,
        expenses,
        incomes,
        budgets,
        goals,
        addExpense: handleAddExpense,
        deleteExpense: handleDeleteExpense,
        updateExpense: handleUpdateExpense,
        addIncome: handleAddIncome,
        deleteIncome: handleDeleteIncome,
        updateIncome: handleUpdateIncome,
        saveBudget: handleSaveBudget,
        deleteBudget: handleDeleteBudget,
        addGoal: handleAddGoal,
        updateGoalProgress: handleUpdateGoalProgress,
        deleteGoal: handleDeleteGoal,
        clearAll: handleClearAll,
        userName,
        updateUserName,
        theme,
        updateTheme,
        refreshData
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
};
