import * as SQLite from 'expo-sqlite';

// Conexión a la base de datos
let db;

export const getDB = async () => {
  if (!db) {
    db = await SQLite.openDatabaseAsync('expenses.db');
  }
  return db;
};

// Inicialización de las tablas
export const initDB = async () => {
  try {
    const database = await getDB();
    
    // Tabla de Gastos
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        amount REAL NOT NULL,
        category TEXT NOT NULL,
        date TEXT NOT NULL,
        note TEXT
      );
    `);

    // Tabla de Ingresos
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS incomes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        amount REAL NOT NULL,
        category TEXT NOT NULL,
        date TEXT NOT NULL,
        note TEXT
      );
    `);

    // Tabla de Presupuestos
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS budgets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category TEXT NOT NULL UNIQUE,
        limit_amount REAL NOT NULL
      );
    `);

    // Tabla de Metas
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS goals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        target_amount REAL NOT NULL,
        current_amount REAL NOT NULL DEFAULT 0,
        target_date TEXT NOT NULL
      );
    `);

    // Tabla de Ajustes de Usuario
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS user_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);


    console.log('Base de datos inicializada correctamente');
  } catch (error) {
    console.error('Error al inicializar la base de datos:', error);
    throw error;
  }
};

// Funciones para Gastos
export const addExpense = async (amount, category, date, note) => {
  const database = await getDB();
  const statement = await database.prepareAsync(
    'INSERT INTO expenses (amount, category, date, note) VALUES ($amount, $category, $date, $note)'
  );
  try {
    const result = await statement.executeAsync({
      $amount: amount,
      $category: category,
      $date: date,
      $note: note
    });
    return result.lastInsertRowId;
  } finally {
    await statement.finalizeAsync();
  }
};

export const getExpenses = async () => {
  const database = await getDB();
  const allRows = await database.getAllAsync('SELECT * FROM expenses ORDER BY date DESC');
  return allRows;
};

export const deleteExpense = async (id) => {
  const database = await getDB();
  const statement = await database.prepareAsync('DELETE FROM expenses WHERE id = $id');
  try {
    await statement.executeAsync({ $id: id });
  } finally {
    await statement.finalizeAsync();
  }
};

export const updateExpense = async (id, amount, category, date, note) => {
  const database = await getDB();
  const statement = await database.prepareAsync(
    'UPDATE expenses SET amount = $amount, category = $category, date = $date, note = $note WHERE id = $id'
  );
  try {
    await statement.executeAsync({ $amount: amount, $category: category, $date: date, $note: note, $id: id });
  } finally {
    await statement.finalizeAsync();
  }
};

// Funciones para Ingresos
export const addIncome = async (amount, category, date, note) => {
  const database = await getDB();
  const statement = await database.prepareAsync(
    'INSERT INTO incomes (amount, category, date, note) VALUES ($amount, $category, $date, $note)'
  );
  try {
    const result = await statement.executeAsync({
      $amount: amount,
      $category: category,
      $date: date,
      $note: note
    });
    return result.lastInsertRowId;
  } finally {
    await statement.finalizeAsync();
  }
};

export const getIncomes = async () => {
  const database = await getDB();
  const allRows = await database.getAllAsync('SELECT * FROM incomes ORDER BY date DESC');
  return allRows;
};

export const deleteIncome = async (id) => {
  const database = await getDB();
  const statement = await database.prepareAsync('DELETE FROM incomes WHERE id = $id');
  try {
    await statement.executeAsync({ $id: id });
  } finally {
    await statement.finalizeAsync();
  }
};

export const updateIncome = async (id, amount, category, date, note) => {
  const database = await getDB();
  const statement = await database.prepareAsync(
    'UPDATE incomes SET amount = $amount, category = $category, date = $date, note = $note WHERE id = $id'
  );
  try {
    await statement.executeAsync({ $amount: amount, $category: category, $date: date, $note: note, $id: id });
  } finally {
    await statement.finalizeAsync();
  }
};

// Funciones para Presupuestos
export const saveBudget = async (category, limit_amount) => {
  const database = await getDB();
  // Usamos REPLACE para actualizar si ya existe o insertar si es nuevo
  const statement = await database.prepareAsync(
    'REPLACE INTO budgets (category, limit_amount) VALUES ($category, $limit_amount)'
  );
  try {
    const result = await statement.executeAsync({
      $category: category,
      $limit_amount: limit_amount
    });
    return result.lastInsertRowId;
  } finally {
    await statement.finalizeAsync();
  }
};

export const getBudgets = async () => {
  const database = await getDB();
  return await database.getAllAsync('SELECT * FROM budgets');
};

export const deleteBudget = async (category) => {
  const database = await getDB();
  const statement = await database.prepareAsync('DELETE FROM budgets WHERE category = $category');
  try {
    await statement.executeAsync({ $category: category });
  } finally {
    await statement.finalizeAsync();
  }
};

// Funciones para Metas
export const addGoal = async (title, target_amount, target_date) => {
  const database = await getDB();
  const statement = await database.prepareAsync(
    'INSERT INTO goals (title, target_amount, target_date) VALUES ($title, $target_amount, $target_date)'
  );
  try {
    const result = await statement.executeAsync({
      $title: title,
      $target_amount: target_amount,
      $target_date: target_date
    });
    return result.lastInsertRowId;
  } finally {
    await statement.finalizeAsync();
  }
};

export const updateGoalProgress = async (id, current_amount) => {
  const database = await getDB();
  const statement = await database.prepareAsync(
    'UPDATE goals SET current_amount = $current_amount WHERE id = $id'
  );
  try {
    await statement.executeAsync({
      $current_amount: current_amount,
      $id: id
    });
  } finally {
    await statement.finalizeAsync();
  }
};

export const getGoals = async () => {
  const database = await getDB();
  return await database.getAllAsync('SELECT * FROM goals ORDER BY target_date ASC');
};

export const deleteGoal = async (id) => {
  const database = await getDB();
  const statement = await database.prepareAsync('DELETE FROM goals WHERE id = $id');
  try {
    await statement.executeAsync({ $id: id });
  } finally {
    await statement.finalizeAsync();
  }
};

// Funciones para User Settings
export const getUserName = async () => {
  const database = await getDB();
  const result = await database.getFirstAsync('SELECT value FROM user_settings WHERE key = "name"');
  return result ? result.value : null;
};

export const setUserName = async (name) => {
  const database = await getDB();
  const statement = await database.prepareAsync(
    'REPLACE INTO user_settings (key, value) VALUES ("name", $name)'
  );
  try {
    await statement.executeAsync({ $name: name });
  } finally {
    await statement.finalizeAsync();
  }
};

export const getThemeSetting = async () => {
  const database = await getDB();
  const result = await database.getFirstAsync('SELECT value FROM user_settings WHERE key = "theme"');
  return result ? result.value : 'light';
};

export const setThemeSetting = async (theme) => {
  const database = await getDB();
  const statement = await database.prepareAsync(
    'REPLACE INTO user_settings (key, value) VALUES ("theme", $theme)'
  );
  try {
    await statement.executeAsync({ $theme: theme });
  } finally {
    await statement.finalizeAsync();
  }
};

// Función para reiniciar/borrar todos los datos (útil para settings)
export const clearAllData = async () => {
  const database = await getDB();
  await database.execAsync('DELETE FROM expenses; DELETE FROM incomes; DELETE FROM budgets; DELETE FROM goals; DELETE FROM user_settings;');
};
