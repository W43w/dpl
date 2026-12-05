<template>
  <div class="status-page">
    <div class="bg-glow glow-1"></div>

    <section class="status-card">
      <h2 class="status-title">服务入口</h2>
      <p class="status-text">本页面仅作为服务入口，完整内容与相关服务由目标站点提供。</p>
      <router-link class="back-link" to="/go">前往服务入口</router-link>
    </section>
  </div>
</template>

<script setup>
</script>

<style scoped>
.status-page {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  background: var(--bg-gradient);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.status-card {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 400px;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: 20px;
  box-shadow: var(--card-shadow);
  padding: 28px 24px;
  text-align: center;
}

.status-title {
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 16px;
  color: var(--text-main);
}

.status-text {
  font-size: 14px;
  line-height: 1.7;
  color: var(--text-regular);
  margin-bottom: 12px;
}

.back-link {
  display: inline-block;
  margin-top: 12px;
  background: var(--btn-gradient);
  border-radius: 24px;
  padding: 11px 36px;
  color: var(--text-light);
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  box-shadow: var(--btn-shadow);
}
</style>
