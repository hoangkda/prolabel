<script lang="ts">
  import LabelItem from './LabelItem.svelte';
  import { labels } from '$lib/stores/labelStore';
  import { ui } from '$lib/stores/uiStore';
  import { chunk } from '$lib/utils/chunk';
  
  const fontMap: Record<string, string> = {
    sans: "'Nunito', system-ui, sans-serif !important",
    serif: "'Merriweather', serif !important",
    handwriting: "'Caveat', cursive !important",
    roboto: "'Roboto', sans-serif !important",
    playfair: "'Playfair Display', serif !important",
    dancing: "'Dancing Script', cursive !important",
    oswald: "'Oswald', sans-serif !important",
    comic: "'Comic Sans MS', cursive !important"
  };

  let cols = $derived(parseInt($ui.layout.split('x')[0]) || 4);
  let rows = $derived(parseInt($ui.layout.split('x')[1]) || 4);
  let itemsPerPage = $derived(cols * rows);
</script>

<div class="flex-1 flex justify-center bg-gray-200 overflow-y-auto p-4 sm:p-8 min-h-0 print:p-0 print:bg-white print:overflow-visible">
  {#if $labels.length === 0}
    <div class="flex items-center justify-center h-full text-gray-400 no-print">
      <p>Chưa có dữ liệu nhãn vở. Hãy nhập thông tin bên trái.</p>
    </div>
  {:else}
    <div class="flex flex-col gap-8 w-[841.89px] print:w-auto shrink-0 transform origin-top max-w-full print:gap-0 print:m-0">
      {#each chunk($labels, itemsPerPage) as page, pageIndex}
        <!-- A4 Landscape Paper -->
        <div 
          class="a4-page relative print:shadow-none print:m-0" 
          id={`a4-page-${pageIndex}`} 
          style={`font-family: ${fontMap[$ui.font]}; display: grid; grid-template-columns: repeat(${cols}, 1fr); grid-template-rows: repeat(${rows}, 1fr);`}
        >
          <div class="absolute -top-8 left-0 text-sm font-medium text-gray-500 w-full text-center no-print">Trang {pageIndex + 1}</div>
          
          {#each page as label}
            <div class="w-full h-full p-[1px]">
              <LabelItem {label} template={$ui.template} />
            </div>
          {/each}
        </div>
      {/each}
    </div>
  {/if}
</div>

<style>
  .a4-page {
    width: 297mm; 
    height: 210mm;
    background-color: white;
    box-shadow: 0 10px 25px rgba(0,0,0,0.1);
    box-sizing: border-box;
    padding: 10mm; /* Viền bao an toàn */
    page-break-after: always;
  }
  
  @media print {
    @page {
      size: landscape A4;
      margin: 0; 
    }
    .a4-page {
      width: 297mm; 
      height: 210mm; 
      box-shadow: none !important;
      padding: 10mm;
      page-break-after: always;
    }
    .no-print {
      display: none !important;
    }
  }
</style>
