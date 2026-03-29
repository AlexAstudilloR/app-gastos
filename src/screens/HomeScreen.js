import React, { useContext, useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Modal, TextInput, TouchableOpacity } from 'react-native';
import { ExpenseContext } from '../context/ExpenseContext';
import ExpenseCard from '../components/ExpenseCard';
import AddButton from '../components/AddButton';
import { COLORS } from '../utils/constants';
import { formatCurrency, getMonthName } from '../utils/formatters';

const HomeScreen = ({ navigation }) => {
  const { expenses, userName, updateUserName } = useContext(ExpenseContext);
  const [modalVisible, setModalVisible] = useState(false);
  const [tempName, setTempName] = useState('');

  // Mostrar modal si userName es null inicialmente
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

  const totalSpent = currentMonthExpenses.reduce((acc, curr) => acc + curr.amount, 0);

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
            />
            <TouchableOpacity style={styles.modalBtn} onPress={handleSaveName}>
              <Text style={styles.modalBtnText}>Comenzar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <View style={styles.header}>
        {userName && <Text style={styles.greeting}>Hola, {userName}</Text>}
        <Text style={styles.monthText}>{getMonthName()}</Text>
        <Text style={styles.totalText}>{formatCurrency(totalSpent)}</Text>
        <Text style={styles.subtitle}>Total Gastado</Text>
      </View>

      <View style={styles.listContainer}>
        <Text style={styles.listTitle}>Gastos Recientes</Text>
        {expenses.length === 0 ? (
          <View style={styles.emptyContainer}>
             <Text style={styles.emptyText}>No has registrado ningún gasto aún.</Text>
          </View>
        ) : (
          <FlatList
            data={expenses}
            keyExtractor={item => item.id.toString()}
            renderItem={({ item }) => <ExpenseCard expense={item} />}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 80 }}
          />
        )}
      </View>

      <AddButton onPress={() => navigation.navigate('AddExpense')} />
    </View>
  );
};

const styles = StyleSheet.create({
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
    marginBottom: 20,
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
    marginBottom: 10,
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
    marginTop: 5,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 10,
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
  // Modal Styles
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalContainer: {
    backgroundColor: '#FFF',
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
    fontSize: 16
  },
  modalBtn: { backgroundColor: COLORS.success, padding: 12, borderRadius: 8, width: '100%', alignItems: 'center' },
  modalBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 }
});

export default HomeScreen;

