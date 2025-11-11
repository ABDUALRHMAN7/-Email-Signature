<script setup lang="ts">
import { computed } from 'vue';
import { usePage } from '@inertiajs/vue3';
import Checkbox from '@/Components/Checkbox.vue';
import GuestLayout from '@/Layouts/GuestLayout.vue';
import InputError from '@/Components/InputError.vue';
import { Head, Link, useForm } from '@inertiajs/vue3';
import { store } from '@/routes/login';

defineProps({
    canResetPassword: {
        type: Boolean,
    },
    status: {
        type: String,
    },
});

const page = usePage();
const locale = computed(() => (page.props.locale as string) || 'ar');

const form = useForm({
    email: '',
    password: '',
    remember: false,
});

const submit = () => {
    form.post(store.url(), {
        onFinish: () => form.reset('password'),
    });
};
</script>
<style scoped>
.login-card {
    background-color: #ffffff;
    border-radius: 16px;
    padding: 3rem 2.5rem;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
    width: 100%;
    max-width: 500px;
    margin: 0 auto;
}

.login-logo {
    width: 100%;
    max-width: 200px;
    height: auto;
    margin: 0 auto;
    display: block;
}

.university-name-ar {
    font-size: 1.5rem;
    font-weight: 700;
    color: #1f2937;
    margin-bottom: 0.25rem;
}

.university-name-en {
    font-size: 0.875rem;
    color: #6b7280;
    margin: 0;
}

.btn-login {
    background-color: #023e2c;
    border-color: #023e2c;
    color: #fff;
    font-weight: 600;
    min-height: 38px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.btn-login:hover:not(:disabled) {
    background-color: #012e22;
    border-color: #012e22;
}

.btn-login:disabled {
    opacity: 0.65;
    cursor: not-allowed;
}

.btn-login .indicator-label,
.btn-login .indicator-progress {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
}
</style>

<template>
    <GuestLayout>
        <Head title="تسجيل الدخول" />
        <div class="login-card">
            <!--begin::Logo and University Name-->
            <div class="mb-8 text-center">
                <img alt="Logo" src="/images/logo_s01 (1).svg" class="login-logo mb-4" />
            </div>
            <!--end::Logo and University Name-->

            <!--begin::Status Message-->
            <div v-if="status" class="mb-4 text-sm font-medium text-green-600">
                {{ status }}
            </div>
            <!--end::Status Message-->

            <!--begin::Form-->
            <form @submit.prevent="submit" class="form w-100" novalidate="novalidate" id="kt_sign_in_form">
                <!--begin::Heading-->
                <div class="text-center mb-8">
                    <!--begin::Title-->
                    <h1 class="mb-3 text-dark fw-bolder">تسجيل الدخول</h1>
                    <!--end::Title-->
                    <!--begin::Subtitle-->
                    <div class="text-gray-500 fw-semibold fs-6">فضلا ادخل بياناتك</div>
                    <!--end::Subtitle-->
                </div>
                <!--end::Heading-->

                <!--begin::Input group-->
                <div class="mb-6 fv-row">
                    <!--begin::Email-->
                    <input 
                        type="text" 
                        placeholder="البريد الالكتروني" 
                        name="email" 
                        autocomplete="off" 
                        class="form-control fs-7" 
                        v-model="form.email"
                        required
                        autofocus
                        dir="rtl"
                        style="text-align: right; direction: rtl;"
                    />
                    <InputError class="mt-2" :message="form.errors.email" />
                    <!--end::Email-->
                </div>
                <!--end::Input group-->

                <!--begin::Input group-->
                <div class="mb-4 fv-row">
                    <!--begin::Password-->
                    <input 
                        type="password" 
                        placeholder="كلمة المرور" 
                        name="password" 
                        autocomplete="off" 
                        class="form-control fs-7"
                        v-model="form.password"
                        required
                        dir="rtl"
                        style="text-align: right; direction: rtl;"
                    />
                    <InputError class="mt-2" :message="form.errors.password" />
                    <!--end::Password-->
                </div>
                <!--end::Input group-->

                <!--begin::Wrapper-->
                <div class="mb-6">
                    <Checkbox label="تذكرني" v-model:checked="form.remember" />
                </div>
                <!--end::Wrapper-->

                <!--begin::Submit button-->
                <div class="d-grid">
                    <button 
                        type="submit" 
                        id="kt_sign_in_submit" 
                        class="btn btn-login btn-sm"
                        :disabled="form.processing"
                    >
                        <span v-if="!form.processing" class="indicator-label">دخول</span>
                        <span v-else class="indicator-progress">
                            <span>من فضلك انتظر...</span>
                            <span class="spinner-border spinner-border-sm ms-2"></span>
                        </span>
                    </button>
                </div>
                <!--end::Submit button-->
            </form>
            <!--end::Form-->
        </div>
    </GuestLayout>
</template>
