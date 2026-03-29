import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as XLSX from 'xlsx';
import { CATEGORIES } from './constants';

export const exportDataToExcel = async (expenses, budgets, goals) => {
  try {
    // Preparar datos para Excel
    const formattedExpenses = expenses.map(e => {
        const cat = CATEGORIES.find(c => c.id === e.category);
        return {
            ID: e.id,
            Fecha: e.date,
            Categoría: cat ? cat.label : e.category,
            Monto: e.amount,
            Nota: e.note || ''
        };
    });

    const formattedBudgets = budgets.map(b => {
        const cat = CATEGORIES.find(c => c.id === b.category);
        return {
            Categoría: cat ? cat.label : b.category,
            Límite: b.limit_amount
        };
    });

    const formattedGoals = goals.map(g => ({
        Título: g.title,
        Objetivo: g.target_amount,
        Progreso: g.current_amount,
        'Fecha Límite': g.target_date
    }));

    // Crear Workbook
    const wb = XLSX.utils.book_new();

    // Crear Hojas
    const expensesSheet = XLSX.utils.json_to_sheet(formattedExpenses);
    const budgetsSheet = XLSX.utils.json_to_sheet(formattedBudgets);
    const goalsSheet = XLSX.utils.json_to_sheet(formattedGoals);

    XLSX.utils.book_append_sheet(wb, expensesSheet, "Gastos");
    XLSX.utils.book_append_sheet(wb, budgetsSheet, "Presupuestos");
    XLSX.utils.book_append_sheet(wb, goalsSheet, "Metas");

    // Escribir archivo Base64
    const base64 = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
    const fileName = `Exportacion_Gastos_${new Date().getTime()}.xlsx`;
    const filePath = `${FileSystem.documentDirectory}${fileName}`;

    // Guardar archivo
    await FileSystem.writeAsStringAsync(filePath, base64, {
      encoding: FileSystem.EncodingType.Base64
    });

    // Compartir
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(filePath, {
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        dialogTitle: 'Exportar datos',
        UTI: 'com.microsoft.excel.xls'
      });
      return true;
    } else {
      console.warn('El uso compartido no está disponible en este dispositivo');
      return false;
    }
  } catch (error) {
    console.error('Error al exportar a Excel:', error);
    return false;
  }
};
