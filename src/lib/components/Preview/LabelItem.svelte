<script lang="ts">
  import type { Label } from '$lib/stores/labelStore';
  import { ui } from '$lib/stores/uiStore';
  
  let { label, template = 'default' }: { label: Label | Omit<Label, 'id'>, template?: string } = $props();

  const themeStyles: Record<string, any> = {
    'default': { outerBase: 'bg-indigo-600', innerBase: 'bg-white border-2 border-indigo-400', textMain: 'text-indigo-950', labelColor: 'text-indigo-800 font-bold', lineStyle: 'border-b-[1.5px] border-dotted border-indigo-300' },
    'minimal': { outerBase: 'bg-white border border-gray-300', innerBase: 'bg-white border-[1.5px] border-gray-900', textMain: 'text-gray-900', labelColor: 'text-gray-900 font-bold uppercase', lineStyle: 'border-b-[1.5px] border-dashed border-gray-500' },
    'galaxy': { outerBase: 'bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-950', outerDeco: 'bg-[url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPgo8cmVjdCB3aWR0aD0iOCIgaGVpZ2h0PSI4IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMDUiPjwvcmVjdD4KPHBhdGggZD0iTTAgMEw4IDhaTTAgOEw4IDBaIiBzdHJva2U9IiNmZmYiIHN0cm9rZS1vcGFjaXR5PSIwLjEiIHN0cm9rZS13aWR0aD0iMSI+PC9wYXRoPgo8L3N2Zz4=")] opacity-20', innerBase: 'bg-white/95 backdrop-blur-sm shadow-md border-[2px] border-purple-200', textMain: 'text-purple-950', labelColor: 'text-purple-800 font-bold', lineStyle: 'border-b-[1.5px] border-dotted border-purple-400/80' },
    'cute': { outerBase: 'bg-gradient-to-br from-pink-300 to-amber-200', outerDeco1: 'absolute -right-4 -top-4 w-20 h-20 bg-pink-400 rounded-full opacity-30 z-0', outerDeco2: 'absolute -left-2 -bottom-2 w-16 h-16 bg-amber-400 rounded-full opacity-30 z-0', innerBase: 'bg-white border-[3px] border-pink-200 shadow-sm', textMain: 'text-pink-950', labelColor: 'text-pink-600 font-bold', lineStyle: 'border-b-[1.5px] border-dotted border-pink-300' },
    'custom': { outerBase: 'bg-transparent', innerBase: '', textMain: '', labelColor: 'font-bold', lineStyle: 'border-b-[1.5px]' }
  };

  let t = $derived(themeStyles[template] || themeStyles['default']);
  
  const hexToRgba = (hex: string, alpha: number) => {
    try {
      if(!hex) return `rgba(255,255,255,${alpha/100})`;
      let r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha/100})`;
    } catch(e) {
      return `rgba(255,255,255,${alpha/100})`;
    }
  };

  // Áp dụng Object customTheme SUPER STUDIO V11 (GLOBAL)
  let customInnerStyle = $derived.by(() => {
    const ct = $ui.customTheme;
    // Nếu là Custom thì ưu tiên dùng Gradient, nếu template khác thì dùng màu mặc định của template nhưng vẫn cho chỉnh opacity/blur
    const bg = template === 'custom' 
      ? (ct.bgColor === ct.bgColor2 ? hexToRgba(ct.bgColor, ct.bgOpacity) : `linear-gradient(135deg, ${hexToRgba(ct.bgColor, ct.bgOpacity)}, ${hexToRgba(ct.bgColor2, ct.bgOpacity)})`)
      : ''; // Dùng class của template

    return `
      ${bg ? `background: ${bg};` : ''} 
      backdrop-filter: blur(${ct.bgBlur}px); 
      -webkit-backdrop-filter: blur(${ct.bgBlur}px);
      ${template === 'custom' ? `border: ${ct.borderWidth}px solid ${ct.borderColor}; border-radius: ${ct.borderRadius}px;` : ''}
      box-shadow: 0 ${ct.boxShadow/5}px ${ct.boxShadow/2}px rgba(0,0,0,${ct.boxShadow/200});
      padding: ${ct.innerPadding}px;
      text-align: ${ct.textAlign};
    `;
  });

  let customLabelStyle = $derived(template === 'custom' ? `color: ${$ui.customTheme.labelColor}; ${$ui.customTheme.textShadow ? 'text-shadow: 1px 1px 2px rgba(0,0,0,0.2);' : ''}` : ($ui.customTheme.textShadow ? 'text-shadow: 1px 1px 2px rgba(0,0,0,0.2);' : ''));
  let customValueStyle = $derived(template === 'custom' ? `color: ${$ui.customTheme.valueColor}; border-bottom-color: ${$ui.customTheme.lineColor}; border-bottom-style: ${$ui.customTheme.lineStyle}; border-bottom-width: ${$ui.customTheme.lineThickness}px; ${$ui.customTheme.textShadow ? 'text-shadow: 1px 1px 1px rgba(0,0,0,0.15);' : ''}` : '');

  let gridScaleMultiplier = $derived.by(() => {
    if ($ui.layout === '2x4') return 1.8;
    if ($ui.layout === '3x4') return 1.33;
    if ($ui.layout === '4x4') return 1;
    if ($ui.layout === '4x5') return 0.85;
    if ($ui.layout === '5x5') return 0.7;
    return 1;
  });

  let scale = $derived( ($ui.fontSizeScale || 1) * gridScaleMultiplier );

  let shapeStyle = $derived.by(() => {
    switch($ui.shape) {
      case 'oval': return 'clip-path: ellipse(50% 50% at 50% 50%);';
      case 'hexagon': return 'clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);';
      case 'rectangle': return 'border-radius: 0px;';
      case 'rounded': default: return 'border-radius: 12px;';
    }
  });

  let fc = $derived($ui.fieldsConfig);
  let advLineStyle = $derived(template === 'custom' ? `border-bottom-color: ${$ui.customTheme.lineColor}; border-bottom-style: ${$ui.customTheme.lineStyle}; border-bottom-width: ${$ui.customTheme.lineThickness}px;` : '');
</script>

<div 
  class={`w-full h-full p-[6px] relative overflow-hidden transition-all duration-300 group flex items-center justify-center`} 
  style={shapeStyle}
>
  {#if $ui.customImage}
     <img src={$ui.customImage} alt="Cover" class="absolute inset-0 w-full h-full object-cover z-0" />
     <div class="absolute inset-0 bg-black/5 z-0"></div> 
  {:else}
    <div class={`absolute inset-0 z-0 ${t.outerBase}`}></div>
    {#if template === 'galaxy'}<div class={`absolute inset-0 z-0 ${t.outerDeco}`}></div>{/if}
    {#if template === 'cute'}
      <div class={t.outerDeco1}></div>
      <div class={t.outerDeco2}></div>
    {/if}
  {/if}

  {#if $ui.isAdvancedMode}
    {#each $ui.stickers as sticker}
      <img src={sticker.dataUrl} alt="s" style={`position: absolute; left: ${sticker.x}%; top: ${sticker.y}%; width: ${sticker.w * 3}px; height: auto; opacity: ${sticker.opacity/100}; object-fit: contain; z-index: 5; pointer-events: none;`} />
    {/each}
  {/if}

  {#if $ui.isAdvancedMode}
    <div class="absolute inset-0 z-10 w-full h-full">
      <!-- Trường Học -->
      <div class="absolute flex items-end leading-tight w-[85%]" style={`left: ${fc.school.x}%; top: ${fc.school.y}%; text-align: ${$ui.customTheme.textAlign};`}>
        <span class={`mr-1 shrink-0 ${t.labelColor}`} style={`font-size: ${11 * scale * fc.school.scale}px; ${customLabelStyle}`}>Trường:</span>
        <span class={`flex-1 tracking-wide px-1 pb-px ${t.lineStyle} ${t.textMain} min-w-0 font-bold border-b-[1.5px]`} style={`font-size: ${12 * scale * fc.school.scale}px; color: ${fc.school.color}; ${advLineStyle}`}><span class="line-clamp-2 wrap-break-word">{label.school_name || ''}&nbsp;</span></span>
      </div>
      <!-- Họ và Tên -->
      <div class="absolute flex items-end leading-tight w-[85%]" style={`left: ${fc.name.x}%; top: ${fc.name.y}%; text-align: ${$ui.customTheme.textAlign};`}>
        <span class={`mr-1 shrink-0 ${t.labelColor}`} style={`font-size: ${11 * scale * fc.name.scale}px; ${customLabelStyle}`}>Họ và tên:</span>
        <span class={`flex-1 tracking-tight px-1 pb-px ${t.lineStyle} font-bold ${t.textMain} border-b-[1.5px]`} style={`font-size: ${15 * scale * fc.name.scale}px; color: ${fc.name.color}; ${advLineStyle}`}><span class="line-clamp-2 wrap-break-word text-wrap">{label.full_name || ''}&nbsp;</span></span>
      </div>
      <!-- Lớp -->
      <div class="absolute flex items-end w-[85%] leading-tight" style={`left: ${fc.class.x}%; top: ${fc.class.y}%; text-align: ${$ui.customTheme.textAlign};`}>
        <span class={`mr-1 shrink-0 ${t.labelColor}`} style={`font-size: ${11 * scale * fc.class.scale}px; ${customLabelStyle}`}>Lớp:</span>
        <span class={`flex-1 px-1 pb-px ${t.lineStyle} ${t.textMain} font-bold border-b-[1.5px]`} style={`font-size: ${12 * scale * fc.class.scale}px; color: ${fc.class.color}; ${advLineStyle}`}><span class="line-clamp-1 wrap-break-word truncate">{label.class_name || ''}&nbsp;</span></span>
      </div>
      <!-- Môn -->
      <div class="absolute flex items-end w-[85%] leading-tight" style={`left: ${fc.subject.x}%; top: ${fc.subject.y}%; text-align: ${$ui.customTheme.textAlign};`}>
        <span class={`mr-1 shrink-0 ${t.labelColor}`} style={`font-size: ${11 * scale * fc.subject.scale}px; ${customLabelStyle}`}>Môn:</span>
        <span class={`flex-1 px-1 pb-px tracking-wide ${t.lineStyle} ${t.textMain} font-bold border-b-[1.5px]`} style={`font-size: ${12 * scale * fc.subject.scale}px; color: ${fc.subject.color}; ${advLineStyle}`}><span class="line-clamp-2 wrap-break-word text-wrap">{label.subject || ''}&nbsp;</span></span>
      </div>
      <!-- Năm Học -->
      <div class="absolute flex items-end w-[85%] leading-tight" style={`left: ${fc.year.x}%; top: ${fc.year.y}%; text-align: ${$ui.customTheme.textAlign};`}>
        <span class={`mr-1 shrink-0 ${t.labelColor}`} style={`font-size: ${11 * scale * fc.year.scale}px; ${customLabelStyle}`}>Năm học:</span>
        <span class={`flex-1 px-1 pb-px tracking-wide ${t.lineStyle} ${t.textMain} font-bold border-b-[1.5px]`} style={`font-size: ${12 * scale * fc.year.scale}px; color: ${fc.year.color}; ${advLineStyle}`}><span class="line-clamp-1 wrap-break-word">{label.school_year || ''}&nbsp;</span></span>
      </div>
    </div>
  {:else}
    <div class={`w-[98%] h-[82%] relative z-10 flex flex-col justify-center ${t.innerBase} rounded-[10px]`} style={customInnerStyle}>
      <div class="flex items-end w-full leading-tight mb-[3px]">
        <span class={`mr-1 shrink-0 ${t.labelColor}`} style={`font-size: ${11 * scale}px; ${customLabelStyle}`}>Trường:</span>
        <span class={`flex-1 tracking-wide px-1 pb-px ${t.lineStyle} ${t.textMain} min-w-0 border-b`} style={`font-size: ${12 * scale}px; ${customValueStyle}`}><span class="line-clamp-1 wrap-break-word truncate">{label.school_name || ''}&nbsp;</span></span>
      </div>
      <div class="flex items-end w-full leading-tight mb-[3px]">
        <span class={`mr-1 shrink-0 ${t.labelColor}`} style={`font-size: ${11 * scale}px; ${customLabelStyle}`}>Lớp:</span>
        <span class={`flex-1 px-1 pb-px ${t.lineStyle} ${t.textMain} min-w-0 border-b`} style={`font-size: ${12 * scale}px; ${customValueStyle}`}><span class="line-clamp-1 wrap-break-word truncate">{label.class_name || ''}&nbsp;</span></span>
      </div>
      <div class="flex items-end w-full leading-tight mb-[3px]">
        <span class={`mr-1 shrink-0 ${t.labelColor}`} style={`font-size: ${11 * scale}px; ${customLabelStyle}`}>Họ tên:</span>
        <span class={`flex-1 tracking-tight px-1 pb-px ${t.lineStyle} ${template !== 'handwriting' ? 'font-bold' : ''} ${t.textMain} border-b`} style={`font-size: ${15 * scale}px; ${customValueStyle}`}><span class="line-clamp-1 wrap-break-word truncate text-wrap">{label.full_name || ''}&nbsp;</span></span>
      </div>
      <div class="flex items-end w-full leading-tight mb-[3px]">
        <span class={`mr-1 shrink-0 ${t.labelColor}`} style={`font-size: ${11 * scale}px; ${customLabelStyle}`}>Môn:</span>
        <span class={`flex-1 px-1 pb-px tracking-wide ${t.lineStyle} ${t.textMain} border-b`} style={`font-size: ${12 * scale}px; ${customValueStyle}`}><span class="line-clamp-1 wrap-break-word truncate text-wrap">{label.subject || ''}&nbsp;</span></span>
      </div>
      <div class="flex items-end w-full leading-tight mb-[3px]">
        <span class={`mr-1 shrink-0 ${t.labelColor}`} style={`font-size: ${11 * scale}px; ${customLabelStyle}`}>Năm:</span>
        <span class={`flex-1 px-1 pb-px tracking-wide ${t.lineStyle} ${t.textMain} border-b`} style={`font-size: ${12 * scale}px; ${customValueStyle}`}><span class="line-clamp-1 wrap-break-word truncate">{label.school_year || ''}&nbsp;</span></span>
      </div>
    </div>
  {/if}
</div>
