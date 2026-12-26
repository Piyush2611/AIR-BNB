export const Colors = {
  brand: '#FF385C',
  brandDeep: '#E31C5F',
  brandSoft: '#FFF0F3',
  ink: '#222222',
  muted: '#717171',
  disabled: '#B0B0B0',
  border: '#DDDDDD',
  borderLight: '#EBEBEB',
  borderStrong: '#B0B0B0',
  surface: '#F7F7F7',
  background: '#FFFFFF',
  overlay: 'rgba(0, 0, 0, 0.5)',
  badgeDark: 'rgba(0, 0, 0, 0.65)',
  sheetBg: '#F4F5F7',
  mapLand: '#E5EFE3',
  mapWater: '#CBE3F5',
  mapRoad: '#F8F9FA',
  star: '#222222',
  disabledButton: '#DDDDDD',
} as const;

export const Radii = {
  button: 8,
  input: 8,
  card: 12,
  photo: 16,
  sheet: 24,
  pill: 9999,
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  section: 32,
} as const;

export const Shadows = {
  floating: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 4,
  },
  pill: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 6,
    elevation: 3,
  },
} as const;
