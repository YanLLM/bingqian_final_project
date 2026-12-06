<template>
  <div id="app">
    <header class="top-nav">
      <div>
        <h1>Enterprise Delivery Dashboard</h1>
        <p class="subtitle">Real-time Client Implementation & SLA Tracker</p>
      </div>
      <button class="refresh-btn" @click="fetchDeliveries" :disabled="isLoading">
        {{ isLoading ? 'Syncing...' : 'Refresh Data' }}
      </button>
    </header>

    <main class="container">
      <!-- 错误提示条 -->
      <div v-if="errorMessage" class="error-banner">
        <span>{{ errorMessage }}</span>
        <button class="retry-btn" @click="fetchDeliveries">Retry</button>
      </div>

      <!-- Loading 提示（应对 Render 冷启动） -->
      <div v-if="isLoading" class="loading-box">
        <div class="spinner"></div>
        <p>Loading enterprise accounts... (Render free tier may take 20–30s to wake up)</p>
      </div>

      <!-- 主内容区 -->
      <template v-else>
        <KpiSummaryBar :deliveries="deliveries" />

        <DeliveryFilterBar
          v-model:searchQuery="searchQuery"
          v-model:selectedStatus="selectedStatus"
          v-model:selectedRegion="selectedRegion"
          :regions="availableRegions"
          @open-add-modal="showAddModal = true"
        />

        <section v-if="filteredDeliveries.length" class="card-grid">
          <DeliveryCard
            v-for="item in filteredDeliveries"
            :key="item._id"
            :delivery="item"
            @advance-progress="handleAdvanceProgress"
            @toggle-sla="handleToggleSla"
            @delete-delivery="handleDeleteDelivery"
          />
        </section>

        <div v-else class="empty-state">
          No delivery projects match your current filters.
        </div>
      </template>
    </main>

    <AddDeliveryModal
      v-if="showAddModal"
      @close="showAddModal = false"
      @submit-delivery="handleAddDelivery"
    />
  </div>
</template>

<script>
import KpiSummaryBar from './components/KpiSummaryBar.vue';
import DeliveryFilterBar from './components/DeliveryFilterBar.vue';
import DeliveryCard from './components/DeliveryCard.vue';
import AddDeliveryModal from './components/AddDeliveryModal.vue';

const API_BASE = 'https://bingqian-express.onrender.com';

export default {
  name: 'App',
  components: {
    KpiSummaryBar,
    DeliveryFilterBar,
    DeliveryCard,
    AddDeliveryModal
  },
  data() {
    return {
      deliveries: [],
      isLoading: false,
      errorMessage: '',
      searchQuery: '',
      selectedStatus: 'ALL',
      selectedRegion: 'ALL',
      showAddModal: false
    };
  },
  computed: {
    availableRegions() {
      const set = new Set(
        this.deliveries.map(d => d.owner?.region).filter(Boolean)
      );
      return Array.from(set);
    },
    filteredDeliveries() {
      return this.deliveries.filter(item => {
        const matchesStatus =
          this.selectedStatus === 'ALL' || item.status === this.selectedStatus;
        const matchesRegion =
          this.selectedRegion === 'ALL' || item.owner?.region === this.selectedRegion;
        const q = this.searchQuery.toLowerCase();
        const matchesSearch =
          !q ||
          (item.clientName && item.clientName.toLowerCase().includes(q)) ||
          (item.projectName && item.projectName.toLowerCase().includes(q));
        return matchesStatus && matchesRegion && matchesSearch;
      });
    }
  },
  created() {
    this.fetchDeliveries();
  },
  methods: {
    async fetchDeliveries() {
      this.isLoading = true;
      this.errorMessage = '';
      try {
        const res = await fetch(`${API_BASE}/api`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        this.deliveries = await res.json();
      } catch (err) {
        this.errorMessage = `Failed to load data from server: ${err.message}`;
      } finally {
        this.isLoading = false;
      }
    },
    async handleAddDelivery(payload) {
      try {
        const res = await fetch(`${API_BASE}/api/deliveries`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('Failed to create delivery');
        this.showAddModal = false;
        await this.fetchDeliveries();
      } catch (err) {
        this.errorMessage = err.message;
      }
    },
    async handleAdvanceProgress(delivery) {
      const nextProgress = Math.min(100, (delivery.progress || 0) + 10);
      try {
        const res = await fetch(`${API_BASE}/api/deliveries/${delivery._id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ progress: nextProgress })
        });
        if (!res.ok) throw new Error('Failed to update progress');
        await this.fetchDeliveries();
      } catch (err) {
        this.errorMessage = err.message;
      }
    },
    async handleToggleSla(delivery) {
      try {
        const res = await fetch(`${API_BASE}/api/deliveries/${delivery._id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slaCompliant: !delivery.slaCompliant })
        });
        if (!res.ok) throw new Error('Failed to update SLA');
        await this.fetchDeliveries();
      } catch (err) {
        this.errorMessage = err.message;
      }
    },
    async handleDeleteDelivery(id) {
      try {
        const res = await fetch(`${API_BASE}/api/deliveries/${id}`, {
          method: 'DELETE'
        });
        if (!res.ok) throw new Error('Failed to delete delivery');
        await this.fetchDeliveries();
      } catch (err) {
        this.errorMessage = err.message;
      }
    }
  }
};
</script>

<style>
* {
  box-sizing: border-box;
}
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #f8fafc;
  color: #0f172a;
}
.top-nav {
  background: #0f172a;
  color: #ffffff;
  padding: 20px 32px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.top-nav h1 {
  margin: 0;
  font-size: 22px;
}
.subtitle {
  margin: 4px 0 0;
  font-size: 13px;
  color: #94a3b8;
}
.refresh-btn {
  background: #334155;
  color: #ffffff;
  border: 1px solid #475569;
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
}
.container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 24px 20px 48px;
}
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
}
.error-banner {
  background: #fef2f2;
  border: 1px solid #fca5a5;
  color: #991b1b;
  padding: 14px 18px;
  border-radius: 8px;
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.retry-btn {
  background: #dc2626;
  color: #ffffff;
  border: none;
  padding: 6px 14px;
  border-radius: 6px;
  cursor: pointer;
}
.loading-box {
  text-align: center;
  padding: 60px 20px;
  color: #475569;
}
.spinner {
  width: 36px;
  height: 36px;
  border: 4px solid #e2e8f0;
  border-top-color: #2563eb;
  border-radius: 50%;
  margin: 0 auto 14px;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
.empty-state {
  text-align: center;
  padding: 48px;
  color: #64748b;
  background: #ffffff;
  border-radius: 10px;
  border: 1px dashed #cbd5e1;
}
</style>