<template>
  <div class="help-page">
    <div class="bg-glow glow-1"></div>

    <section class="help-card">
      <h2 class="help-title">服务说明</h2>
      <p class="help-text">数字脉动内容服务平台提供原创专栏、行业观察与数字内容阅读服务。</p>
      <p class="help-text">如需继续浏览，请返回服务入口，点击页面上标注的“前往数字脉动服务页面”链接。</p>
      <router-link class="back-link" to="/go">返回服务入口</router-link>
    </section>
  </div>
</template>

<script setup>
</script>

<style scoped>
.help-page {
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

.help-card {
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

.help-title {
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 16px;
  color: var(--text-main);
}

.help-text {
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
