<script setup>
</script>

<template>
  <div class="app-layout">
    <aside class="sidebar">
      <router-link to="/bus" class="nav-item">巴士</router-link>
    </aside>

    <main class="content">
      <header>
      </header>

      <section class="view-area">
        <router-view />
      </section>
    </main>
  </div>
</template>

<style scoped>
.app-layout{
  display:flex;
  min-height:100vh;
}
.sidebar{
  width:160px;
  background:#f7f7f8;
  border-right:1px solid #e6e6e6;
  padding-top:1rem;
}
.nav-item{
  display:block;
  padding:12px 16px;
  cursor:pointer;
  font-weight:600;
  color:#333;
  text-decoration:none;
}
.nav-item.router-link-active{
  background:#fff;
  border-left:3px solid #42b983;
}
.content{
  flex:1;
  padding:1rem 2rem;
}
.view-area{
  margin-top:1rem;
}
.welcome-area{
  padding:2rem;
  background:#fff;
  border-radius:6px;
}

header {
  line-height: 1.5;
}

@media (min-width: 1024px) {
  header {
    display: flex;
    place-items: center;
    padding-right: calc(var(--section-gap) / 2);
  }

  header .wrapper {
    display: flex;
    place-items: flex-start;
    flex-wrap: wrap;
  }
}
</style>
