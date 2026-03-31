import React, { useContext, useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Modal, TextInput, TouchableOpacity } from 'react-native';
import { ExpenseContext } from '../context/ExpenseContext';
import ExpenseCard from '../components/ExpenseCard';
import AddButton from '../components/AddButton';
import { COLORS, getColors } from '../utils/constants';
import { formatCurrency, getMonthName } from '../utils/formatters';

const HomeScreen = ({ navigation }) => {
  const { expenses, incomes, userName, updateUserName, deleteExpense, deleteIncome, theme } = useContext(ExpenseContext);
  const colors = getColors(theme);
  const styles = getStyles(colors);

  const [modalVisible, setModalVisible] = useState(false);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [tempName, setTempName] = useState('');
  const [activeTab, setActiveTab] = useState('gastos'); // 'gastos' or 'ingresos'

  useEffect(() => {
    if (userName === null) {
      setModalVisible(true);
    }
  }, [userName]);

  const handleSaveName = async () => {
    if (tempName.trim() !== '') {
      await updateUserName(tempName.trim());
      setModalVisible(false);
    }
  };

  const currentMonthExpenses = expenses.filter(e => {
    if (!e.date) return false;
    const [year, month] = e.date.split('-');
    const now = new Date();
    return Number(year) === now.getFullYear() && (Number(month) - 1) === now.getMonth();
  });

  const currentMonthIncomes = incomes.filter(i => {
    if (!i.date) return false;
    const [year, month] = i.date.split('-');
    const now = new Date();
    return Number(year) === now.getFullYear() && (Number(month) - 1) === now.getMonth();
  });

  const totalSpent = currentMonthExpenses.reduce((acc, curr) => acc + curr.amount, 0);
  const totalIncome = currentMonthIncomes.reduce((acc, curr) => acc + curr.amount, 0);
  const balance = totalIncome - totalSpent;

  return (
    <View style={styles.container}>
      {/* Modal para Nombre */}
      <Modal visible={modalVisible} transparent={true} animationType="fade">
        <View style={styles.modalBg}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>¡Bienvenido!</Text>
            <Text style={styles.modalText}>¿Cómo te llamas?</Text>
            <TextInput
              style={styles.modalInput}
              value={tempName}
              onChangeText={setTempName}
              placeholder="Ej. Alex"
              autoFocus={true}
              placeholderTextColor={COLORS.textLight}
            />
            <TouchableOpacity style={styles.modalBtn} onPress={handleSaveName}>
              <Text style={styles.modalBtnText}>Comenzar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal para Opciones de Agregar */}
      <Modal visible={addModalVisible} transparent={true} animationType="fade">
        <TouchableOpacity style={styles.modalBg} activeOpacity={1} onPress={() => setAddModalVisible(false)}>
          <View style={styles.addMenuContainer}>
            <TouchableOpacity 
              style={[styles.addMenuItem, { borderBottomWidth: 1, borderBottomColor: '#f0f0f0' }]} 
              onPress={() => {
                setAddModalVisible(false);
                navigation.navigate('AddIncome');
              }}
            >
              <Text style={[styles.addMenuText, { color: colors.success }]}>+ Añadir Ingreso</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.addMenuItem} 
              onPress={() => {
                setAddModalVisible(false);
                navigation.navigate('AddExpense');
              }}
            >
              <Text style={[styles.addMenuText, { color: colors.danger }]}>- Añadir Gasto</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      <View style={styles.header}>
        {userName && <Text style={styles.greeting}>Hola, {userName}</Text>}
        <Text style={styles.monthText}>{getMonthName()}</Text>
        <Text style={styles.totalText}>{formatCurrency(balance)}</Text>
        <Text style={styles.subtitle}>Balance Total</Text>

        <View style={styles.summaryContainer}>
          <View style={styles.summaryBox}>
            <Text style={styles.summaryLabel}>Ingresos</Text>
            <Text style={styles.incomeText}>{formatCurrency(totalIncome)}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryBox}>
            <Text style={styles.summaryLabel}>Gastos</Text>
            <Text style={styles.expenseText}>{formatCurrency(totalSpent)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.tabsContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'ingresos' && styles.activeTab]} 
          onPress={() => setActiveTab('ingresos')}
        >
          <Text style={[styles.tabText, activeTab === 'ingresos' && styles.activeTabText]}>Ingresos</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'gastos' && styles.activeTab]} 
          onPress={() => setActiveTab('gastos')}
        >
          <Text style={[styles.tabText, activeTab === 'gastos' && styles.activeTabText]}>Gastos</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.listContainer}>
        {activeTab === 'gastos' && (
          expenses.length === 0 ? (
            <View style={styles.emptyContainer}>
               <Text style={styles.emptyText}>No has registrado ningún gasto aún.</Text>
            </View>
          ) : (
            <FlatList
              data={expenses}
              keyExtractor={item => item.id.toString()}
              renderItem={({ item }) => (
                <ExpenseCard 
                  expense={item} 
                  isIncome={false}
                  onEdit={(expense) => navigation.navigate('AddExpense', { editItem: expense })}
                  onDelete={deleteExpense}
                />
              )}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 80 }}
            />
          )
        )}
        {activeTab === 'ingresos' && (
          incomes.length === 0 ? (
            <View style={styles.emptyContainer}>
               <Text style={styles.emptyText}>No has registrado ningún ingreso aún.</Text>
            </View>
          ) : (
            <FlatList
              data={incomes}
              keyExtractor={item => item.id.toString()}
              renderItem={({ item }) => (
                <ExpenseCard 
                  expense={item} 
                  isIncome={true}
                  onEdit={(income) => navigation.navigate('AddIncome', { editItem: income })}
                  onDelete={deleteIncome}
                />
              )}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 80 }}
            />
          )
        )}
      </View>

      <AddButton onPress={() => setAddModalVisible(true)} />
    </View>
  );
};

const getStyles = (COLORS) => StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: COLORS.background 
  },
  header: {
    backgroundColor: COLORS.primary,
    padding: 30,
    paddingTop: 45,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    alignItems: 'center',
    marginBottom: 10,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
  },
  greeting: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 5,
    alignSelf: 'flex-start',
  },
  monthText: {
    color: COLORS.secondary,
    fontSize: 16,
    textTransform: 'capitalize',
    marginBottom: 5,
  },
  totalText: {
    color: '#FFF',
    fontSize: 36,
    fontWeight: 'bold',
  },
  subtitle: {
    color: COLORS.secondary,
    fontSize: 14,
    marginTop: 0,
    marginBottom: 20,
  },
  summaryContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 15,
    padding: 15,
    width: '100%',
    justifyContent: 'space-between',
  },
  summaryBox: {
    flex: 1,
    alignItems: 'center',
  },
  summaryDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    height: '100%',
  },
  summaryLabel: {
    color: COLORS.secondary,
    fontSize: 12,
    marginBottom: 5,
  },
  incomeText: {
    color: COLORS.success,
    fontSize: 18,
    fontWeight: 'bold',
  },
  expenseText: {
    color: COLORS.accent,
    fontSize: 18,
    fontWeight: 'bold',
  },
  tabsContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 10,
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    padding: 3,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: COLORS.background,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
  },
  tabText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.textLight,
  },
  activeTabText: {
    color: COLORS.text,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.textLight,
    fontSize: 16,
  },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalContainer: {
    backgroundColor: COLORS.surface,
    padding: 25,
    borderRadius: 15,
    width: '80%',
    alignItems: 'center',
    elevation: 5
  },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: COLORS.primary, marginBottom: 10 },
  modalText: { fontSize: 16, color: COLORS.text, marginBottom: 15 },
  modalInput: {
    width: '100%',
    backgroundColor: COLORS.background,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 20,
    fontSize: 16,
    color: COLORS.text
  },
  modalBtn: { backgroundColor: COLORS.success, padding: 12, borderRadius: 8, width: '100%', alignItems: 'center' },
  modalBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  addMenuContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 15,
    width: '70%',
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 10,
    overflow: 'hidden'
  },
  addMenuItem: {
    width: '100%',
    padding: 20,
    alignItems: 'center',
  },
  addMenuText: {
    fontSize: 18,
    fontWeight: 'bold',
  }
});

export default HomeScreen;

