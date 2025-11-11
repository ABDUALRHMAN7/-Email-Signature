<script setup>
import { computed } from 'vue';

const emit = defineEmits(['update:checked']);

const props = defineProps({
    checked: {
        type: [Array, Boolean],
        default: false,
    },
    value: {
        default: null,
    },
    label: {
        type: String,
        required: true,
    },
});

const proxyChecked = computed({
    get() {
        return props.checked;
    },

    set(val) {
        emit('update:checked', val);
    },
});
</script>

<template>
    <div class="form-check">
        <input class="form-check-input" type="checkbox" :value="value" v-model="proxyChecked" />
        <label class="form-check-label" for="">
            {{ label }}
        </label>
    </div>
</template>
