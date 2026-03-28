<script lang="ts">
  import { labels } from '$lib/stores/labelStore';
  import { parseBulk } from '$lib/services/parseService';
  import { CopyPlus, RefreshCw } from 'lucide-svelte';
  
  let rawText = $state('');

  // Auto-parse when rawText changes
  $effect(() => {
    if (rawText.trim()) {
      const parsed = parseBulk(rawText);
      labels.set(parsed.map(l => ({ ...l, id: crypto.randomUUID() })));
    } else {
      labels.clear();
    }
  });

  const loadSample = () => {
    rawText = `Nguyễn Văn A, 10A1, Toán học, 2024-2025, THCS Cầu Giấy\nTrần Thị B, 11 Lý, Ngữ Văn, 2024-2025, THCS Cầu Giấy\nLê Hoàng C, 12 Tin, Tiếng Anh, 2024-2025, THCS Cầu Giấy\nPhạm Lê D, 10 Anh 1, Vật Lý, 2024-2025, THCS Cầu Giấy\nNgô Văn E, 11A2, Hóa học, 2024-2025, THCS Cầu Giấy\nĐào Thị F, 12A3, Sinh học, 2024-2025, THCS Cầu Giấy`;
  };
</script>

<div class="flex flex-col gap-4 bg-white p-4 rounded-xl border border-gray-200 shadow-sm h-full max-h-screen">
  <div class="flex justify-between items-center">
    <div>
      <h3 class="font-semibold text-gray-800">Dán hàng loạt</h3>
      <p class="text-[10px] text-gray-500 mt-1 font-bold uppercase tracking-tight">Định dạng mới: Tên, Lớp, Môn, Năm, Trường</p>
    </div>
    <button onclick={loadSample} class="text-xs text-indigo-600 hover:text-indigo-800 font-bold px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 transition flex items-center gap-1 cursor-pointer border border-indigo-200">
      <CopyPlus size={14} /> Dữ liệu mẫu
    </button>
  </div>
  
  <textarea 
    bind:value={rawText} 
    placeholder="Nguyen Van A, 10A1, Toan, 2024-2025, THPT Chuyen&#10;Tran Thi B, 11 Ly, Ngu Van, 2024-2025, THPT Chuyen" 
    class="w-full flex-1 min-h-[300px] p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm resize-none"
  ></textarea>

  <div class="flex justify-between items-center text-sm mt-auto pt-2">
    <span class="text-gray-400 text-xs flex items-center gap-1"><RefreshCw size={12} class="animate-spin-slow" /> Tự động cập nhật</span>
    <span class="font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full text-[11px] border border-indigo-100">Đã nhận {$labels.length} nhãn vở</span>
  </div>
</div>
