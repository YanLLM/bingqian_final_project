<template>
  <div class="modal-backdrop" @click.self="$emit('close')">
    <div class="modal-box">
      <div class="modal-header">
        <h2>Add New Delivery Project</h2>
        <button class="close-btn" @click="$emit('close')">&times;</button>
      </div>

      <form @submit.prevent="handleSubmit" class="modal-form">
        <label>
          Client Name *
          <input v-model.trim="form.clientName" required placeholder="e.g. Acme Corp" />
        </label>

        <label>
          Project Name *
          <input v-model.trim="form.projectName" required placeholder="e.g. FineBI Cloud Migration" />
        </label>

        <div class="form-row">
          <label>
            Contract Value ($)
            <input v-model.number="form.contractValue" type="number" min="0" />
          </label>
          <label>
            Initial Progress (%)
            <input v-model.number="form.progress" type="number" min="0" max="100" />
          </label>
        </div>

        <div class="form-row">
          <label>
            Owner Name
            <input v-model.trim="form.ownerName" placeholder="e.g. Bing Yan" />
          </label>
          <label>
            Region
            <input v-model.trim="form.ownerRegion" placeholder="e.g. NA-East" />
          </label>
        </div>

        <div class="form-row">
          <label>
            Target Go-Live
            <input v-model="form.targetGoLive" type="date" />
          </label>
          <label class="checkbox-label">
            <input v-model="form.slaCompliant" type="checkbox" />
            SLA Compliant
          </label>
        </div>

        <label>
          Tags (comma-separated)
          <input v-model="form.tagsInput" placeholder="e.g. BI, Cloud, Priority" />
        </label>

        <div class="modal-actions">
          <button type="button" class="btn-cancel" @click="$emit('close')">Cancel</button>
          <button type="submit" class="btn-submit">Create Project</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AddDeliveryModal',
  emits: ['close', 'submit-delivery'],
  data() {
    return {
      form: {
        clientName: '',
        projectName: '',
        contractValue: 50000,
        progress: 10,
        slaCompliant: true,
        ownerName: '',
        ownerRegion: 'NA-East',
        targetGoLive: '',
        tagsInput: ''
      }
    };
  },
  methods: {
    handleSubmit() {
      const tags = this.form.tagsInput
        .split(',')
        .map(t => t.trim())
        .filter(Boolean);

      this.$emit('submit-delivery', {
        clientName: this.form.clientName,
        projectName: this.form.projectName,
        contractValue: this.form.contractValue,
        progress: this.form.progress,
        slaCompliant: this.form.slaCompliant,
        owner: {
          name: this.form.ownerName || 'Unassigned',
          region: this.form.ownerRegion || 'Global'
        },
        targetGoLive: this.form.targetGoLive || undefined,
        tags
      });
    }
  }
};
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px;
  z-index: 100;
}
.modal-box {
  background: #ffffff;
  border-radius: 12px;
  width: 100%;
  max-width: 480px;
  padding: 24px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.modal-header h2 {
  margin: 0;
  font-size: 18px;
}
.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #64748b;
}
.modal-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.modal-form label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
  font-weight: 500;
  color: #334155;
}
.modal-form input[type="text"],
.modal-form input[type="number"],
.modal-form input[type="date"],
.modal-form input:not([type]) {
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
}
.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.checkbox-label {
  flex-direction: row !important;
  align-items: center;
  gap: 8px !important;
  margin-top: 20px;
}
.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 12px;
}
.btn-cancel {
  padding: 9px 16px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  border-radius: 6px;
  cursor: pointer;
}
.btn-submit {
  padding: 9px 16px;
  border: none;
  background: #2563eb;
  color: #ffffff;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
}
</style>