<script setup>
defineProps({
  message: String,
})
</script>

<template>
    <div class="dialog_ctn" :class="{ dialog_see: message }" role="status">
        <div class="dialog">{{ message }}</div>
    </div>
</template>


<style scoped>
.dialog_ctn{
    position: fixed;
    width: 100%;
    z-index: 1;
    display: flex;
    justify-content: center;
    top: 30px;
    left: 0;
    padding: 0 16px;
    opacity: 0;
    pointer-events: none;
    transition: 0.1s ease-in;
}
.dialog{
    background-color: #E95838;
    color: #000;
    text-align: center;
    padding: 20px 10px;
    width: min(500px, 100%);
    border-radius: 8px;
    box-shadow: 0 8px 10px rgba(0, 0, 0, 0.33);
}

.dialog_see{
    transform: translateY(10px);
    opacity: 1;
}
</style>
