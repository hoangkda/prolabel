<script lang="ts">
  import { ui } from '$lib/stores/uiStore';
  import { Palette, Type, ImagePlus, X, SlidersHorizontal, Shapes, MousePointerSquareDashed, Layers, Download, Upload, Grid3X3, AlignLeft, AlignCenter, AlignRight, Sun, Ghost, Box } from 'lucide-svelte';
  
  const templates = [
    { id: 'default', name: 'Truyền thống', color: 'bg-indigo-600' },
    { id: 'minimal', name: 'Tối giản', color: 'bg-gray-800' },
    { id: 'galaxy', name: 'Ngân hà', color: 'bg-purple-600' },
    { id: 'cute', name: 'Kẹo ngọt', color: 'bg-pink-400' },
    { id: 'custom', name: 'Tự Thiết Kế', color: 'bg-gradient-to-r from-teal-400 to-blue-500' }
  ];

  const fonts = [
    { id: 'sans', name: 'Chữ In (Nunito)' },
    { id: 'roboto', name: 'Báo Chí (Roboto)' },
    { id: 'serif', name: 'Có Chân (Merriweather)' },
    { id: 'playfair', name: 'Cổ Điển (Playfair)' },
    { id: 'handwriting', name: 'Viết Tay (Caveat)' },
    { id: 'dancing', name: 'Kiểu Cách (Dancing Script)' },
    { id: 'oswald', name: 'Form Dài (Oswald)' },
    { id: 'comic', name: 'Ngộ Nghĩnh' }
  ];

  const shapes = [
    { id: 'rounded', name: 'Bo góc (Chuẩn)' },
    { id: 'rectangle', name: 'Vuông vắn' },
    { id: 'oval', name: 'Hình Oval (Elip)' },
    { id: 'hexagon', name: 'Lục giác (Tổ Ong)' }
  ];

  const layouts = [
    { id: '2x4', name: '2x4 (8 Tem Lớn)' },
    { id: '3x4', name: '3x4 (12 Tem Vừa)' },
    { id: '4x4', name: '4x4 (16 Tem Chuẩn)' },
    { id: '4x5', name: '4x5 (20 Tem Nhỏ)' },
    { id: '5x5', name: '5x5 (25 Tem Mini)' }
  ];

  const handleCustomImageUpload = (e: Event) => {
    const input = e.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = (ev) => {
      $ui.customImage = ev.target?.result as string;
      if($ui.template !== 'custom') $ui.template = 'default';
    };
    reader.readAsDataURL(file);
    input.value = '';
  };

  const handleAddSticker = (e: Event) => {
    const input = e.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = (ev) => {
      $ui.stickers = [...$ui.stickers, {
        id: Math.random().toString(36).substr(2, 9),
        dataUrl: ev.target?.result as string,
        x: 10, y: 10, w: 20, h: 20, opacity: 100
      }];
    };
    reader.readAsDataURL(file);
    input.value = '';
  };

  const removeSticker = (id: string) => {
    $ui.stickers = $ui.stickers.filter(s => s.id !== id);
  };

  const handleExportTemplate = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify($ui));
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = `nhan-vo-template-${new Date().getTime()}.nhanvo`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleImportTemplate = (e: Event) => {
    const input = e.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsedUI = JSON.parse(ev.target?.result as string);
        if(parsedUI && typeof parsedUI === 'object') {
          $ui = { ...$ui, ...parsedUI }; 
        }
      } catch(err) {
        alert("File Mẫu (.nhanvo) không hợp lệ hoặc bị lỗi!");
      }
    };
    reader.readAsText(file);
    input.value = '';
  };
</script>

<div class="flex flex-col gap-4 bg-white p-4 rounded-xl border border-gray-200 shadow-sm mt-4 shrink-0 overflow-y-auto w-80 max-h-[85vh]">
  
  <div class="flex items-center justify-between mb-1">
    <div class="flex items-center gap-2">
      <Palette size={18} class="text-indigo-600" />
      <h3 class="font-semibold text-gray-800">Cấu Hình Nhãn Vở</h3>
    </div>
  </div>

  <div class="flex items-center gap-2 border-b border-gray-100 pb-3">
    <button onclick={handleExportTemplate} class="flex-1 flex items-center justify-center gap-1.5 p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-bold rounded border border-blue-200 transition-colors">
      <Download size={13}/> Lưu Mẫu Lại
    </button>
    <label class="flex-1 flex items-center justify-center gap-1.5 p-1.5 bg-green-50 hover:bg-green-100 text-green-700 text-[11px] font-bold rounded border border-green-200 transition-colors cursor-pointer">
      <Upload size={13}/> Tải File Mẫu
      <input type="file" accept=".nhanvo,.json" onchange={handleImportTemplate} class="hidden" />
    </label>
  </div>

  <div class="flex flex-col gap-4">
    <!-- LAYOUT & SHAPE -->
    <div class="grid grid-cols-2 gap-3 border-b border-gray-100 pb-3">
      <div class="flex flex-col gap-1">
        <label class="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1"><Grid3X3 size={12}/> Khổ In</label>
        <select bind:value={$ui.layout} class="w-full p-1.5 text-[11px] border border-gray-300 rounded bg-white">
          {#each layouts as l} <option value={l.id}>{l.name}</option> {/each}
        </select>
      </div>
      <div class="flex flex-col gap-1">
        <label class="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1"><Shapes size={12}/> Khối Thẻ</label>
        <select bind:value={$ui.shape} class="w-full p-1.5 text-[11px] border border-gray-300 rounded bg-white">
          {#each shapes as s} <option value={s.id}>{s.name}</option> {/each}
        </select>
      </div>
    </div>

    <!-- TEMPLATE SELECTION -->
    <div class="flex flex-col gap-1.5 border-b border-gray-100 pb-3">
      <label class="text-xs font-bold text-gray-500 uppercase">Mẫu Vỏ Nhãn</label>
      <div class="grid grid-cols-2 gap-2">
        {#each templates as t}
          <button 
            class={`relative flex items-center justify-center p-2 rounded border transition cursor-pointer overflow-hidden ${$ui.template === t.id ? 'border-indigo-600 shadow-sm ring-1 ring-indigo-600 bg-indigo-50/50' : 'border-gray-200 hover:border-indigo-300 bg-white'}`}
            onclick={() => $ui.template = t.id}
          >
            <div class={`absolute left-0 top-0 bottom-0 w-2 ${t.color}`}></div>
            <span class="text-xs font-medium ml-2 text-gray-700">{t.name}</span>
          </button>
        {/each}
      </div>

      <!-- SUPER THEME STUDIO (V10) - LUÔN HIỆN ĐỂ TÙY CHỈNH NÂNG CAO -->
      <div class="flex flex-col gap-3 p-3 bg-gradient-to-b from-teal-50 to-white rounded-lg border border-teal-200 mt-2 shadow-inner animate-in fade-in slide-in-from-top-2">
        <label class="text-[11px] font-black text-teal-900 uppercase flex items-center gap-1.5 border-b border-teal-200 pb-2 mb-1">
          <SlidersHorizontal size={14}/> Thiết kế nâng cao V11
        </label>
        
        <!-- GRADIENT & BACKGROUND -->
        <div class="flex flex-col gap-2 p-2 bg-white rounded border border-teal-100 shadow-sm">
           <div class="flex items-center justify-between"><span class="text-[10px] font-bold text-gray-600 uppercase">Phối màu nền độc bản:</span></div>
           <div class="grid grid-cols-2 gap-2">
             <input type="color" bind:value={$ui.customTheme.bgColor} class="w-full h-6 rounded cursor-pointer border shadow-sm" />
             <input type="color" bind:value={$ui.customTheme.bgColor2} class="w-full h-6 rounded cursor-pointer border shadow-sm" />
           </div>
           <div class="flex flex-col gap-1 mt-1">
             <div class="flex justify-between text-[10px] font-bold text-gray-500"><span>Trong suốt:</span><span>{$ui.customTheme.bgOpacity}%</span></div>
             <input type="range" min="0" max="100" bind:value={$ui.customTheme.bgOpacity} class="w-full accent-teal-600 h-1.5 bg-gray-200 rounded-lg" />
           </div>
           <div class="flex flex-col gap-1 mt-1">
             <div class="flex justify-between text-[10px] font-bold text-gray-500"><span>Nhòe (Glass):</span><span>{$ui.customTheme.bgBlur}px</span></div>
             <input type="range" min="0" max="20" bind:value={$ui.customTheme.bgBlur} class="w-full accent-teal-600 h-1.5 bg-gray-200 rounded-lg" />
           </div>
        </div>

        <!-- BORDER & RADIUS -->
        <div class="flex flex-col gap-2 p-2 bg-white rounded border border-teal-100 shadow-sm">
           <span class="text-[10px] font-bold text-gray-600 uppercase border-b pb-1">Khung viền & Đổ bóng:</span>
           <div class="flex items-center gap-2">
             <span class="text-[10px] w-12 text-gray-400">Màu viền:</span>
             <input type="color" bind:value={$ui.customTheme.borderColor} class="flex-1 h-5 rounded border p-0 cursor-pointer" />
           </div>
           <div class="grid grid-cols-2 gap-2 mt-1">
              <div class="flex flex-col gap-1">
                 <span class="text-[9px] font-bold text-gray-400">Dày: {$ui.customTheme.borderWidth}px</span>
                 <input type="range" min="0" max="10" bind:value={$ui.customTheme.borderWidth} class="w-full accent-gray-500" />
              </div>
              <div class="flex flex-col gap-1">
                 <span class="text-[9px] font-bold text-gray-400">Bo: {$ui.customTheme.borderRadius}px</span>
                 <input type="range" min="0" max="80" bind:value={$ui.customTheme.borderRadius} class="w-full accent-gray-500" />
              </div>
           </div>
           <div class="flex flex-col gap-1 mt-1">
             <div class="flex justify-between text-[10px] font-bold text-gray-500"><span>Đậm bóng đổ:</span><span>{$ui.customTheme.boxShadow}%</span></div>
             <input type="range" min="0" max="100" bind:value={$ui.customTheme.boxShadow} class="w-full accent-indigo-400" />
           </div>
        </div>

        <!-- CONTENT LAYOUT -->
        <div class="flex flex-col gap-2 p-2 bg-white rounded border border-teal-100 shadow-sm">
           <span class="text-[10px] font-bold text-gray-600 uppercase border-b pb-1">Cân chỉnh nội dung:</span>
           <div class="flex flex-col gap-1">
              <span class="text-[9px] font-bold text-gray-400">Lề trong: {$ui.customTheme.innerPadding}px</span>
              <input type="range" min="0" max="40" bind:value={$ui.customTheme.innerPadding} class="w-full accent-indigo-600" />
           </div>
           <div class="flex items-center justify-between mt-1">
              <span class="text-[10px] font-bold text-gray-500">Căn lề:</span>
              <div class="flex bg-gray-100 rounded p-0.5">
                <button onclick={() => $ui.customTheme.textAlign = 'left'} class={`p-1 rounded ${$ui.customTheme.textAlign === 'left' ? 'bg-white shadow text-teal-600' : 'text-gray-400'}`}><AlignLeft size={14}/></button>
                <button onclick={() => $ui.customTheme.textAlign = 'center'} class={`p-1 rounded ${$ui.customTheme.textAlign === 'center' ? 'bg-white shadow text-teal-600' : 'text-gray-400'}`}><AlignCenter size={14}/></button>
                <button onclick={() => $ui.customTheme.textAlign = 'right'} class={`p-1 rounded ${$ui.customTheme.textAlign === 'right' ? 'bg-white shadow text-teal-600' : 'text-gray-400'}`}><AlignRight size={14}/></button>
              </div>
           </div>
        </div>

        {#if !$ui.isAdvancedMode}
          <div class="flex flex-col gap-2 p-2.5 bg-indigo-50/50 rounded-lg border border-indigo-100">
            <span class="text-[10px] font-extrabold text-indigo-800 uppercase border-b border-indigo-200 pb-1 flex justify-between">Chữ & Đường kẻ <Type size={12}/></span>
            <div class="grid grid-cols-2 gap-2 mt-1">
               <div class="flex flex-col gap-1"><span class="text-[9px] font-bold text-gray-500">Nhãn:</span><input type="color" bind:value={$ui.customTheme.labelColor} class="w-full h-5 rounded border-0" /></div>
               <div class="flex flex-col gap-1"><span class="text-[9px] font-bold text-gray-500">Người:</span><input type="color" bind:value={$ui.customTheme.valueColor} class="w-full h-5 rounded border-0" /></div>
            </div>
            <div class="flex flex-col gap-1 mt-1">
              <span class="text-[9px] font-bold text-gray-500 flex justify-between">Màu kẻ & Nét: <input type="color" bind:value={$ui.customTheme.lineColor} class="w-4 h-4 rounded border-0" /></span>
              <input type="range" min="0" max="6" step="0.5" bind:value={$ui.customTheme.lineThickness} class="w-full accent-gray-500" />
            </div>
            <div class="flex items-center gap-2 mt-1">
              <span class="text-[10px] font-bold text-gray-500">Kiểu kẻ:</span>
              <select bind:value={$ui.customTheme.lineStyle} class="flex-1 p-1 border bg-white text-[10px] rounded h-7">
                <option value="dotted">Chấm bi</option><option value="dashed">Đứt khúc</option><option value="solid">Kẻ liền</option><option value="none">Ẩn kẻ</option>
              </select>
            </div>
            <label class="flex items-center gap-2 mt-1 cursor-pointer">
              <input type="checkbox" bind:checked={$ui.customTheme.textShadow} class="w-3 h-3 h-3 accent-indigo-600" />
              <span class="text-[10px] font-bold text-indigo-700">Đổ bóng chữ đậm</span>
            </label>
          </div>
        {/if}
      </div>

      <div class="mt-2">
        <label class="text-[11px] font-bold text-gray-500 flex items-center gap-1 mb-1"><ImagePlus size={13}/> Ảnh Phông Nền (Background)</label>
        {#if $ui.customImage}
          <div class="flex items-center justify-between bg-gray-50 p-2 rounded border border-gray-200"><img src={$ui.customImage} alt="Cover" class="w-8 h-8 object-cover rounded shadow-sm" /><button onclick={() => $ui.customImage = null} class="p-1 text-red-500 hover:bg-red-50 rounded-full transition-colors"><X size={14}/></button></div>
        {:else}
          <div class="relative group">
            <input type="file" accept="image/png, image/jpeg" onchange={handleCustomImageUpload} class="absolute inset-0 opacity-0 cursor-pointer z-10" />
            <div class="w-full py-2 px-3 border-2 border-dashed border-gray-200 rounded-lg text-center text-[11px] text-gray-400 group-hover:border-indigo-300 group-hover:text-indigo-500 transition-all flex items-center justify-center gap-2">
               <Upload size={12}/> Tải ảnh nền
            </div>
          </div>
        {/if}
      </div>
    </div>

    <!-- FONT CONFIG -->
    <div class="flex flex-col gap-1.5 border-b border-gray-100 pb-3">
      <label class="text-xs font-bold text-gray-500 uppercase flex items-center gap-1"><Type size={14} /> Kiểu Chữ & Hệ Số Scale</label>
      <div class="flex gap-2">
        <select bind:value={$ui.font} class="flex-1 p-2 text-sm border text-gray-700 border-gray-300 rounded bg-white">
          {#each fonts as f} <option value={f.id}>{f.name}</option> {/each}
        </select>
        <select bind:value={$ui.fontSizeScale} class="w-16 p-2 text-sm border text-gray-700 border-gray-300 rounded bg-white">
          <option value={0.8}>Nhỏ</option><option value={1}>Vừa</option><option value={1.3}>To</option>
        </select>
      </div>
    </div>

    <!-- STUDIO ADVANCED -->
    <div class="flex flex-col gap-2 mt-2">
       <button 
         onclick={() => $ui.isAdvancedMode = !$ui.isAdvancedMode}
         class={`flex items-center justify-between p-2.5 rounded-xl font-bold text-xs transition-all border ${$ui.isAdvancedMode ? 'bg-indigo-600 text-white border-indigo-700 shadow-xl' : 'bg-white text-gray-700 border-gray-300 hover:border-indigo-400 shadow-sm'}`}
       >
         <div class="flex items-center gap-2"><MousePointerSquareDashed size={18}/> Studio Bố Cục Tự Do</div>
         <div class={`w-8 h-4 rounded-full relative transition-colors ${$ui.isAdvancedMode ? 'bg-indigo-400' : 'bg-gray-300'}`}>
            <div class={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all ${$ui.isAdvancedMode ? 'right-0.5' : 'left-0.5'}`}></div>
         </div>
       </button>

       {#if $ui.isAdvancedMode}
         <div class="flex flex-col gap-4 p-3 bg-indigo-50/70 rounded-xl border border-indigo-100 shadow-inner animate-in zoom-in duration-300">
           
           <div class="flex flex-col gap-2 border-b border-indigo-200 pb-3">
             <label class="text-[11px] font-bold text-indigo-800 flex items-center gap-1"><Layers size={13}/> Đa Lớp Sticker</label>
             <input type="file" accept="image/png, image/jpeg" onchange={handleAddSticker} class="w-full text-[10px] text-gray-600 file:py-1 file:px-2 file:rounded file:border-0 file:font-bold file:bg-white file:text-indigo-600 cursor-pointer shadow-sm"/>
             
             <div class="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
               {#each $ui.stickers as s, i}
                 <div class="flex flex-col gap-1 p-2 bg-white rounded-lg border border-gray-200 shadow-sm relative">
                   <button onclick={() => removeSticker(s.id)} class="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-0.5 shadow hover:bg-red-600 z-10 transition-transform hover:scale-110"><X size={10}/></button>
                   <div class="flex items-center gap-2 border-b pb-1 mb-1"><img src={s.dataUrl} class="w-6 h-6 object-contain" alt="s"/><span class="text-[10px] font-black text-gray-400 uppercase tracking-tighter">Lớp #{i+1}</span></div>
                   <div class="grid grid-cols-2 gap-x-2 gap-y-1">
                      <div class="flex items-center gap-1 text-[10px]"><span class="w-3 text-gray-400">X:</span><input type="range" min="0" max="100" bind:value={s.x} class="flex-1 accent-indigo-500"/></div>
                      <div class="flex items-center gap-1 text-[10px]"><span class="w-3 text-gray-400">Y:</span><input type="range" min="0" max="100" bind:value={s.y} class="flex-1 accent-indigo-500"/></div>
                      <div class="flex items-center gap-1 text-[10px]"><span class="w-3 text-gray-400">S:</span><input type="range" min="5" max="100" bind:value={s.w} class="flex-1 accent-indigo-500"/></div>
                      <div class="flex items-center gap-1 text-[10px]"><span class="w-3 text-gray-400">O:</span><input type="range" min="0" max="100" bind:value={s.opacity} class="flex-1 accent-indigo-500"/></div>
                   </div>
                 </div>
               {/each}
             </div>
           </div>

           <div class="flex flex-col gap-2">
             <label class="text-[11px] font-black text-indigo-900 flex items-center gap-1 uppercase tracking-wider mb-1"><SlidersHorizontal size={14}/> Sửa Slider Tọa Độ (5 Trường)</label>
             <div class="flex flex-col gap-3 max-h-[400px] overflow-y-auto pr-1">
                <!-- SỬA LỖI SLIDER BẰNG BINDING TRỰC TIẾP -->
                {#each (Object.keys($ui.fieldsConfig) as Array<keyof typeof $ui.fieldsConfig>) as key}
                 <div class="flex flex-col gap-2 bg-white p-3 border border-indigo-100 rounded-xl shadow-sm hover:border-indigo-400 transition-colors">
                   <div class="flex items-center justify-between border-b border-gray-100 pb-2">
                     <span class="text-[11px] font-black text-gray-700 uppercase flex items-center gap-1.5">
                       <div class="w-2.5 h-2.5 rounded-full border border-gray-200" style={`background-color: ${$ui.fieldsConfig[key].color};`}></div>
                       {key === 'school' ? 'Trường Học' : key === 'name' ? 'Tên Học Sinh' : key === 'class' ? 'Lớp / Khấu' : key === 'subject' ? 'Môn Học' : 'Năm Học'}
                     </span>
                     <input type="color" bind:value={$ui.fieldsConfig[key].color} class="w-6 h-6 rounded-full cursor-pointer border-0 p-0 shadow-sm" />
                   </div>
                   
                   <div class="grid grid-cols-1 gap-2 mt-1">
                     <div class="flex items-center gap-2 text-[10px] bg-slate-50 p-1.5 rounded-lg border border-slate-100">
                       <span class="w-8 font-black text-slate-400 text-[9px] uppercase">Dọc (Y):</span>
                       <input type="range" min="0" max="100" bind:value={$ui.fieldsConfig[key].y} class="flex-1 accent-indigo-600"/>
                       <span class="w-8 text-right font-mono text-[10px] font-bold text-slate-700">{$ui.fieldsConfig[key].y}%</span>
                     </div>
                     <div class="flex items-center gap-2 text-[10px] bg-slate-50 p-1.5 rounded-lg border border-slate-100">
                       <span class="text-[9px] uppercase font-black text-slate-400 w-8">Ngang(X):</span>
                       <input type="range" min="0" max="100" bind:value={$ui.fieldsConfig[key].x} class="flex-1 accent-indigo-600"/>
                       <span class="w-8 text-right font-mono text-[10px] font-bold text-slate-700">{$ui.fieldsConfig[key].x}%</span>
                     </div>
                     <div class="flex items-center gap-2 text-[10px] bg-indigo-600 p-1.5 rounded-lg border border-indigo-700 shadow-sm">
                       <span class="w-8 font-black text-indigo-200 text-[9px] uppercase">Cỡ:</span>
                       <input type="range" min="0.3" max="4" step="0.1" bind:value={$ui.fieldsConfig[key].scale} class="flex-1 accent-white" />
                       <span class="w-8 text-right font-mono text-[10px] font-bold text-white">{$ui.fieldsConfig[key].scale}x</span>
                     </div>
                   </div>
                 </div>
               {/each}
             </div>
           </div>

         </div>
       {/if}
    </div>

  </div>
</div>
