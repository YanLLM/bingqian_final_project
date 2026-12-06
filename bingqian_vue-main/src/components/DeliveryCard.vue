<template>
  <article class="delivery-card">
    <div class="card-header">
      <div>
        <h3 class="client-name">{{ delivery.clientName }}</h3>
        <p class="project-name">{{ delivery.projectName }}</p>
      </div>
      <span class="status-badge" :class="statusClass">
        {{ delivery.status }}
      </span>
    </div>

    <div class="progress-section">
      <div class="progress-header">
        <span>Delivery Progress</span>
        <strong>{{ delivery.progress }}%</strong>
      </div>
      <div class="progress-track">
        <div
          class="progress-fill"
          :style="{ width: delivery.progress + '%', backgroundColor: progressColor }"
        ></div>
      </div>
    </div>

    <div class="meta-grid">
      <div>
        <span class="meta-label">Contract Value</span>
        <p class="meta-val">${{ (delivery.contractValue || 0).toLocaleString() }}</p>
      </div>
      <div>
        <span class="meta-label">SLA Status</span>
        <p class="meta-val" :class="delivery.slaCompliant ? 'sla-ok' : 'sla-breach'">
          {{ delivery.slaCompliant ? 'Compliant' : 'Breached' }}
        </p>
      </div>
      <div>
        <span class="meta-label">Owner / Region</span>
        <p class="meta-val">
          {{ delivery.owner?.name || 'Unassigned' }}
          ({{ delivery.owner?.region || 'N/A' }})
        </p>
      </div>
      <div>
        <span class="meta-label">Target Go-Live</span>
        <p class="meta-val">{{ formattedDate }}</p>
      </div>
    </div>

    <div v-if="delivery.tags && delivery.tags.length" class="tag-list">
      <span v-for="tag in delivery.tags" :key="tag" class="tag">
        {{ tag }}
      </span>
    </div>

    <div class="card-actions">
      <button
        class="btn btn-primary"
        :disabled="delivery.progress >= 100"
        @click="$emit('advance-progress', delivery)"
      >
        +10% Progress
      </button>
      <button
        class="btn btn-outline"
        @click="$emit('toggle-sla', delivery)"
      >
        Toggle SLA
      </button>
      <button
        class="btn btn-danger"
        @click="$emit('delete-delivery', delivery._id)"
      >
        Delete
      </button>
    </div>
  </article>
</template>

<script>
export default {
  name: 'DeliveryCard',
  props: {
    delivery: {
      type: Object,
      required: true
    }
  },
  emits: ['advance-progress', 'toggle-sla', 'delete-delivery'],
  computed: {
    statusClass() {
      if (this.delivery.status === 'Completed') return 'badge-completed';
      if (this.delivery.status === 'At Risk') return 'badge-risk';
      return 'badge-track';
    },
    progressColor() {
      const p = this.delivery.progress || 0;
      if (p >= 80) return '#16a34a';
      if (p >= 50) return '#eab308';
      return '#dc2626';
    },
    formattedDate() {
      if (!this.delivery.targetGoLive) return 'TBD';
      return new Date(this.delivery.targetGoLive).toLocaleDateString();
    }
  }
};
</script>

<style scoped>
.delivery-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
}
.client-name {
  margin: 0;
  font-size: 18px;
  color: #0f172a;
}
.project-name {
  margin: 4px 0 0;
  font-size: 13px;
  color: #64748b;
}
.status-badge {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}
.badge-completed { background: #dcfce7; color: #166534; }
.badge-risk { background: #fee2e2; color: #991b1b; }
.badge-track { background: #dbeafe; color: #1e40af; }

.progress-header {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  margin-bottom: 6px;
  color: #334155;
}
.progress-track {
  height: 8px;
  background: #e2e8f0;
  border-radius: 999px;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  transition: width 0.3s ease;
}
.meta-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  font-size: 13px;
}
.meta-label {
  color: #94a3b8;
  font-size: 12px;
}
.meta-val {
  margin: 2px 0 0;
  color: #1e293b;
  font-weight: 500;
}
.sla-ok { color: #16a34a; }
.sla-breach { color: #dc2626; }

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.tag {
  background: #f1f5f9;
  color: #475569;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 12px;
}
.card-actions {
  display: flex;
  gap: 8px;
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px solid #f1f5f9;
}
.btn {
  flex: 1;
  padding: 8px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid transparent;
}
.btn-primary {
  background: #0f172a;
  color: #ffffff;
}
.btn-primary:disabled {
  background: #94a3b8;
  cursor: not-allowed;
}
.btn-outline {
  background: #ffffff;
  border-color: #cbd5e1;
  color: #334155;
}
.btn-danger {
  background: #fef2f2;
  color: #dc2626;
  border-color: #fecaca;
}
</style>