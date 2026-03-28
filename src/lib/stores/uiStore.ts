import { writable } from 'svelte/store';

export const ui = writable({
  mode: 'quick', 
  layout: '4x4', // '2x4' | '3x4' | '4x4' | '5x5'
  template: 'default', // 'default' | 'galaxy' | 'cute' | 'minimal' | 'custom'
  font: 'sans', // 'sans' | 'serif' | 'handwriting'
  customImage: null as string | null,

  customTheme: {
    bgColor: '#ffffff',
    bgColor2: '#ffffff', // Cho Gradient
    bgOpacity: 95, 
    bgBlur: 0, // Backdrop blur
    labelColor: '#1e40af',
    valueColor: '#1e293b',
    lineColor: '#cbd5e1',
    lineStyle: 'dotted' as 'dotted' | 'dashed' | 'solid' | 'none',
    lineThickness: 1.5,
    borderColor: '#94a3b8',
    borderWidth: 1, 
    borderRadius: 8,
    boxShadow: 0, // Độ đậm bóng đổ
    textShadow: false, 
    innerPadding: 14, // Padding trong (px)
    textAlign: 'left' as 'left' | 'center' | 'right'
  },
  fontSizeScale: 1, // Cỡ chữ (0.8, 1, 1.2)
  
  // [NEW] Khung hình dáng nhãn vở
  shape: 'rounded', // 'rectangle' | 'rounded' | 'oval' | 'rhombus' | 'hexagon'
  
  // [NEW] Chế độ Studio chuyên sâu (Absolute Positioning & Per-field Styling)
  isAdvancedMode: false,
  stickers: [] as { id: string, dataUrl: string, x: number, y: number, w: number, h: number, opacity: number }[],
  fieldsConfig: {
    school:  { x: 5, y: 10, color: '#1e1b4b', scale: 1 }, 
    name:    { x: 5, y: 30, color: '#1e1b4b', scale: 1 },
    class:   { x: 5, y: 50, color: '#1e1b4b', scale: 1 },
    subject: { x: 5, y: 70, color: '#1e1b4b', scale: 1 },
    year:    { x: 5, y: 90, color: '#1e1b4b', scale: 1 }
  }
});
