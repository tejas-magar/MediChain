/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Mockup signature pastels
        mint: {
          50: '#F2FAF4',
          100: '#E4F6E9',
          200: '#D4EEDB', // Primary health card background from image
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
          200: '#C0E6EE', // Primary diagnostics card background from image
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
          200: '#FDE88E', // Doctor contact & connect card from image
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
          400: '#FF7A59', // Notification & alert dot from image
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
          900: '#181A20', // Primary crisp typography and dark dock from image
          950: '#111317',
        },
        // Semantic overrides mapped to the new palette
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
      },
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
        mono: [
          '"JetBrains Mono"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      boxShadow: {
        '2xs': '0 1px 2px 0 rgba(24, 26, 32, 0.03)',
        xs: '0 1px 2px 0 rgba(24, 26, 32, 0.05)',
        clinical: '0 1px 3px 0 rgba(24, 26, 32, 0.04), 0 1px 2px -1px rgba(24, 26, 32, 0.02)',
        'clinical-md':
          '0 4px 12px -2px rgba(24, 26, 32, 0.06), 0 2px 4px -2px rgba(24, 26, 32, 0.03)',
        'clinical-lg':
          '0 12px 24px -4px rgba(24, 26, 32, 0.08), 0 4px 8px -2px rgba(24, 26, 32, 0.03)',
        card: '0 2px 8px -2px rgba(24, 26, 32, 0.04), 0 1px 3px 0 rgba(24, 26, 32, 0.02)',
      },
    },
  },
  plugins: [],
};
