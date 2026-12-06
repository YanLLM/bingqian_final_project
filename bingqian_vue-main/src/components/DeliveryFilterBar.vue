<template>
  <section class="filter-bar">
    <div class="filter-controls">
      <input
        type="text"
        class="search-input"
        placeholder="Search client or project..."
        :value="searchQuery"
        @input="$emit('update:searchQuery', $event.target.value)"
      />

      <select
        class="filter-select"
        :value="selectedStatus"
        @change="$emit('update:selectedStatus', $event.target.value)"
      >
        <option value="ALL">All Statuses</option>
        <option value="On Track">On Track</option>
        <option value="At Risk">At Risk</option>
        <option value="Completed">Completed</option>
      </select>

      <select
        class="filter-select"
        :value="selectedRegion"
        @change="$emit('update:selectedRegion', $event.target.value)"
      >
        <option value="ALL">All Regions</option>
        <option v-for="region in regions" :key="region" :value="region">
          {{ region }}
        </option>
      </select>
    </div>

    <button class="add-btn" @click="$emit('open-add-modal')">
      + Add Delivery
    </button>
  </section>
</template>

<script>
export default {
  name: 'DeliveryFilterBar',
  props: {
    searchQuery: { type: String, default: '' },
    selectedStatus: { type: String, default: 'ALL' },
    selectedRegion: { type: String, default: 'ALL' },
    regions: { type: Array, default: () => [] }
  },
  emits: [
    'update:searchQuery',
    'update:selectedStatus',
    'update:selectedRegion',
    'open-add-modal'
  ]
};
</script>

<style scoped>
.filter-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}
.filter-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  flex: 1;
}
.search-input,
.filter-select {
  padding: 10px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 14px;
  background: #ffffff;
}
.search-input {
  min-width: 220px;
  flex: 1;
  max-width: 320px;
}
.add-btn {
  background: #2563eb;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  padding: 10px 18px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}
.add-btn:hover {
  background: #1d4ed8;
}
</style>