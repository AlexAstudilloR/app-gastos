import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ExpenseContext } from '../context/ExpenseContext';
import { CATEGORY_COLORS, CATEGORIES, INCOME_CATEGORIES, getColors } from '../utils/constants';
import { formatCurrency, formatDate } from '../utils/formatters';

const ExpenseCard = ({ expense, isIncome, onEdit, onDelete }) => {
  const { theme } = React.useContext(ExpenseContext);
  const colors = getColors(theme);
  const styles = getStyles(colors);

  const categoriesList = isIncome ? INCOME_CATEGORIES : CATEGORIES;
  const categoryInfo = categoriesList.find(c => c.id === expense.category) || categoriesList[categoriesList.length - 1];
  const color = CATEGORY_COLORS[expense.category] || CATEGORY_COLORS.otros;

  const handleLongPress = () => {
    Alert.alert(
      'Opciones',
      '¿Qué deseas hacer con este registro?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Editar', onPress: () => onEdit && onEdit(expense) },
        { text: 'Eliminar', onPress: () => onDelete && onDelete(expense.id), style: 'destructive' },
      ],
      { cancelable: true }
    );
  };

  return (
    <TouchableOpacity style={styles.card} onLongPress={handleLongPress} activeOpacity={0.7}>
      <View style={[styles.iconContainer, { backgroundColor: color + '33' }]}>
        <Ionicons name={categoryInfo.icon} size={24} color={color} />
      </View>
      <View style={styles.details}>
        <Text style={styles.categoryName}>{categoryInfo.label}</Text>
        <Text style={styles.date}>{formatDate(expense.date)}</Text>
        {expense.note ? <Text style={styles.note} numberOfLines={1}>{expense.note}</Text> : null}
      </View>
      <Text style={[styles.amount, { color: isIncome ? colors.success : colors.danger }]}>
        {isIncome ? '+' : '-'}{formatCurrency(expense.amount)}
      </Text>
    </TouchableOpacity>
  );
};

const getStyles = (COLORS) => StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 15,
    marginVertical: 6,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  details: {
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  date: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 2,
  },
  note: {
    fontSize: 13,
    color: COLORS.textLight,
    marginTop: 2,
    fontStyle: 'italic',
  },
  amount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.danger,
  }
});

export default ExpenseCard;
