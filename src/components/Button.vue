<script setup>
defineProps({
    value: String,
    link: String,
  });
defineEmits(['click']);
</script>

<template>
    <div class="form_btn">
        <router-link v-if="link" :to="link" class="btn">{{ value }}</router-link>
        <button v-else type="button" class="btn" @click="$emit('click')">{{ value }}</button>
    </div>
</template>


<style scoped>
.form_btn{
    display: flex;
    justify-content: center;
    margin-top:20px;
    height:70px;
}

.btn{
    text-decoration: none;
    background-color: var(--surface);
    border-radius: 8px;
    color: var(--ink);
    box-shadow: 0 9px var(--shadow);
    margin-bottom: 20px;
    width: min(300px, 100%);
    height:60px;
    transition: 0.1s ease-in;
    display: flex;
    justify-content: center;
    align-items: center;
    border: none;
}

.btn:hover{
    color: #F1F1F1;
    background: #E95838;
    box-shadow: 0 4px #323031;
    margin-top:5px
}
</style>
