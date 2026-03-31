import React, { useContext, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Modal, TextInput, Switch } from 'react-native';
import { ExpenseContext } from '../context/ExpenseContext';
import { exportDataToExcel } from '../utils/export';
import { COLORS, getColors } from '../utils/constants';
import { Ionicons } from '@expo/vector-icons';

const SettingItem = ({ icon, title, subtitle, onPress, destructive, rightElement, colors }) => (
  <TouchableOpacity style={[styles.settingItem, { borderBottomColor: colors.background }]} onPress={onPress} disabled={!onPress && !!rightElement}>
    <View style={[styles.iconContainer, { backgroundColor: colors.background }, destructive && { backgroundColor: colors.danger + '22' }]}>
      <Ionicons name={icon} size={24} color={destructive ? colors.danger : colors.primary} />
    </View>
    <View style={styles.textContainer}>
      <Text style={[styles.title, { color: colors.text }, destructive && { color: colors.danger }]}>{title}</Text>
      {subtitle && <Text style={[styles.subtitle, { color: colors.textLight }]}>{subtitle}</Text>}
    </View>
    {rightElement ? rightElement : <Ionicons name="chevron-forward" size={20} color={colors.textLight} />}
  </TouchableOpacity>
);

const SettingsScreen = () => {
  const { expenses, budgets, goals, clearAll, userName, updateUserName, theme, updateTheme } = useContext(ExpenseContext);
  const [modalVisible, setModalVisible] = useState(false);
  const [tempName, setTempName] = useState('');

  const colors = getColors(theme);
  const dynStyles = getStyles(colors);

  const handleExport = async () => {
    if (expenses.length === 0 && budgets.length === 0 && goals.length === 0) {
      Alert.alert('Aviso', 'No hay datos para exportar.');
      return;
    }
    const success = await exportDataToExcel(expenses, budgets, goals);
    if (!success) {
      Alert.alert('Error', 'Hubo un problema al exportar el archivo.');
    }
  };

  const handleClearData = () => {
    Alert.alert(
      'Borrar Todos los Datos',
      '⚠️ Esta acción es irreversible. Se eliminarán todos tus gastos, presupuestos y metas. ¿Confirmas?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Sí, Borrar Todo', 
          style: 'destructive',
          onPress: async () => {
            const success = await clearAll();
            if (success) {
              Alert.alert('Éxito', 'Todos los datos han sido borrados.');
            }
          }
        }
      ]
    );
  };

  const handleSaveName = async () => {
    if (tempName.trim() !== '') {
      await updateUserName(tempName.trim());
      setModalVisible(false);
    }
  };

  return (
    <View style={dynStyles.container}>
      {/* Modal Edición Nombre */}
      <Modal visible={modalVisible} transparent={true} animationType="fade">
        <View style={dynStyles.modalBg}>
          <View style={dynStyles.modalContainer}>
            <Text style={dynStyles.modalTitle}>Editar Perfil</Text>
            <Text style={dynStyles.modalText}>Introduce tu nuevo nombre:</Text>
            <TextInput
              style={dynStyles.modalInput}
              value={tempName}
              onChangeText={setTempName}
              placeholder="Ej. Alex"
              placeholderTextColor={colors.textLight}
              autoFocus={true}
            />
            <View style={{flexDirection: 'row', justifyContent: 'space-between', width: '100%'}}>
              <TouchableOpacity style={[dynStyles.modalBtn, {backgroundColor: colors.secondary, flex: 1, marginRight: 5}]} onPress={() => setModalVisible(false)}>
                <Text style={dynStyles.modalBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[dynStyles.modalBtn, {flex: 1, marginLeft: 5}]} onPress={handleSaveName}>
                <Text style={dynStyles.modalBtnText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Text style={dynStyles.header}>Ajustes de la Aplicación</Text>
      
      <View style={dynStyles.section}>
        <Text style={dynStyles.sectionTitle}>Perfil</Text>
        <SettingItem 
          colors={colors}
          icon="person-outline"
          title="Nombre de Usuario"
          subtitle={userName || "No configurado"}
          onPress={() => { setTempName(userName || ''); setModalVisible(true); }}
        />
        <SettingItem 
          colors={colors}
          icon={theme === 'dark' ? "moon-outline" : "sunny-outline"}
          title="Modo Oscuro"
          subtitle="Cambiar de tema claro a oscuro"
          rightElement={
            <Switch
              value={theme === 'dark'}
              onValueChange={(val) => updateTheme(val ? 'dark' : 'light')}
              trackColor={{ false: '#767577', true: colors.primary }}
              thumbColor={theme === 'dark' ? '#FFF' : '#f4f3f4'}
            />
          }
        />
      </View>
      
      <View style={dynStyles.section}>
        <Text style={dynStyles.sectionTitle}>Datos y Backup</Text>
        <SettingItem 
          colors={colors}
          icon="download-outline"
          title="Exportar a Excel"
          subtitle="Generar reporte completo .xlsx"
          onPress={handleExport}
        />
        <SettingItem 
          colors={colors}
          icon="notifications-outline"
          title="Notificaciones (Demo)"
          subtitle="Avisos de límite de presupuesto"
          onPress={() => Alert.alert('Info', 'Las notificaciones push locales se enviarán automáticamente cuando superes un presupuesto.')}
        />
      </View>

      <View style={dynStyles.section}>
        <Text style={dynStyles.sectionTitle}>Avanzado</Text>
        <SettingItem 
          colors={colors}
          icon="trash-bin-outline"
          title="Borrar Todos los Datos"
          subtitle="Elimina toda la base de datos"
          destructive
          onPress={handleClearData}
        />
      </View>
      
      <Text style={dynStyles.footerText}>Versión 1.0.0</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  textContainer: { flex: 1 },
  title: { fontSize: 16, fontWeight: '500' },
  subtitle: { fontSize: 12, marginTop: 2 },
});

const getStyles = (COLORS) => StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20 },
  header: { fontSize: 24, fontWeight: 'bold', color: COLORS.text, marginBottom: 20 },
  section: {
    backgroundColor: COLORS.surface,
    borderRadius: 15,
    padding: 10,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.textLight,
    marginLeft: 10,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  footerText: { textAlign: 'center', color: COLORS.textLight, marginTop: 10 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContainer: { backgroundColor: COLORS.surface, padding: 25, borderRadius: 15, width: '80%', alignItems: 'center', elevation: 5 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: COLORS.primary, marginBottom: 10 },
  modalText: { fontSize: 16, color: COLORS.text, marginBottom: 15 },
  modalInput: { width: '100%', backgroundColor: COLORS.background, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 20, fontSize: 16, color: COLORS.text },
  modalBtn: { backgroundColor: COLORS.success, padding: 12, borderRadius: 8, alignItems: 'center' },
  modalBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 }
});

export default SettingsScreen;
