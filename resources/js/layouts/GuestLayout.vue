<script setup lang="ts">
import { usePage } from '@inertiajs/vue3';
import { computed } from 'vue';

const page = usePage();
const locale = computed(() => (page.props.locale as string) || 'en');
</script>

<template>
    <div class="guest-bg flex flex-col min-h-screen" id="kt_app_root" :dir="locale === 'ar' ? 'rtl' : 'ltr'">
        <!--begin::Authentication - Sign-in -->
        <div class="flex flex-col justify-center items-center h-screen">
            <!--begin::Aside-->
            <div class="flex flex-col items-center justify-center w-full lg:w-1/2 pt-0 h-full">
                <!--begin::Card-->
                <slot />
                <!--end::Card-->
            </div>
            <!--end::Body-->
        </div>
        <!--end::Authentication - Sign-in-->
    </div>
</template>

<style scoped>
.guest-bg {
    background-image:
        linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.7) 3.5%,
            rgba(211, 255, 242, 0.7) 33.39%,
            rgba(2, 62, 44, 0.7) 100%
        ),
        url('/images/bg-image.jpg');
    background-size: cover;
    background-repeat: no-repeat;
    background-position: center center;
}

</style>

<style>
.dark .guest-bg {
    background-image:
        linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.7) 3.5%,
            rgba(22, 123, 93, 0.7) 33.39%,
            rgba(2, 62, 44, 0.7) 100%
        ),
        url('/images/bg-image.jpg');
    background-size: cover;
    background-repeat: no-repeat;
    background-position: center center;
}

.login-background {
    background-color: #f8f9fa;
    background-image: 
        repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(0, 0, 0, 0.02) 2px,
            rgba(0, 0, 0, 0.02) 4px
        );
}

.bg-body {
    background-color: #ffffffe3 !important;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    border-radius: 12px;
    padding: 2.5rem 2rem;
}

.d-flex {
    display: flex;
}

.flex-column {
    flex-direction: column;
}

.align-items-stretch {
    align-items: stretch;
}

.flex-center {
    display: flex;
    align-items: center;
    justify-content: center;
}

.flex-column-fluid {
    flex-direction: column;
}

.form-control {
    display: block;
    width: 100%;
    padding: 0.75rem 1rem;
    font-size: 0.875rem;
    font-weight: 400;
    line-height: 1.5;
    color: #1f2937;
    background-color: #fff;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
}

.form-control::placeholder {
    color: #9ca3af;
}

.form-control:focus {
    outline: none;
    border-color: #9ca3af;
    box-shadow: 0 0 0 3px rgba(156, 163, 175, 0.1);
    background-color: #fff;
}

.form-check {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.form-check-input {
    width: 1rem;
    height: 1rem;
    margin-top: 0.125rem;
    margin-right: 0;
    vertical-align: top;
    background-color: #fff;
    border: 1px solid #e5e7eb;
    border-radius: 0.25rem;
    appearance: none;
    cursor: pointer;
    transition: background-color 0.15s ease-in-out, border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
}

.form-check-input:checked {
    background-color: #1f2937;
    border-color: #1f2937;
    background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3e%3cpath fill='none' stroke='%23fff' stroke-linecap='round' stroke-linejoin='round' stroke-width='3' d='M6 10l3 3l6-6'/%3e%3c/svg%3e");
    background-repeat: no-repeat;
    background-position: center;
    background-size: contain;
}

.form-check-input:focus {
    border-color: #9ca3af;
    outline: none;
    box-shadow: 0 0 0 3px rgba(156, 163, 175, 0.1);
}

.form-check-label {
    margin-bottom: 0;
    cursor: pointer;
    font-size: 0.875rem;
    color: #1f2937;
}

.btn {
    display: inline-block;
    padding: 0.5rem 1rem;
    font-size: 0.875rem;
    font-weight: 500;
    line-height: 1.5;
    text-align: center;
    text-decoration: none;
    vertical-align: middle;
    cursor: pointer;
    border: 1px solid transparent;
    border-radius: 0.375rem;
    transition: color 0.15s ease-in-out, background-color 0.15s ease-in-out, border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
}

.btn-primary {
    color: #fff !important;
    background-color: #1f2937;
    border-color: #1f2937;
    font-weight: 600;
}

.btn-primary:hover:not(:disabled) {
    background-color: #111827;
    border-color: #111827;
}

.btn-primary:disabled {
    opacity: 0.65;
    cursor: not-allowed;
}

.btn-sm {
    padding: 0.75rem 1rem;
    font-size: 0.875rem;
    border-radius: 8px;
    width: 100%;
}

.d-grid {
    display: grid;
}

.text-center {
    text-align: center;
}

.text-dark {
    color: #1f2937 !important;
}

.text-gray-500 {
    color: #6b7280;
}

.text-danger {
    color: #dc3545;
    font-size: 0.875rem;
}

.fw-bolder {
    font-weight: 700;
}

.fw-semibold {
    font-weight: 600;
}

.fs-6 {
    font-size: 1rem;
}

.fs-7 {
    font-size: 0.875rem;
}

.mb-2 {
    margin-bottom: 0.5rem;
}

.mb-3 {
    margin-bottom: 0.75rem;
}

.mb-4 {
    margin-bottom: 1rem;
}

.mb-6 {
    margin-bottom: 1.5rem;
}

.mb-8 {
    margin-bottom: 2rem;
}

.mb-10 {
    margin-bottom: 2.5rem;
}

.mb-11 {
    margin-bottom: 3rem;
}

.mt-2 {
    margin-top: 0.5rem;
}

.mt-4 {
    margin-top: 1rem;
}

.ms-2 {
    margin-inline-start: 0.5rem;
}

.px-4 {
    padding-left: 1rem;
    padding-right: 1rem;
}

.py-10 {
    padding-top: 2.5rem;
    padding-bottom: 2.5rem;
}

.px-lg-10 {
    padding-left: 2.5rem;
    padding-right: 2.5rem;
}

@media (min-width: 1024px) {
    .px-lg-10 {
        padding-left: 2.5rem;
        padding-right: 2.5rem;
    }
}

.rounded-4 {
    border-radius: 12px;
}

.w-md-500px {
    width: 100%;
    max-width: 500px;
}

.w-100 {
    width: 100%;
}

.flex-wrap {
    flex-wrap: wrap;
}

.gap-3 {
    gap: 0.75rem;
}

.flex-stack {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.flex {
    display: flex;
}

.items-center {
    align-items: center;
}

.fv-row {
    margin-bottom: 1rem;
}

.spinner-border {
    display: inline-block;
    width: 1rem;
    height: 1rem;
    vertical-align: text-bottom;
    border: 0.15em solid currentColor;
    border-right-color: transparent;
    border-radius: 50%;
    animation: spinner-border 0.75s linear infinite;
}

.spinner-border-sm {
    width: 0.875rem;
    height: 0.875rem;
    border-width: 0.1em;
}

@keyframes spinner-border {
    to {
        transform: rotate(360deg);
    }
}

.align-middle {
    vertical-align: middle;
}
</style>

