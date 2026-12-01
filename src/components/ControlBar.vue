<script setup>
import { ref } from 'vue'
import { Search, Sun, Moon, X } from 'lucide-vue-next'

defineProps({
  query: { type: String, required: true },
  shown: { type: Number, required: true },
  total: { type: Number, required: true },
  theme: { type: String, required: true },
  dirty: { type: Boolean, default: false },
})

const emit = defineEmits(['update:query', 'toggle-theme', 'clear', 'focus-next'])
const pad = (n) => String(n).padStart(2, '0')
const field = ref(null)

defineExpose({ focus: () => field.value?.focus() })
</script>

<template>
  <div class="bar">
    <div class="search">
      <Search class="search__icon" :size="15" :stroke-width="1.6" aria-hidden="true" />
      <input
        ref="field"
        class="search__field"
        type="text"
        :value="query"
        placeholder="检索：名字、用途、域名"
        aria-label="检索站点"
        autocomplete="off"
        spellcheck="false"
        @input="emit('update:query', $event.target.value)"
        @keydown.down.prevent="emit('focus-next')"
        @keydown.esc.prevent="emit('clear')"
      />
      <button v-if="dirty" class="search__clear" type="button" aria-label="清空检索" @click="emit('clear')">
        <X :size="14" :stroke-width="1.7" aria-hidden="true" />
      </button>
      <span v-else class="search__key mono" aria-hidden="true">/</span>
    </div>

    <p class="count mono" aria-live="polite">
      <span class="count__now">{{ pad(shown) }}</span>
      <span class="count__sep">/</span>
      <span>{{ pad(total) }}</span>
    </p>

    <button class="theme" type="button" :aria-label="theme === 'dark' ? '切换到浅色' : '切换到深色'" @click="emit('toggle-theme')">
      <Sun v-if="theme === 'dark'" :size="16" :stroke-width="1.5" aria-hidden="true" />
      <Moon v-else :size="16" :stroke-width="1.5" aria-hidden="true" />
    </button>
  </div>
</template>

<style scoped>
.bar {
  display: flex;
  align-items: center;
  gap: clamp(1rem, 2.4vw, 2.5rem);
  padding: 0.35rem 0;
  border-top: var(--rule-w) solid var(--ink);
  border-bottom: var(--rule-w) solid var(--rule-soft);
}

.search {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  flex: 1;
  min-width: 0;
  padding: 0.75rem 0;
}

.search__icon {
  color: var(--ink-3);
  flex: none;
}

.search__field {
  width: 100%;
  min-width: 0;
  font-size: 0.9375rem;
  letter-spacing: -0.005em;
  padding: 0.1rem 0;
}

.search__field:focus {
  outline: none;
}

.search:focus-within .search__icon {
  color: var(--accent);
}

.search__key {
  flex: none;
  display: grid;
  place-items: center;
  width: 1.4rem;
  height: 1.4rem;
  border: var(--rule-w) solid var(--rule);
  border-radius: 3px;
  color: var(--ink-3);
  letter-spacing: 0;
}

.search__clear {
  flex: none;
  display: grid;
  place-items: center;
  width: 1.4rem;
  height: 1.4rem;
  color: var(--ink-3);
  border-radius: 3px;
  transition: color var(--fast) var(--ease);
}

.search__clear:hover {
  color: var(--ink);
}

.count {
  flex: none;
  display: flex;
  gap: 0.35rem;
  letter-spacing: 0.1em;
  color: var(--ink-3);
}

.count__now {
  color: var(--ink);
}

.count__sep {
  opacity: 0.5;
}

.theme {
  flex: none;
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border: var(--rule-w) solid var(--rule);
  border-radius: 50%;
  color: var(--ink-2);
  transition: color var(--fast) var(--ease), border-color var(--fast) var(--ease), transform var(--nom) var(--ease);
}

.theme:hover {
  color: var(--ink);
  border-color: var(--ink-3);
  transform: rotate(18deg);
}

@media (max-width: 600px) {
  .bar {
    gap: 1rem;
  }

  .search__key {
    display: none;
  }
}
</style>
