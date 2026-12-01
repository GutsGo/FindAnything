<script setup>
import { ArrowUpRight } from 'lucide-vue-next'
import { assetUrl } from '../data/sites'

defineProps({
  items: { type: Array, required: true },
  activeId: { type: String, default: null },
  visited: { type: Object, required: true },
})

const emit = defineEmits(['activate', 'visit'])

const pad = (n) => String(n).padStart(2, '0')

const labels = {
  read: '阅读',
  search: '检索',
  knowledge: '知识',
  tool: '工具',
}
</script>

<template>
  <TransitionGroup name="row" tag="div" class="index" aria-label="站点索引">
    <a
      v-for="s in items"
      :key="s.id"
      :data-site="s.id"
      class="row hue"
      :style="{ '--hue': s.hue }"
      :class="{ 'is-active': s.id === activeId, 'is-visited': visited.has(s.id), 'has-mark': !!s.mark }"
      :href="s.url"
      target="_blank"
      rel="noopener noreferrer"
      @pointerenter="emit('activate', s.id)"
      @focus="emit('activate', s.id)"
      @click="emit('visit', s.id)"
    >
      <span class="row__no mono">
        <span class="row__logo" aria-hidden="true">
          <img v-if="s.mark" :src="assetUrl(s.mark)" alt="" width="12" height="12" decoding="async" />
        </span>
        <span class="row__key" aria-hidden="true"></span>
        <span class="row__fig">{{ pad(s.no) }}</span>
        <span v-if="visited.has(s.id)" class="sr-only">已到访</span>
      </span>

      <span class="row__body">
        <span class="row__name">{{ s.name }}</span>
        <span class="row__note">{{ s.note }}</span>
      </span>

      <span class="row__cat mono">{{ labels[s.cat] }}</span>
      <span class="row__mark" aria-hidden="true">
        <ArrowUpRight :size="15" :stroke-width="1.5" />
      </span>
    </a>
  </TransitionGroup>
</template>

<style scoped>
.index {
  position: relative;
  border-bottom: var(--rule-w) solid var(--rule-soft);
  border-left: var(--rule-w) solid var(--rule-mid);
}

.row {
  position: relative;
  display: grid;
  grid-template-columns: 2.6rem minmax(0, 1fr) 3.4rem 1rem;
  align-items: baseline;
  gap: clamp(0.85rem, 1.6vw, 1.75rem);
  padding: clamp(0.62rem, 1.1vh, 0.85rem) 0.9rem;
  margin-inline: -0.9rem;
  border-top: var(--rule-w) solid var(--rule-mid);
  transition: border-color var(--fast) var(--ease);
}

.row:first-child {
  border-top-color: transparent;
}

.row::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--bg-lift);
  opacity: 0;
  transition: opacity 260ms var(--ease);
  pointer-events: none;
}

.row:hover::before,
.row.is-active::before {
  opacity: 1;
}

.row > * {
  position: relative;
  z-index: 1;
}

/* the row's rule draws itself in the entry's own ink */
.row::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 1px;
  background: var(--mark);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 520ms var(--ease);
  pointer-events: none;
}

.row:hover::after,
.row.is-active::after {
  transform: scaleX(1);
}

.row__no {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--ink-3);
  letter-spacing: 0.06em;
  transition: color var(--fast) var(--ease);
}

.row__logo {
  display: none;
  place-items: center;
  width: 1.05rem;
  height: 1.05rem;
  background: var(--field-ink);
}

.row__logo img {
  display: block;
  width: 0.8rem;
  height: 0.8rem;
  object-fit: contain;
}

.row__key {
  flex: none;
  width: 7px;
  height: 7px;
  background: var(--mark);
  transition: transform 320ms var(--ease), opacity 200ms var(--ease);
}

.row.is-active .row__key {
  transform: scale(1.28);
}

.row.is-visited .row__fig {
  text-decoration: line-through;
  opacity: 0.6;
}

.row.is-active .row__no {
  color: var(--mark);
}

.row__body {
  display: grid;
  grid-template-columns: minmax(8.75rem, 0.42fr) minmax(0, 1fr);
  gap: clamp(0.85rem, 1.6vw, 1.75rem);
  align-items: baseline;
  min-width: 0;
}

.row__name {
  font-size: var(--step-3);
  font-weight: 500;
  line-height: 1.1;
  letter-spacing: -0.025em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: transform 320ms var(--ease), font-weight 0ms;
}

.row.is-active .row__name {
  font-weight: 600;
  transform: translateX(4px);
}

.row__note {
  font-size: 0.8125rem;
  line-height: 1.35;
  color: var(--ink-2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color var(--fast) var(--ease);
}

.row:hover .row__note,
.row.is-active .row__note {
  color: var(--ink);
}

.row__cat {
  justify-self: end;
  font-size: 0.6875rem;
  letter-spacing: 0.16em;
}

.row__mark {
  display: grid;
  place-items: center;
  color: var(--mark);
  opacity: 0;
  transform: translate(-4px, 4px);
  transition: opacity 240ms var(--ease), transform 320ms var(--ease);
}

.row:hover .row__mark,
.row.is-active .row__mark {
  opacity: 1;
  transform: translate(0, 0);
}

/* entrance */
.row-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.row-enter-active {
  transition: opacity 300ms var(--ease), transform 400ms var(--ease);
}

.row-leave-active {
  transition: opacity 160ms var(--ease);
}

.row-leave-to {
  opacity: 0;
}

@media (max-width: 1080px) {
  .row__body {
    grid-template-columns: minmax(7rem, 0.42fr) minmax(0, 1fr);
  }
}

@media (max-width: 760px) {
  .row {
    grid-template-columns: 2.5rem minmax(0, 1fr) 1rem;
    row-gap: 0.35rem;
    padding-inline: 0;
    margin-inline: 0;
  }

  .row__body {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.3rem;
  }

  /* no plate on small screens, so the row carries the site's own mark */
  /* the plate is hidden down here, so the row carries the site's own mark */
  .row.has-mark .row__logo {
    display: grid;
  }

  .row.has-mark .row__key {
    display: none;
  }

  .row__note {
    white-space: normal;
    text-overflow: clip;
    font-size: 0.75rem;
    line-height: 1.45;
  }

  .row__cat {
    display: none;
  }

  .row.is-active .row__name {
    transform: none;
  }
}
</style>
