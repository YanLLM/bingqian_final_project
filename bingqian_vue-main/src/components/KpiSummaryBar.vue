<template>
  <section class="kpi-bar">
    <div class="kpi-card">
      <span class="kpi-label">Total Projects</span>
      <strong class="kpi-value">{{ totalProjects }}</strong>
/* {{}}Display the value of a variable */
    </div>
    <div class="kpi-card">
      <span class="kpi-label">Total Contract Value</span>
      <strong class="kpi-value">${{ totalValue.toLocaleString() }}</strong>
    </div>
    <div class="kpi-card" :class="{ 'kpi-danger': atRiskCount > 0 }">
      <span class="kpi-label">At Risk Projects</span>
      <strong class="kpi-value">{{ atRiskCount }}</strong>
    </div>
    <div class="kpi-card">
      <span class="kpi-label">Average Progress</span>
      <strong class="kpi-value">{{ avgProgress }}%</strong>
    </div>
  </section>
</template>

/* compute 计算逻辑*/
<script>
export default {
  name: 'KpiSummaryBar',
  props: {
    deliveries: {
      type: Array,
      required: true
    }
  },
  computed: {
    totalProjects() {
      return this.deliveries.length;
    },
    totalValue() {
      return this.deliveries.reduce((sum, item) => sum + (Number(item.contractValue) || 0), 0);
    },
    atRiskCount() {
      return this.deliveries.filter(item => item.status === 'At Risk').length;
    },
    avgProgress() {
      if (!this.deliveries.length) return 0;
      const sum = this.deliveries.reduce((acc, item) => acc + (Number(item.progress) || 0), 0);
      return Math.round(sum / this.deliveries.length);
    }
  }
};
</script>

<style scoped>
.kpi-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 24px;
}
.kpi-card {
  flex: 1 1 200px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 18px 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.kpi-label {
  font-size: 13px;
  color: #64748b;
  font-weight: 500;
}
.kpi-value {
  font-size: 26px;
  color: #0f172a;
}
.kpi-danger .kpi-value {
  color: #dc2626;
}
</style>