<script setup>
import { computed, ref } from 'vue'
import { ArrowUpRight, Check, Copy } from 'lucide-vue-next'
import { iconMap } from './icons'
import { assetUrl } from '../data/sites'

const props = defineProps({
  site: { type: Object, default: null },
  host: { type: String, default: '' },
})

const copied = ref(false)
const brokenMark = ref(null)
let timer

const pad = (n) => String(n).padStart(2, '0')
const label = computed(() => (props.site ? props.site.catLabel : ''))
const icon = computed(() => (props.site ? iconMap[props.site.icon] : null))
// the site's own mark when it publishes one and the file actually loads
const mark = computed(() =>
  props.site?.mark && brokenMark.value !== props.site.id ? assetUrl(props.site.mark) : null,
)

async function copy() {
  if (!props.site) return
  try {
    await navigator.clipboard.writeText(props.site.url)
    copied.value = true
    clearTimeout(timer)
    timer = setTimeout(() => (copied.value = false), 1600)
  } catch (e) {
    copied.value = false
  }
}
</script>

<template>
  <aside class="plate">
    <div class="stage" :class="{ 'is-empty': !site }">
      <Transition name="swap">
        <div v-if="site" :key="site.id" class="field hue" :style="{ '--hue': site.hue }">
          <div class="field__head">
            <span class="field__id">
              <span class="field__mark" :class="{ 'is-glyph': !mark }">
                <img
                  v-if="mark"
                  :src="mark"
                  alt=""
                  width="22"
                  height="22"
                  decoding="async"
                  @error="brokenMark = site.id"
                />
                <component
                  v-else
                  :is="icon"
                  :size="15"
                  :stroke-width="1.5"
                  aria-hidden="true"
                />
              </span>
              <span class="mono field__code">{{ site.code }} · {{ pad(site.no) }}</span>
            </span>
            <span class="mono">{{ label }}</span>
          </div>

          <div class="field__body">
            <h2 class="field__name">{{ site.name }}</h2>
            <p class="field__tag mono">{{ site.tag }}</p>
            <p class="field__note">{{ site.note }}</p>
          </div>

          <div class="field__foot">
            <span class="mono field__host">{{ host }}</span>
            <div class="scale" aria-hidden="true">
              <span class="scale__bar">
                <span
                  v-for="n in 9"
                  :key="n"
                  class="scale__tick"
                  :class="{ 'is-end': n === 1 || n === 9, 'is-on': n === site.no }"
                ></span>
              </span>
            </div>
          </div>
        </div>
      </Transition>
    </div>

    <div class="actions">
      <a v-if="site" class="open" :href="site.url" target="_blank" rel="noopener noreferrer">
        <span>打开站点</span>
        <ArrowUpRight :size="17" :stroke-width="1.6" aria-hidden="true" />
      </a>
      <button v-if="site" class="copy" type="button" @click="copy">
        <component :is="copied ? Check : Copy" :size="14" :stroke-width="1.6" aria-hidden="true" />
        <span>{{ copied ? '已复制' : '复制链接' }}</span>
      </button>
    </div>

    <p v-if="!site" class="hint">索引里没有这一条。清空检索，或者换个词。</p>

    <slot name="foot" />
  </aside>
</template>

<style scoped>
.plate {
  position: sticky;
  top: clamp(1rem, 3vh, 2rem);
  align-self: start;
  min-width: 0;
}

.stage {
  position: relative;
  aspect-ratio: 4 / 3.24;
  border: var(--rule-w) solid var(--ink);
  overflow: hidden;
  background: var(--bg-lift);
}

.stage.is-empty {
  aspect-ratio: 4 / 2.4;
}

.field {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1rem;
  padding: clamp(1.1rem, 1.7vw, 1.5rem);
  background: var(--field);
  color: var(--field-ink);
}

.field__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding-bottom: 0.8rem;
  border-bottom: var(--rule-w) solid var(--field-rule);
  color: var(--field-ink-2);
}

.field__id {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: var(--field-ink);
}

/* the mark: a specimen pasted onto the plate, reverse-printed so a dark
   favicon stays legible on a saturated field */
.field__mark {
  flex: none;
  display: grid;
  place-items: center;
  width: 1.65rem;
  height: 1.65rem;
  background: var(--field-ink);
  color: var(--field-btn-ink);
}

.field__mark.is-glyph {
  width: auto;
  height: auto;
  background: none;
  color: var(--field-ink);
}

.field__mark img {
  display: block;
  width: 1.32rem;
  height: 1.32rem;
  object-fit: contain;
}

.field__code {
  color: var(--field-ink);
}

.field__body {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  min-height: 0;
  overflow: hidden;
}

.field__name {
  font-size: clamp(1.9rem, 3vw, 2.85rem);
  font-weight: 600;
  line-height: 0.92;
  letter-spacing: -0.038em;
  text-wrap: balance;
}

.field__tag {
  font-size: 0.6875rem;
  letter-spacing: 0.14em;
  color: var(--field-ink-2);
}

.field__note {
  margin-top: 0.35rem;
  font-size: 0.8125rem;
  line-height: 1.66;
  color: var(--field-ink-2);
  max-width: 30ch;
  text-wrap: pretty;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* a narrower column makes a shorter plate, and a short plate has no room for
   the note: take the height back before giving up any copy */
@media (max-width: 1320px) {
  .stage {
    aspect-ratio: 4 / 3.95;
  }

  .stage.is-empty {
    aspect-ratio: 4 / 2.6;
  }
}

.field__foot {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding-top: 0.8rem;
  border-top: var(--rule-w) solid var(--field-rule);
}

.field__host {
  color: var(--field-ink-2);
  letter-spacing: 0.02em;
  text-transform: none;
  font-size: 0.6875rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.scale {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.scale__bar {
  flex: 1;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  height: 7px;
  border-bottom: var(--rule-w) solid var(--field-rule);
}

.scale__tick {
  width: 1px;
  height: 3px;
  background: var(--field-ink);
  opacity: 0.6;
}

.scale__tick.is-end {
  height: 7px;
  opacity: 1;
}

/* nine stations, one of them is this entry: the rule carries the position
   instead of a caption restating the count */
.scale__tick.is-on {
  height: 9px;
  width: 2px;
  opacity: 1;
  background: var(--field-ink);
}

.actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.open {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.85rem 1rem;
  background: var(--ink);
  color: var(--bg);
  font-size: 0.875rem;
  font-weight: 500;
  transition: background-color var(--fast) var(--ease), color var(--fast) var(--ease);
}

.open svg {
  transition: transform 320ms var(--ease);
}

.open:hover svg {
  transform: translate(2px, -2px);
}

.copy {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.85rem 0.95rem;
  border: var(--rule-w) solid var(--rule);
  font-size: 0.8125rem;
  color: var(--ink-2);
  transition: color var(--fast) var(--ease), border-color var(--fast) var(--ease);
}

.copy:hover {
  color: var(--ink);
  border-color: var(--ink-3);
}

.hint {
  margin-top: 0.9rem;
  font-size: 0.8125rem;
  color: var(--ink-2);
}

/* the registration: the new plate prints up over the old one */
.swap-enter-from {
  clip-path: inset(100% 0 0 0);
}

.swap-enter-active {
  transition: clip-path 620ms var(--ease);
}

.swap-enter-active .field__name {
  animation: rise 640ms var(--ease) both;
  animation-delay: 110ms;
}

.swap-leave-active {
  position: absolute;
  inset: 0;
  transition: opacity 260ms ease 140ms;
}

.swap-leave-to {
  opacity: 0;
}

@keyframes rise {
  from {
    transform: translateY(9px);
    opacity: 0;
  }
}

@media (max-width: 900px) {
  .plate {
    position: static;
  }
}

@media (max-width: 760px) {
  .plate {
    display: none;
  }

  .stage {
    aspect-ratio: 16 / 9;
  }

  .stage.is-empty {
    aspect-ratio: 16 / 5;
  }

  .field__body {
    gap: 0.4rem;
  }

  .field__note {
    -webkit-line-clamp: 2;
    font-size: 0.75rem;
    line-height: 1.55;
  }

  .field__foot {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .swap-enter-active,
  .swap-enter-active .field__name,
  .swap-leave-active {
    transition: none;
    animation: none;
  }
}
</style>
