import React, { useContext, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { ExpenseContext } from '../context/ExpenseContext';
import { CATEGORIES, COLORS, CATEGORY_COLORS } from '../utils/constants';
import { formatCurrency } from '../utils/formatters';
import { Ionicons } from '@expo/vector-icons';

const BudgetCard = ({ budget, spent, onEdit, onDelete }) => {
  const categoryInfo = CATEGORIES.find(c => c.id === budget.category);
  const color = CATEGORY_COLORS[budget.category] || COLORS.primary;
  
  const percentage = Math.min((spent / budget.limit_amount) * 100, 100);
  const isOverBudget = spent >= budget.limit_amount;
  const isWarning = spent >= budget.limit_amount * 0.8 && !isOverBudget;

  let progressColor = COLORS.success;
  if (isOverBudget) progressColor = COLORS.danger;
  else if (isWarning) progressColor = '#FFD93D';

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
           <Ionicons name={categoryInfo?.icon || 'list'} size={20} color={color} style={{marginRight: 8}} />
           <Text style={styles.categoryTitle}>{categoryInfo?.label}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={styles.limitText}>{formatCurrency(budget.limit_amount)}</Text>
          <TouchableOpacity onPress={() => onEdit(budget)} style={{marginLeft: 10}}>
             <Ionicons name="pencil" size={18} color={COLORS.secondary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onDelete(budget.category)} style={{marginLeft: 10}}>
             <Ionicons name="trash" size={18} color={COLORS.danger} />
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { width: `${percentage}%`, backgroundColor: progressColor }]} />
      </View>
      
      <View style={styles.cardFooter}>
        <Text style={styles.spentText}>Gastado: {formatCurrency(spent)}</Text>
        <Text style={styles.remainingText}>
          {isOverBudget 
            ? `Excedido por ${formatCurrency(spent - budget.limit_amount)}`
            : `Disponible: ${formatCurrency(budget.limit_amount - spent)}`}
        </Text>
      </View>
    </View>
  );
};

const BudgetsScreen = () => {
  const { budgets, expenses, saveBudget, deleteBudget } = useContext(ExpenseContext);
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0].id);
  const [amount, setAmount] = useState('');
  const [sortBy, setSortBy] = useState('category'); // 'category', 'amount'
  const [isEditing, setIsEditing] = useState(false);

  const currentMonthExpenses = expenses.filter(e => {
    if (!e.date) return false;
    const [year, month] = e.date.split('-');
    const now = new Date();
    return Number(year) === now.getFullYear() && (Number(month) - 1) === now.getMonth();
  });

  const getSpentForCategory = (categoryId) => {
    return currentMonthExpenses
      .filter(e => e.category === categoryId)
      .reduce((sum, curr) => sum + curr.amount, 0);
  };

  const handleSaveBudget = async () => {
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      Alert.alert('Error', 'Por favor, introduce un monto válido.');
      return;
    }
    await saveBudget(selectedCategory, Number(amount));
    setAmount('');
    setIsEditing(false);
  };

  const handleEditBudget = (budget) => {
    setSelectedCategory(budget.category);
    setAmount(budget.limit_amount.toString());
    setIsEditing(true);
  };

  const handleDeleteBudget = async (category) => {
    Alert.alert(
      'Eliminar Presupuesto',
      '¿Estás seguro de que quieres eliminar este presupuesto?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => deleteBudget(category) }
      ]
    );
  };

  // Ordenamiento
  const sortedBudgets = [...budgets].sort((a, b) => {
    if (sortBy === 'amount') {
      return b.limit_amount - a.limit_amount;
    }
    return a.category.localeCompare(b.category);
  });

  return (
    <View style={styles.container}>
      <View style={styles.addSection}>
        <Text style={styles.sectionTitle}>{isEditing ? 'Editar Presupuesto' : 'Añadir Presupuesto'}</Text>
        <View style={styles.pickerContainer}>
           <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryBadge,
                  selectedCategory === cat.id && styles.categoryBadgeSelected
                ]}
                onPress={() => setSelectedCategory(cat.id)}
              >
                <Text style={[styles.categoryText, selectedCategory === cat.id && styles.categoryTextSelected]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
           </ScrollView>
        </View>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            placeholder="Límite (ej. 500)"
            value={amount}
            onChangeText={setAmount}
          />
          <TouchableOpacity style={styles.saveButton} onPress={handleSaveBudget}>
             <Ionicons name={isEditing ? 'save' : 'checkmark'} size={24} color="#FFF" />
          </TouchableOpacity>
          {isEditing && (
            <TouchableOpacity 
              style={[styles.saveButton, { backgroundColor: COLORS.secondary, marginLeft: 10 }]} 
              onPress={() => { setIsEditing(false); setAmount(''); }}
            >
               <Ionicons name="close" size={24} color="#FFF" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.listHeaderRow}>
        <Text style={styles.listTitle}>Mis Presupuestos</Text>
        <View style={styles.sortContainer}>
          <TouchableOpacity onPress={() => setSortBy('category')} style={sortBy === 'category' ? styles.sortBtnActive : styles.sortBtn}>
            <Text style={sortBy === 'category' ? styles.sortTextActive : styles.sortText}>A-Z</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setSortBy('amount')} style={sortBy === 'amount' ? styles.sortBtnActive : styles.sortBtn}>
            <Text style={sortBy === 'amount' ? styles.sortTextActive : styles.sortText}>Monto</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={sortedBudgets}
        keyExtractor={item => item.category}
        renderItem={({ item }) => (
          <BudgetCard 
            budget={item} 
            spent={getSpentForCategory(item.category)} 
            onEdit={handleEditBudget}
            onDelete={handleDeleteBudget}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No tienes presupuestos configurados.</Text>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20 },
  addSection: {
    backgroundColor: COLORS.surface,
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
  },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 10, color: COLORS.text },
  categoryBadge: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginRight: 8,
  },
  categoryBadgeSelected: { backgroundColor: COLORS.primary },
  categoryText: { color: COLORS.textLight, fontSize: 12 },
  categoryTextSelected: { color: '#FFF', fontWeight: 'bold' },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  input: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 12,
    borderRadius: 8,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  saveButton: {
    backgroundColor: COLORS.success,
    padding: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  listTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  sortContainer: { flexDirection: 'row' },
  sortBtn: { paddingHorizontal: 10, paddingVertical: 5 },
  sortBtnActive: { paddingHorizontal: 10, paddingVertical: 5, backgroundColor: COLORS.primary, borderRadius: 10 },
  sortText: { fontSize: 12, color: COLORS.textLight },
  sortTextActive: { fontSize: 12, color: '#FFF', fontWeight: 'bold' },
  emptyText: { color: COLORS.textLight, textAlign: 'center', marginTop: 20 },
  card: {
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  categoryTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.text },
  limitText: { fontSize: 16, fontWeight: 'bold', color: COLORS.text },
  progressContainer: { height: 8, backgroundColor: COLORS.background, borderRadius: 4, overflow: 'hidden' },
  progressBar: { height: '100%', borderRadius: 4 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  spentText: { fontSize: 12, color: COLORS.textLight },
  remainingText: { fontSize: 12, fontWeight: 'bold', color: COLORS.text },
});

export default BudgetsScreen;
