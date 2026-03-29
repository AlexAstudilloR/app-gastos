import React, { useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { ExpenseContext } from '../context/ExpenseContext';
import { PieChart, BarChart } from 'react-native-chart-kit';
import { CATEGORIES, CATEGORY_COLORS, COLORS } from '../utils/constants';

const screenWidth = Dimensions.get('window').width;

const StatsScreen = () => {
  const { expenses } = useContext(ExpenseContext);

  // Filtramos los de los últimos 30 días o los del mes actual
  const currentMonthExpenses = expenses.filter(e => {
    if (!e.date) return false;
    const [year, month] = e.date.split('-');
    const now = new Date();
    return Number(year) === now.getFullYear() && (Number(month) - 1) === now.getMonth();
  });

  // Preparar datos para el Pie Chart
  const categoryTotals = currentMonthExpenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {});

  const pieData = Object.keys(categoryTotals).map((key) => {
    const categoryInfo = CATEGORIES.find(c => c.id === key);
    return {
      name: categoryInfo ? categoryInfo.label : key,
      population: categoryTotals[key],
      color: CATEGORY_COLORS[key] || COLORS.primary,
      legendFontColor: COLORS.text,
      legendFontSize: 13,
    };
  }).filter(item => item.population > 0);

  // Preparar datos para el Bar Chart (gastos por día en los últimos 7 días con gastos)
  // Simplificado para la demostración
  const dates = {};
  currentMonthExpenses.forEach(e => {
    const d = e.date.substring(5, 10); // MM-DD
    dates[d] = (dates[d] || 0) + e.amount;
  });

  const sortedDates = Object.keys(dates).sort().slice(-7); // Últimos 7 días con gastos
  
  const barData = {
    labels: sortedDates.length > 0 ? sortedDates : ['Sin Datos'],
    datasets: [
      {
        data: sortedDates.length > 0 ? sortedDates.map(d => dates[d]) : [0]
      }
    ]
  };

  const chartConfig = {
    backgroundGradientFrom: '#FFFFFF',
    backgroundGradientTo: '#FFFFFF',
    color: (opacity = 1) => `rgba(43, 45, 66, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.5,
    useShadowColorFromDataset: false,
    decimalPlaces: 0,
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Gastos por Categoría (Mes actual)</Text>
      
      {pieData.length > 0 ? (
        <View style={styles.chartContainer}>
          <PieChart
            data={pieData}
            width={screenWidth - 40}
            height={220}
            chartConfig={chartConfig}
            accessor={"population"}
            backgroundColor={"transparent"}
            paddingLeft={"15"}
            center={[10, 0]}
            absolute
          />
        </View>
      ) : (
        <Text style={styles.emptyText}>No hay gastos registrados este mes.</Text>
      )}

      <Text style={styles.title}>Tendencia Gasto Diario</Text>
      <View style={styles.chartContainer}>
        <BarChart
          data={barData}
          width={screenWidth - 40}
          height={220}
          yAxisLabel="$"
          chartConfig={chartConfig}
          verticalLabelRotation={30}
          fromZero
          showValuesOnTopOfBars
        />
      </View>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 15,
    marginTop: 10,
  },
  chartContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 15,
    padding: 10,
    marginBottom: 20,
    elevation: 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.textLight,
    marginBottom: 30,
    fontStyle: 'italic'
  }
});

export default StatsScreen;
