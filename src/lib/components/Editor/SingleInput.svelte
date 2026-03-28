<script lang="ts">
  import { labels } from '$lib/stores/labelStore';
  import { PlusCircle, Trash2 } from 'lucide-svelte';
  
  let newName = $state('');
  let newSchool = $state('');
  let newClass = $state('');
  let newSubject = $state('');
  let newYear = $state('');

  const handleAdd = (e: Event) => {
    e.preventDefault();
    if (newName || newClass || newSubject || newYear || newSchool) {
      labels.addLabel({ 
        full_name: newName, 
        class_name: newClass,
        subject: newSubject, 
        school_year: newYear, 
        school_name: newSchool 
      });
      newName = '';
      newClass = '';
      newSubject = '';
    }
  };
</script>

<div class="flex flex-col gap-4">
  <form onsubmit={handleAdd} class="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col gap-3">
    <h3 class="font-semibold text-gray-800 text-sm">Nhập nhãn đơn lẻ</h3>
    <div class="flex flex-col gap-2">
      <input type="text" bind:value={newName} placeholder="Họ và tên (VD: Nguyễn Văn A)" class="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      <input type="text" bind:value={newClass} placeholder="Lớp (VD: 10A1, 12 Lý)" class="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      <input type="text" bind:value={newSchool} placeholder="Trường (VD: THPT Chuyên)" class="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      <div class="grid grid-cols-2 gap-2">
        <input type="text" bind:value={newSubject} placeholder="Môn học" class="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        <input type="text" bind:value={newYear} placeholder="Năm học" class="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>
      <button type="submit" class="bg-indigo-600 text-white font-bold py-2 px-4 rounded-md hover:bg-indigo-700 transition flex items-center justify-center gap-2 cursor-pointer mt-1">
        <PlusCircle size={18} /> Thêm vào danh sách
      </button>
    </div>
  </form>

  {#if $labels.length > 0}
    <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col shrink-0">
      <div class="p-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
        <span class="text-xs font-bold text-gray-500 uppercase">Đã thêm ({$labels.length})</span>
        <button onclick={() => labels.clear()} class="text-xs text-red-600 hover:text-red-800 font-bold px-2 py-1 flex items-center gap-1 rounded hover:bg-red-50 transition cursor-pointer">
          <Trash2 size={14} /> Xóa hết
        </button>
      </div>
      <div class="max-h-[300px] overflow-y-auto p-2 flex flex-col gap-2">
        {#each $labels as label}
          <div class="flex items-center justify-between p-2 rounded border border-gray-100 bg-gray-50/50 group">
            <div class="flex flex-col flex-1 min-w-0">
              <span class="font-bold text-xs text-indigo-900 truncate">{label.full_name || 'Chưa nhập tên'}</span>
              <span class="text-[10px] text-gray-500 truncate">{label.class_name ? 'Lớp ' + label.class_name + ' • ' : ''}{label.subject} • {label.school_year}</span>
            </div>
            <button onclick={() => labels.removeLabel(label.id)} class="text-gray-300 hover:text-red-500 p-1 rounded-md transition ml-2 shrink-0 cursor-pointer">
              <Trash2 size={16} />
            </button>
          </div>
        {/each}
      </div>
    </div>
  {/if}
</div>
