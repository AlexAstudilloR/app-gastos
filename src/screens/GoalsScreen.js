import React, { useContext, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, Alert, Modal, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { ExpenseContext } from '../context/ExpenseContext';
import { COLORS } from '../utils/constants';
import { formatCurrency, formatDate } from '../utils/formatters';
import { Ionicons } from '@expo/vector-icons';

const GoalCard = ({ goal, onAddFunds, onEdit, onDelete }) => {
  const percentage = Math.min((goal.current_amount / goal.target_amount) * 100, 100);
  const isCompleted = goal.current_amount >= goal.target_amount;

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.goalTitle}>{goal.title}</Text>
        <View style={{ flexDirection: 'row' }}>
           <TouchableOpacity onPress={() => onEdit(goal)} style={{marginLeft: 10}}>
              <Ionicons name="pencil" size={18} color={COLORS.secondary} />
           </TouchableOpacity>
           <TouchableOpacity onPress={() => onDelete(goal.id)} style={{marginLeft: 10}}>
              <Ionicons name="trash" size={18} color={COLORS.danger} />
           </TouchableOpacity>
        </View>
      </View>
      
      <Text style={styles.targetDateText}>Objetivo: {formatDate(goal.target_date)}</Text>
      
      <View style={styles.progressSection}>
        <View style={styles.progressContainer}>
          <View style={[styles.progressBar, { width: `${percentage}%`, backgroundColor: isCompleted ? COLORS.success : COLORS.primary }]} />
        </View>
        <Text style={styles.percentageText}>{percentage.toFixed(0)}%</Text>
      </View>
      
      <View style={styles.cardFooter}>
        <Text style={styles.amountsText}>
          {formatCurrency(goal.current_amount)} / {formatCurrency(goal.target_amount)}
        </Text>
        {!isCompleted && (
          <TouchableOpacity style={styles.addFundsBtn} onPress={() => onAddFunds(goal)}>
            <Ionicons name="add" size={16} color="#FFF" />
            <Text style={styles.addFundsText}>Fondos</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const GoalsScreen = () => {
  const { goals, addGoal, updateGoalProgress, deleteGoal } = useContext(ExpenseContext);
  
  // State for Add Goal Form
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  
  // State for Date Picker
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Sorting
  const [sortBy, setSortBy] = useState('date'); // 'date' or 'progress'
  
  // Modal for add funds / edit
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState('addFunds'); // 'addFunds' or 'edit'
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [modalAmount, setModalAmount] = useState('');

  const handleSaveGoal = async () => {
    if (!title || !targetAmount || isNaN(targetAmount) || Number(targetAmount) <= 0) {
      Alert.alert('Error', 'Comprueba los campos (Título y Monto válido).');
      return;
    }
    
    const isoDateString = date.toISOString().split('T')[0];
    await addGoal(title, Number(targetAmount), isoDateString);
    
    setTitle('');
    setTargetAmount('');
    setDate(new Date());
  };

  const openFundsModal = (goal) => {
    setSelectedGoal(goal);
    setModalMode('addFunds');
    setModalAmount('');
    setModalVisible(true);
  };

  const openEditModal = (goal) => {
    setSelectedGoal(goal);
    setModalMode('editProgress');
    setModalAmount(goal.current_amount.toString());
    setModalVisible(true);
  };

  const handleModalSave = async () => {
    if (!selectedGoal || isNaN(modalAmount) || modalAmount === '') return;
    const amountNum = Number(modalAmount);

    if (modalMode === 'addFunds') {
      const newAmount = selectedGoal.current_amount + amountNum;
      await updateGoalProgress(selectedGoal.id, newAmount);
    } else if (modalMode === 'editProgress') {
      await updateGoalProgress(selectedGoal.id, amountNum);
    }
    setModalVisible(false);
  };

  const handleDeleteGoal = (id) => {
    Alert.alert(
      'Eliminar Meta',
      '¿Estás seguro?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => deleteGoal(id) }
      ]
    );
  };

  const onChangeDate = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) setDate(selectedDate);
  };

  const sortedGoals = [...goals].sort((a, b) => {
    if (sortBy === 'progress') {
      const pA = a.current_amount / a.target_amount;
      const pB = b.current_amount / b.target_amount;
      return pB - pA;
    }
    const dateA = new Date(a.target_date);
    const dateB = new Date(b.target_date);
    return (isNaN(dateA) ? 0 : dateA.getTime()) - (isNaN(dateB) ? 0 : dateB.getTime());
  });

  return (
    <View style={styles.container}>
      <Modal visible={modalVisible} transparent={true} animationType="fade">
        <View style={styles.modalBg}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              {modalMode === 'addFunds' ? 'Añadir Fondos' : 'Editar Progreso Act.'}
            </Text>
            <TextInput
              style={styles.modalInput}
              keyboardType="numeric"
              placeholder="Ej. 100"
              value={modalAmount}
              onChangeText={setModalAmount}
              autoFocus
            />
            <View style={{flexDirection: 'row', justifyContent: 'space-between', width: '100%'}}>
              <TouchableOpacity style={[styles.modalBtn, {backgroundColor: COLORS.secondary, flex:1, marginRight: 5}]} onPress={() => setModalVisible(false)}>
                <Text style={styles.modalBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, {flex: 1, marginLeft: 5}]} onPress={handleModalSave}>
                <Text style={styles.modalBtnText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <View style={styles.addSection}>
        <Text style={styles.sectionTitle}>Nueva Meta de Ahorro</Text>
        
        <TextInput
          style={styles.input}
          placeholder="Título (ej. Viaje Japón)"
          value={title}
          onChangeText={setTitle}
        />
        
        <View style={styles.row}>
          <TextInput
            style={[styles.input, { flex: 1, marginRight: 10 }]}
            keyboardType="numeric"
            placeholder="Monto Obj."
            value={targetAmount}
            onChangeText={setTargetAmount}
          />
          <TouchableOpacity style={styles.dateSelector} onPress={() => setShowDatePicker(true)}>
             <Ionicons name="calendar-outline" size={18} color={COLORS.primary} style={{ marginRight: 5 }} />
             <Text style={styles.dateSelectorText}>{formatDate(date)}</Text>
          </TouchableOpacity>
        </View>

        {showDatePicker && (
          <DateTimePicker value={date} mode="date" display="default" onChange={onChangeDate} minimumDate={new Date()} />
        )}

        <TouchableOpacity style={styles.saveButton} onPress={handleSaveGoal}>
          <Text style={styles.saveButtonText}>Crear Meta</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.listHeaderRow}>
         <Text style={styles.listTitle}>Mis Metas</Text>
         <View style={styles.sortContainer}>
           <TouchableOpacity onPress={() => setSortBy('date')} style={sortBy === 'date' ? styles.sortBtnActive : styles.sortBtn}>
             <Text style={sortBy === 'date' ? styles.sortTextActive : styles.sortText}>Fecha</Text>
           </TouchableOpacity>
           <TouchableOpacity onPress={() => setSortBy('progress')} style={sortBy === 'progress' ? styles.sortBtnActive : styles.sortBtn}>
             <Text style={sortBy === 'progress' ? styles.sortTextActive : styles.sortText}>%</Text>
           </TouchableOpacity>
         </View>
      </View>

      <FlatList
        data={sortedGoals}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <GoalCard goal={item} onAddFunds={openFundsModal} onEdit={openEditModal} onDelete={handleDeleteGoal} />
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No tienes metas configuradas.</Text>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20 },
  addSection: { backgroundColor: COLORS.surface, padding: 15, borderRadius: 12, marginBottom: 20, elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowOffset: { width: 0, height: 1 }, shadowRadius: 3 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 15, color: COLORS.text },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  input: { backgroundColor: COLORS.background, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 10 },
  dateSelector: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0', flex: 1, marginBottom: 10 },
  dateSelectorText: { fontSize: 13, color: COLORS.text },
  saveButton: { backgroundColor: COLORS.primary, padding: 12, borderRadius: 8, alignItems: 'center' },
  saveButtonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  listHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  listTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  sortContainer: { flexDirection: 'row' },
  sortBtn: { paddingHorizontal: 10, paddingVertical: 5 },
  sortBtnActive: { paddingHorizontal: 10, paddingVertical: 5, backgroundColor: COLORS.primary, borderRadius: 10 },
  sortText: { fontSize: 12, color: COLORS.textLight },
  sortTextActive: { fontSize: 12, color: '#FFF', fontWeight: 'bold' },
  emptyText: { color: COLORS.textLight, textAlign: 'center', marginTop: 20 },
  card: { backgroundColor: '#FFF', padding: 15, borderRadius: 12, marginBottom: 15, elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowOffset: { width: 0, height: 1 }, shadowRadius: 3 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  goalTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.text },
  targetDateText: { fontSize: 12, color: COLORS.textLight, marginBottom: 15 },
  progressSection: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  progressContainer: { flex: 1, height: 8, backgroundColor: COLORS.background, borderRadius: 4, overflow: 'hidden', marginRight: 10 },
  progressBar: { height: '100%', borderRadius: 4 },
  percentageText: { fontSize: 12, fontWeight: 'bold', color: COLORS.primary, width: 35 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  amountsText: { fontSize: 14, fontWeight: 'bold', color: COLORS.text },
  addFundsBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.success, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 15 },
  addFundsText: { color: '#FFF', fontSize: 12, fontWeight: 'bold', marginLeft: 4 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContainer: { backgroundColor: '#FFF', padding: 25, borderRadius: 15, width: '80%', alignItems: 'center', elevation: 5 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.primary, marginBottom: 15 },
  modalInput: { width: '100%', backgroundColor: COLORS.background, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 20, fontSize: 16 },
  modalBtn: { backgroundColor: COLORS.primary, padding: 12, borderRadius: 8, alignItems: 'center' },
  modalBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 }
});

export default GoalsScreen;
