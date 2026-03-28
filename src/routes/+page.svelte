<script lang="ts">
  import { labels } from '$lib/stores/labelStore';
  import SingleInput from '$lib/components/Editor/SingleInput.svelte';
  import BulkInput from '$lib/components/Editor/BulkInput.svelte';
  import A4Preview from '$lib/components/Preview/A4Preview.svelte';
  import SettingsPanel from '$lib/components/Template/SettingsPanel.svelte';
  import { Download, Tag, LayoutTemplate } from 'lucide-svelte';

  let activeTab = $state<'bulk' | 'single'>('bulk');

  const handleExport = () => {
    // Kích hoạt tính năng Native Print của trình duyệt
    window.print();
  };
</script>

<svelte:head>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous">
  <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=Dancing+Script:wght@600&family=Merriweather:wght@400;700&family=Montserrat:wght@400;700&family=Nunito:wght@400;700&family=Oswald:wght@500;700&family=Playfair+Display:wght@500;700&family=Roboto:wght@400;700&display=swap" rel="stylesheet">
</svelte:head>

<div class="min-h-screen bg-gray-50 flex flex-col font-sans">
  <header class="bg-indigo-600 text-white shadow-md relative z-10 no-print">
    <div class="max-w-[1600px] mx-auto px-4 h-16 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <Tag size={24} />
        <h1 class="font-bold text-xl tracking-wide">Tạo Nhãn Vở A4</h1>
      </div>
      <div class="flex items-center gap-4">
        <button 
          onclick={handleExport}
          disabled={$labels.length === 0}
          class="bg-white text-indigo-700 hover:bg-indigo-50 font-bold px-4 py-2 rounded-md shadow flex items-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <span class="text-xl">🖨️</span> In A4 Trực Tiếp / Xuất PDF
        </button>
      </div>
    </div>
  </header>

  <main class="flex-1 flex flex-col lg:flex-row overflow-hidden max-w-[1600px] mx-auto w-full">
    <!-- Left Sidebar: Controls -->
    <aside class="w-full lg:w-[450px] bg-white border-r border-gray-200 flex flex-col h-[calc(100vh-64px)] overflow-y-auto no-print">
      <div class="p-6 flex flex-col w-full max-w-[450px]">
        
        <div class="flex flex-col gap-2 mb-6 shrink-0">
          <h2 class="text-sm font-bold text-gray-500 uppercase tracking-wider">Phương thức nhập</h2>
          <div class="flex bg-gray-100 p-1 rounded-lg">
            <button 
              class={`flex-1 py-1.5 text-sm font-medium rounded-md transition cursor-pointer ${activeTab === 'bulk' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-600 hover:text-gray-900'}`}
              onclick={() => activeTab = 'bulk'}
            >
              Dán nhiều dòng
            </button>
            <button 
              class={`flex-1 py-1.5 text-sm font-medium rounded-md transition cursor-pointer ${activeTab === 'single' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-600 hover:text-gray-900'}`}
              onclick={() => activeTab = 'single'}
            >
              Nhập thủ công
            </button>
          </div>
        </div>

        <div class="flex-1 flex flex-col min-h-[350px]">
          {#if activeTab === 'bulk'}
            <BulkInput />
          {:else}
            <SingleInput />
          {/if}
        </div>
        
        <SettingsPanel />
      </div>
    </aside>

    <!-- Right Area: Preview -->
    <section class="flex-1 bg-gray-100/80 overflow-y-auto h-[calc(100vh-64px)] p-4 md:p-8 relative print:h-auto print:overflow-visible print:bg-white print:p-0">
      <div class="max-w-max mx-auto flex flex-col h-full">
        <div class="flex justify-between items-end mb-6 no-print">
          <div>
            <h2 class="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <LayoutTemplate class="text-indigo-600" />
              Xem trước A4 (Khổ Ngang)
            </h2>
            <p class="text-gray-500 mt-1">Kích thước 297x210mm. Ảnh xem trước tỷ lệ chuẩn.</p>
          </div>
          
          <div class="text-sm px-3 py-1 bg-white border border-gray-200 rounded-full font-medium text-gray-600 shadow-sm flex items-center gap-2 max-h-8">
            <span class="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            Đồng bộ hóa
          </div>
        </div>

        <A4Preview />
      </div>
    </section>
  </main>
</div>
