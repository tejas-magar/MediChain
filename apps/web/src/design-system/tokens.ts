/**
 * MediChain Centralized Design Tokens
 * Clinical, restrained medical design tokens ensuring hospital-grade visual credibility.
 */

export const colors = {
  mint: {
    50: '#F2FAF4',
    100: '#E4F6E9',
    200: '#D4EEDB',
    300: '#B8E3C3',
    400: '#87CFA0',
    500: '#4BA86E',
    600: '#2D7F4E',
    700: '#235F3C',
    800: '#1D4A30',
    900: '#163925',
  },
  sky: {
    50: '#F2FAFC',
    100: '#E1F4F8',
    200: '#C0E6EE',
    300: '#97D5E2',
    400: '#58B6CA',
    500: '#2C96AD',
    600: '#207286',
    700: '#1B5766',
    800: '#184652',
    900: '#133842',
  },
  butter: {
    50: '#FFFEF5',
    100: '#FFFBE5',
    200: '#FDE88E',
    300: '#FBD85E',
    400: '#F7C030',
    500: '#EAA316',
    600: '#C77C0B',
    700: '#99590B',
    800: '#7A4510',
    900: '#653812',
  },
  coral: {
    50: '#FFF5F2',
    100: '#FFE8E2',
    200: '#FFD0C4',
    300: '#FFA691',
    400: '#FF7A59',
    500: '#F24E24',
    600: '#DC350D',
    700: '#B72707',
  },
  ink: {
    50: '#F8F9FA',
    100: '#F1F3F5',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F242D',
    900: '#181A20',
    950: '#111317',
  },
  navy: {
    50: '#F7F8FA',
    100: '#F1F3F6',
    200: '#E5E8EE',
    300: '#CBD5E1',
    400: '#94A3B8',
    500: '#475569',
    600: '#334155',
    700: '#1F242D',
    800: '#181A20',
    900: '#181A20',
    950: '#111317',
  },
  medical: {
    50: '#F2FAFC',
    100: '#E1F4F8',
    200: '#C0E6EE',
    300: '#97D5E2',
    400: '#58B6CA',
    500: '#2C96AD',
    600: '#207286',
    700: '#1B5766',
    800: '#184652',
    900: '#133842',
    950: '#0E272E',
  },
  status: {
    success: {
      light: '#D4EEDB',
      border: '#B8E3C3',
      text: '#163925',
      solid: '#2D7F4E',
    },
    warning: {
      light: '#FDE88E',
      border: '#FBD85E',
      text: '#653812',
      solid: '#C77C0B',
    },
    danger: {
      light: '#FFEAE5',
      border: '#FFC8BD',
      text: '#9B1C04',
      solid: '#DC350D',
    },
    info: {
      light: '#C0E6EE',
      border: '#97D5E2',
      text: '#133842',
      solid: '#207286',
    },
  },
  slate: {
    50: '#F7F8FA',
    100: '#F1F3F5',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F242D',
    900: '#181A20',
  },
} as const;

export const typography = {
  fontFamily: {
    sans: '"Plus Jakarta Sans", Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, Menlo, Monaco, Consolas, monospace',
  },
  scale: {
    xs: { fontSize: '0.75rem', lineHeight: '1rem' }, // 12px
    sm: { fontSize: '0.875rem', lineHeight: '1.25rem' }, // 14px
    base: { fontSize: '1rem', lineHeight: '1.5rem' }, // 16px
    lg: { fontSize: '1.125rem', lineHeight: '1.75rem' }, // 18px
    xl: { fontSize: '1.25rem', lineHeight: '1.75rem' }, // 20px
    '2xl': { fontSize: '1.5rem', lineHeight: '2rem' }, // 24px
    '3xl': { fontSize: '1.875rem', lineHeight: '2.25rem' }, // 30px
  },
} as const;

export const spacing = {
  1: '0.25rem', // 4px
  2: '0.5rem', // 8px
  3: '0.75rem', // 12px
  4: '1rem', // 16px
  5: '1.25rem', // 20px
  6: '1.5rem', // 24px
  8: '2rem', // 32px
  10: '2.5rem', // 40px
  12: '3rem', // 48px
} as const;

export const radii = {
  sm: '0.25rem', // 4px
  md: '0.375rem', // 6px
  lg: '0.5rem', // 8px
  xl: '0.75rem', // 12px
  full: '9999px',
} as const;
