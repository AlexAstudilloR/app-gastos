export const CATEGORY_COLORS = {
  alimentacion: '#FF6B6B',
  transporte: '#4ECDC4',
  entretenimiento: '#FFD93D',
  servicios: '#6A0572',
  salud: '#ABEDD8',
  educacion: '#46CDCF',
  compras: '#F8B195',
  otros: '#C0C0C0',
};

export const CATEGORIES = [
  { id: 'alimentacion', label: 'Alimentación', icon: 'fast-food-outline' },
  { id: 'transporte', label: 'Transporte', icon: 'bus-outline' },
  { id: 'entretenimiento', label: 'Entretenimiento', icon: 'film-outline' },
  { id: 'servicios', label: 'Servicios', icon: 'bulb-outline' },
  { id: 'salud', label: 'Salud', icon: 'medkit-outline' },
  { id: 'educacion', label: 'Educación', icon: 'school-outline' },
  { id: 'compras', label: 'Compras', icon: 'cart-outline' },
  { id: 'otros', label: 'Otros', icon: 'ellipsis-horizontal-circle-outline' },
];

export const INCOME_CATEGORIES = [
  { id: 'salario', label: 'Salario', icon: 'cash-outline' },
  { id: 'negocio', label: 'Negocio', icon: 'briefcase-outline' },
  { id: 'inversiones', label: 'Inversiones', icon: 'trending-up-outline' },
  { id: 'regalos', label: 'Regalos', icon: 'gift-outline' },
  { id: 'otros_ingresos', label: 'Otros', icon: 'ellipsis-horizontal-circle-outline' },
];

export const LIGHT_COLORS = {
  primary: '#2B2D42',
  secondary: '#8D99AE',
  accent: '#EF233C',
  background: '#EDF2F4',
  surface: '#FFFFFF',
  text: '#2B2D42',
  textLight: '#8D99AE',
  danger: '#D90429',
  success: '#20BF55'
};

export const DARK_COLORS = {
  primary: '#1A1C29',
  secondary: '#6B7A90',
  accent: '#FF4D6D',
  background: '#121212',
  surface: '#1E1E24',
  text: '#F8F9FA',
  textLight: '#ADB5BD',
  danger: '#FF4D4D',
  success: '#2ecc71'
};

export const COLORS = LIGHT_COLORS; // Default static fallback

export const getColors = (theme) => (theme === 'dark' ? DARK_COLORS : LIGHT_COLORS);
