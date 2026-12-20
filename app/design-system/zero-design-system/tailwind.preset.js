// Tailwind preset for the Zero-style dark design system.
// Usage (tailwind.config.js): presets: [require('./design-system/tailwind.preset.js')]
// For Tailwind v4, mirror these values in an @theme block using tokens.css.

module.exports = {
  theme: {
    extend: {
      colors: {
        bg: { base: '#0A0A0A', surface: '#141414', raised: '#1C1C1C', hover: '#262626' },
        line: { DEFAULT: '#262626', strong: '#333333', subtle: '#1F1F1F' },
        fg: { DEFAULT: '#FAFAFA', secondary: '#A1A1A1', tertiary: '#8A8A8A', disabled: '#555555' },
        accent: { blue: '#1A66E0', 'blue-text': '#7AA7F5', violet: '#8B5CF6', 'violet-text': '#B49CFA' },
        warning: '#F5A524',
        success: { DEFAULT: '#22C55E', text: '#4ADE80' },
        danger: { DEFAULT: '#EF4444', strong: '#DC2626', text: '#F87171' },
        inverse: { bg: '#FAFAFA', fg: '#0A0A0A' },
      },
      fontFamily: {
        sans: ['Geist', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        display: ['64px', { lineHeight: '1.05', letterSpacing: '-0.03em', fontWeight: '500' }],
        h2: ['40px', { lineHeight: '1.1', letterSpacing: '-0.025em', fontWeight: '500' }],
        h3: ['22px', { lineHeight: '1.3', letterSpacing: '-0.01em', fontWeight: '500' }],
        body: ['15px', { lineHeight: '1.5' }],
        ui: ['13px', { lineHeight: '1.4' }],
        caption: ['12px', { lineHeight: '1.4' }],
      },
      borderRadius: { sm: '4px', md: '8px', lg: '12px', dialog: '14px', xl: '16px' },
      boxShadow: {
        e2: '0 12px 32px rgba(0,0,0,0.6)',
        dialog: '0 24px 48px rgba(0,0,0,0.7)',
        focus: '0 0 0 4px rgba(139,92,246,0.15)',
      },
      backgroundImage: {
        dusk: 'linear-gradient(180deg, #8F82F2 0%, #C99BC2 45%, #F0B97A 100%)',
      },
      height: { 'control-sm': '28px', 'control-md': '32px', 'control-lg': '36px' },
    },
  },
};
