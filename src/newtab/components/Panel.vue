<script setup>
/**
 * 面板外壳。七个面板共用一条页眉：编号 + 中文名 + 右上角的读数/操作。
 * 编号不是装饰，它是 12 栏网格的坐标之一——第 06 号面板永远在右侧那两行。
 */
defineProps({
  no: { type: String, required: true },
  title: { type: String, required: true },
  kind: { type: String, required: true },
})
</script>

<template>
  <section class="p" :class="`p--${kind}`">
    <header class="hd">
      <span><b>{{ no }}</b> {{ title }}</span>
      <div class="hd__r"><slot name="right" /></div>
    </header>
    <slot />
  </section>
</template>
