<template>
  <div class="tabcontent settings-tab">
    <div class="settings-tab-inner">
      <h1 class="settings-tab-title">Settings</h1>

      <section class="settings-section">
        <h2 class="settings-section-title">Table View</h2>
        <div class="form-group">
          <label for="tableRowLimit">Rows per page</label>
          <input
            id="tableRowLimit"
            type="number"
            min="1"
            step="1"
            class="settings-number-input"
            v-model="tableRowLimit"
            :placeholder="String(defaultTableRowLimit)"
            @input="onTableRowLimitInput"
          >
          <small class="help text-muted">
            Number of rows loaded per page when browsing a table's data. Leave blank to use the default ({{ defaultTableRowLimit }}).
          </small>
        </div>
      </section>

      <section class="settings-section">
        <h2 class="settings-section-title">Query Results</h2>
        <div class="form-group">
          <label for="queryRowLimit">Maximum rows</label>
          <input
            id="queryRowLimit"
            type="number"
            min="1"
            step="1"
            class="settings-number-input"
            v-model="queryRowLimit"
            :placeholder="String(defaultQueryRowLimit)"
            @input="onQueryRowLimitInput"
          >
          <small class="help text-muted">
            Maximum number of rows returned by a query. Extra rows are truncated. Leave blank to use the default ({{ defaultQueryRowLimit }}).
          </small>
        </div>
      </section>
    </div>
  </div>
</template>

<script lang="ts">
import Vue from 'vue'
import _ from 'lodash'
import { mapState } from 'vuex'

export default Vue.extend({
  name: 'TabSettings',
  props: ['tab', 'active'],
  data() {
    return {
      tableRowLimit: '' as string,
      queryRowLimit: '' as string,
    }
  },
  computed: {
    ...mapState('settings', ['settings']),
    defaultTableRowLimit(): number {
      return this.$bksConfig.ui.tableTable.pageSize
    },
    defaultQueryRowLimit(): number {
      return this.$bksConfig.ui.queryEditor.maxResults
    },
  },
  watch: {
    // Keep the local fields in sync with the store (initial load + external changes).
    'settings.tableRowLimit.value': {
      immediate: true,
      handler(value) {
        this.tableRowLimit = value == null ? '' : String(value)
      },
    },
    'settings.queryRowLimit.value': {
      immediate: true,
      handler(value) {
        this.queryRowLimit = value == null ? '' : String(value)
      },
    },
  },
  methods: {
    onTableRowLimitInput: _.debounce(function (this: any) {
      this.save('tableRowLimit', this.tableRowLimit)
    }, 400),
    onQueryRowLimitInput: _.debounce(function (this: any) {
      this.save('queryRowLimit', this.queryRowLimit)
    }, 400),
    save(key: string, value: string) {
      // Persist an empty string when cleared so consumers fall back to the
      // config default; the store ignores `undefined`.
      const sanitized = value === '' || value == null ? '' : String(value)
      this.$store.dispatch('settings/save', { key, value: sanitized })
    },
  },
})
</script>

<style lang="scss" scoped>
.settings-tab {
  overflow-y: auto;
  height: 100%;
}

.settings-tab-inner {
  max-width: 480px;
  padding: 1.5rem;
}

.settings-tab-title {
  margin: 0 0 1.5rem;
  font-size: 1.5rem;
}

.settings-section {
  margin-bottom: 2rem;

  .settings-section-title {
    margin: 0 0 0.75rem;
    font-size: 1rem;
    opacity: 0.8;
  }

  .help {
    margin-top: 0.25rem;
  }
}

.settings-number-input {
  max-width: 12rem;
}
</style>
