<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';

interface SSEMessage {
  data: string;
}

const lines = ref<string[]>([]);
const connected = ref(false);

let eventSource: EventSource | null = null;

onMounted(() => {
  eventSource = new EventSource('http://localhost:8000/api/v1/sse/stream');
  eventSource.onopen = () => {
    connected.value = true;
    console.log('SSE connected');
  };

  eventSource.onmessage = (event: MessageEvent) => {
    try {
      const message = JSON.parse(event.data) as SSEMessage;
      // lines.value.push(message.data);
      console.log(message);
    } catch (error) {
      console.error('Invalid SSE message:', error);
    }
  };

  eventSource.onerror = (error) => {
    connected.value = false;
    console.error('SSE connection error:', error);

    // EventSource automatically attempts reconnection.
  };
});

onUnmounted(() => {
  eventSource?.close();
  eventSource = null;
  connected.value = false;
});
</script>

<template>
  <div>
    <div>
      <p>Streaming From SSE</p>
    </div>

    <div>
      <div v-for="item in lines" :key="item">
        {{ item }}
      </div>
    </div>
  </div>
</template>
