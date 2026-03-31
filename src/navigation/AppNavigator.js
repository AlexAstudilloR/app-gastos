import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { getColors } from '../utils/constants';
import { ExpenseContext } from '../context/ExpenseContext';

// Pantallas
import HomeScreen from '../screens/HomeScreen';
import AddExpenseScreen from '../screens/AddExpenseScreen';
import AddIncomeScreen from '../screens/AddIncomeScreen';
import BudgetsScreen from '../screens/BudgetsScreen';
import GoalsScreen from '../screens/GoalsScreen';
import StatsScreen from '../screens/StatsScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TabNavigator = () => {
  const { theme } = React.useContext(ExpenseContext);
  const colors = getColors(theme);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          switch (route.name) {
            case 'HomeTab':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'BudgetsTab':
              iconName = focused ? 'pie-chart' : 'pie-chart-outline';
              break;
            case 'GoalsTab':
              iconName = focused ? 'flag' : 'flag-outline';
              break;
            case 'StatsTab':
              iconName = focused ? 'bar-chart' : 'bar-chart-outline';
              break;
            case 'SettingsTab':
              iconName = focused ? 'settings' : 'settings-outline';
              break;
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.secondary,
        headerShown: true,
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: '#fff',
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.background, paddingBottom: 5, height: 60 }
      })}
    >
      <Tab.Screen 
        name="HomeTab" 
        component={HomeScreen} 
        options={{ title: 'Inicio' }} 
      />
      <Tab.Screen 
        name="BudgetsTab" 
        component={BudgetsScreen} 
        options={{ title: 'Presupuestos' }} 
      />
      <Tab.Screen 
        name="GoalsTab" 
        component={GoalsScreen} 
        options={{ title: 'Metas' }} 
      />
      <Tab.Screen 
        name="StatsTab" 
        component={StatsScreen} 
        options={{ title: 'Estadísticas' }} 
      />
      <Tab.Screen 
        name="SettingsTab" 
        component={SettingsScreen} 
        options={{ title: 'Ajustes' }} 
      />
    </Tab.Navigator>
  );
};

const AppNavigator = () => {
  const { theme } = React.useContext(ExpenseContext);
  const colors = getColors(theme);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen 
        name="AddExpense" 
        component={AddExpenseScreen} 
        options={{ 
          headerShown: true, 
          title: 'Añadir Gasto',
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: '#fff',
          presentation: 'modal' // Se abre como un modal por encima
        }} 
      />
      <Stack.Screen 
        name="AddIncome" 
        component={AddIncomeScreen} 
        options={{ 
          headerShown: true, 
          title: 'Añadir Ingreso',
          headerStyle: { backgroundColor: colors.success }, // success color to differentiate
          headerTintColor: '#fff',
          presentation: 'modal'
        }} 
      />
    </Stack.Navigator>
  );
};

export default AppNavigator;
