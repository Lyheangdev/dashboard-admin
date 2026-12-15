<template>
  <ClientOnly>
    <div class="loader size-8 bg-blue"></div>
  </ClientOnly>
</template>
<style scoped>
.loader {
  aspect-ratio: 1;
  border-radius: 50%;
  background: #65a3ff;
  box-shadow: 0 0 0 0 #51a2ff;
  animation: l2 1.5s infinite linear;
  position: relative;
}
.loader:before,
.loader:after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: 0 0 0 0 #bedbff;
  animation: inherit;
  animation-delay: -0.5s;
}
.loader:after {
  animation-delay: -1s;
}
@keyframes l2 {
  100% {
    box-shadow: 0 0 0 50px #0000;
  }
}
</style>
