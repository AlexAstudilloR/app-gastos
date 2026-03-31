import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { ExpenseContext } from '../context/ExpenseContext';
import { INCOME_CATEGORIES, COLORS } from '../utils/constants';
import { Ionicons } from '@expo/vector-icons';
import { formatDate } from '../utils/formatters';

const AddIncomeScreen = ({ route, navigation }) => {
  const { addIncome, updateIncome } = useContext(ExpenseContext);
  const editItem = route.params?.editItem;

  const [amount, setAmount] = useState(editItem ? editItem.amount.toString() : '');
  const [category, setCategory] = useState(editItem ? editItem.category : INCOME_CATEGORIES[0].id);
  const [note, setNote] = useState(editItem ? (editItem.note || '') : '');
  
  const [date, setDate] = useState(editItem && editItem.date ? new Date(editItem.date + 'T12:00:00') : new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const onChangeDate = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const handleSave = async () => {
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      Alert.alert('Error', 'Por favor, introduce un monto válido mayor a 0.');
      return;
    }
    
    // Convert date to YYYY-MM-DD
    const isoDateString = date.toISOString().split('T')[0];
    
    let success;
    if (editItem) {
      success = await updateIncome(editItem.id, Number(amount), category, isoDateString, note);
    } else {
      success = await addIncome(Number(amount), category, isoDateString, note);
    }

    if (success) {
      navigation.goBack();
    } else {
      Alert.alert('Error', 'No se pudo guardar el ingreso.');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.formGroup}>
        <Text style={styles.label}>Monto</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          placeholder="0.00"
          value={amount}
          onChangeText={setAmount}
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Categoría</Text>
        <View style={styles.categoryContainer}>
          {INCOME_CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryBadge,
                category === cat.id && styles.categoryBadgeSelected
              ]}
              onPress={() => setCategory(cat.id)}
            >
              <Ionicons 
                name={cat.icon} 
                size={20} 
                color={category === cat.id ? '#FFF' : COLORS.textLight} 
              />
              <Text 
                style={[
                  styles.categoryText,
                  category === cat.id && styles.categoryTextSelected
                ]}
              >
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Fecha</Text>
        <TouchableOpacity style={styles.dateSelector} onPress={() => setShowDatePicker(true)}>
           <Ionicons name="calendar-outline" size={20} color={COLORS.primary} style={{ marginRight: 10 }} />
           <Text style={styles.dateSelectorText}>{formatDate(date)}</Text>
        </TouchableOpacity>
        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display="default"
            onChange={onChangeDate}
            maximumDate={new Date()}
          />
        )}
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Nota (Opcional)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Añadir una nota..."
          value={note}
          onChangeText={setNote}
          multiline
        />
      </View>

      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>{editItem ? 'Actualizar Ingreso' : 'Guardar Ingreso'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    color: COLORS.text,
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    backgroundColor: COLORS.surface,
    padding: 15,
    borderRadius: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    color: COLORS.text,
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  dateSelectorText: {
    fontSize: 16,
    color: COLORS.text,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
    color: COLORS.text,
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -5,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    margin: 5,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  categoryBadgeSelected: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  categoryText: {
    marginLeft: 5,
    color: COLORS.textLight,
  },
  categoryTextSelected: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: COLORS.success,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 40,
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  }
});

export default AddIncomeScreen;
