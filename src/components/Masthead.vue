<script setup>
const props = defineProps({
  matched: { type: Number, default: 0 },
  cats: { type: Array, required: true },
  cat: { type: String, required: true },
})

const emit = defineEmits(['update:cat'])

const pad = (n) => String(n).padStart(2, '0')

function pick(id) {
  emit('update:cat', props.cat === id ? 'all' : id)
}
</script>

<template>
  <header class="masthead">
    <div class="title">
      <h1 class="wordmark">
        <span class="wordmark__stem">Find</span><span class="wordmark__tail">Anything</span>
      </h1>
      <p class="standfirst">
        九处自己动手做的地方：读的、搜的、记的、练的。没有账号，没有推荐，也没有下一次打开的借口——认出一个名字，回车就走。
      </p>
    </div>

    <nav class="legend" aria-label="分类">
      <ul class="legend__list">
        <li>
          <button
            class="legend__row"
            :class="{ 'is-on': cat === 'all' }"
            type="button"
            :aria-pressed="cat === 'all'"
            @click="emit('update:cat', 'all')"
          >
            <span class="legend__name">全部</span>
            <span class="legend__en">ALL</span>
            <span class="legend__n mono">{{ pad(matched) }}</span>
          </button>
        </li>
        <li v-for="c in cats" :key="c.id">
          <button
            class="legend__row"
            :class="{ 'is-on': cat === c.id, 'is-empty': c.n === 0 }"
            type="button"
            :aria-pressed="cat === c.id"
            @click="pick(c.id)"
          >
            <span class="legend__name">{{ c.label }}</span>
            <span class="legend__en">{{ c.en }}</span>
            <span class="legend__n mono">{{ pad(c.n) }}</span>
          </button>
        </li>
      </ul>
    </nav>
  </header>
</template>

<style scoped>
.masthead {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(19rem, 30%);
  gap: var(--gap-x);
  align-items: end;
  padding-top: clamp(1.75rem, 3.8vh, 3.1rem);
  padding-bottom: clamp(1.4rem, 2.8vh, 2.2rem);
}

.title {
  min-width: 0;
}

.wordmark {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  font-size: var(--step-5);
  line-height: 0.94;
  letter-spacing: -0.045em;
  text-indent: -0.012em;
  white-space: nowrap;
}

.wordmark__stem {
  font-weight: 600;
}

/* the tail switches stock: a display serif, italic, cut a shade larger so the
   two alphabets meet at the same optical weight */
.wordmark__tail {
  font-family: var(--serif);
  font-style: normal;
  font-weight: 500;
  font-size: 0.98em;
  letter-spacing: -0.012em;
  margin-left: 0.03em;
  transform: translateY(-0.01em);
}

.standfirst {
  margin-top: clamp(1.4rem, 2.8vh, 2rem);
  max-width: 46ch;
  font-size: 0.9375rem;
  line-height: 1.75;
  color: var(--ink-2);
  text-wrap: pretty;
}

/* ——— legend */
.legend {
  padding-bottom: 0.15rem;
  border-top: var(--rule-w) solid var(--ink);
}

.legend__list {
  margin-top: 0;
}

.legend__row {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 5.6rem auto;
  align-items: baseline;
  gap: 0.75rem;
  width: 100%;
  padding: 0.62rem 0 0.58rem;
  border-bottom: var(--rule-w) solid var(--rule-soft);
  text-align: left;
  color: var(--ink-2);
  transition: color var(--fast) var(--ease), border-color var(--fast) var(--ease);
}

.legend__row::before {
  content: '';
  position: absolute;
  left: -0.85rem;
  top: 50%;
  width: 5px;
  height: 5px;
  margin-top: -2.5px;
  background: var(--accent);
  opacity: 0;
  transition: opacity var(--fast) var(--ease);
}

.legend__row:hover {
  color: var(--ink);
}

.legend__row.is-on {
  color: var(--ink);
  border-bottom-color: var(--ink);
}

.legend__row.is-on::before {
  opacity: 1;
}

.legend__row.is-on .legend__name {
  font-weight: 600;
}

.legend__row.is-on .legend__n {
  color: var(--accent);
}

.legend__row.is-empty {
  opacity: 0.42;
}

.legend__name {
  font-size: 0.9375rem;
  letter-spacing: -0.01em;
}

.legend__en {
  justify-self: end;
  font-family: var(--serif);
  font-weight: 500;
  font-size: 1rem;
  line-height: 1;
  letter-spacing: 0;
  color: var(--ink-3);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.legend__n {
  justify-self: end;
  color: var(--ink-2);
  transition: color var(--fast) var(--ease);
}

@media (max-width: 900px) {
  .masthead {
    grid-template-columns: minmax(0, 1fr);
    gap: 2rem;
    align-items: start;
    padding-top: 2rem;
  }

  .wordmark {
    font-size: clamp(2.75rem, 11vw, 4rem);
  }

  .legend__list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 1.5rem;
  }

}
</style>
