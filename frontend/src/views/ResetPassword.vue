<template>
    <div class="view-base flex justify-center items-center">
        <div class="bg-primary rounded-2xl">
            <div class="p-4 w-lg max-w-full flex flex-col">
                <h1 class="self-center font-bold text-5xl m-8 text-text-base">EffectEmbed</h1>
                <hr>
                <h2 class="self-center font-semibold text-3xl m-6 text-text-base">Reset Password</h2>

                <ol class="flex items-start justify-between gap-2 mx-4 mb-6" aria-label="Password reset progress">
                    <li
                        v-for="(label, index) in stepLabels"
                        :key="label"
                        class="flex flex-1 flex-col items-center gap-2 text-center text-sm"
                        :class="step >= index + 1 ? 'font-bold text-primary-var' : 'text-text-base/60'"
                        :aria-current="step === index + 1 ? 'step' : undefined"
                    >
                        <span
                            class="flex size-8 items-center justify-center rounded-full border-2"
                            :class="step >= index + 1 ? 'border-primary-var bg-primary-var text-text-on-primary' : 'border-primary-light'"
                        >{{ index + 1 }}</span>
                        <span>{{ label }}</span>
                    </li>
                </ol>

                <form v-if="step === 1" class="flex flex-col" @submit.prevent="submitEmail">
                    <p class="mx-4 mb-2 text-text-base">Enter the email address associated with your account.</p>
                    <span v-if="errorText" class="py-2 px-4 mx-4 rounded-lg bg-error-var border border-error text-error font-bold">{{ errorText }}</span>
                    <div class="flex flex-col m-4">
                        <label for="reset-email" class="text-md mb-1">Email</label>
                        <input
                            id="reset-email"
                            v-model="email"
                            class="input-base"
                            :class="emailError ? 'border-error!' : ''"
                            type="email"
                            autocomplete="email"
                            required
                        >
                        <span v-if="emailError" class="text-sm font-bold text-error mt-1 mx-1">{{ emailError }}</span>
                    </div>
                    <div class="m-4">
                        <button class="button-base w-full!" type="submit">Send verification code</button>
                    </div>
                </form>

                <form v-else-if="step === 2" class="flex flex-col" @submit.prevent="submitOtp">
                    <p class="mx-4 mb-2 text-text-base">Enter the 6-digit verification code sent to {{ email }}.</p>
                    <span v-if="errorText" class="py-2 px-4 mx-4 rounded-lg bg-error-var border border-error text-error font-bold">{{ errorText }}</span>
                    <div class="flex flex-col m-4">
                        <label for="reset-otp" class="text-md mb-1">Verification code</label>
                        <input
                            id="reset-otp"
                            v-model="otp"
                            class="input-base"
                            :class="otpError ? 'border-error!' : ''"
                            type="text"
                            inputmode="numeric"
                            autocomplete="one-time-code"
                            maxlength="6"
                            pattern="[0-9]{6}"
                            required
                        >
                        <span v-if="otpError" class="text-sm font-bold text-error mt-1 mx-1">{{ otpError }}</span>
                    </div>
                    <div class="flex justify-between m-2">
                        <button class="secondary-button-base" type="button" @click="goBack">Back</button>
                        <button class="button-base" type="submit">Verify code</button>
                    </div>
                </form>

                <form v-else class="flex flex-col" @submit.prevent="submitNewPassword">
                    <p class="mx-4 mb-2 text-text-base">Choose a new password for your account.</p>
                    <span v-if="errorText" class="py-2 px-4 mx-4 rounded-lg bg-error-var border border-error text-error font-bold">{{ errorText }}</span>
                    <div class="flex flex-col m-4">
                        <label for="new-password" class="text-md mb-1">New password</label>
                        <input
                            id="new-password"
                            v-model="password"
                            class="input-base"
                            :class="passwordError ? 'border-error!' : ''"
                            type="password"
                            autocomplete="new-password"
                            required
                        >
                        <span v-if="passwordError" class="text-sm font-bold text-error mt-1 mx-1">{{ passwordError }}</span>
                    </div>
                    <div class="flex flex-col m-4">
                        <label for="confirm-password" class="text-md mb-1">Confirm new password</label>
                        <input
                            id="confirm-password"
                            v-model="confirmPassword"
                            class="input-base"
                            :class="confirmPasswordError ? 'border-error!' : ''"
                            type="password"
                            autocomplete="new-password"
                            required
                        >
                        <span v-if="confirmPasswordError" class="text-sm font-bold text-error mt-1 mx-1">{{ confirmPasswordError }}</span>
                    </div>
                    <div class="flex justify-between m-2">
                        <button class="secondary-button-base" type="button" @click="goBack">Back</button>
                        <button class="button-base" type="submit">Reset password</button>
                    </div>
                </form>

                <p class="p-4 self-center w-fit text-lg">
                    <a href="/login" class="font-bold text-primary-var hover:text-primary-var/70 active:text-primary-var/50">Return to login</a>
                </p>
            </div>
        </div>
    </div>
    <div v-if="loading" class="fixed inset-0 bg-black opacity-50 flex items-center justify-center z-50">
        <i class="fi fi-br-spinner animate-spin text-primary text-9xl"></i>
    </div>
</template>

<script setup lang="ts">
import { isValidEmail } from '@/utils/validations';
import { onUnmounted, ref } from 'vue';
import { useAuth } from '@/composables/useAuth';
import { useRouter } from 'vue-router';

type ResetStep = 1 | 2 | 3;

const stepLabels = ['Email', 'Verify', 'Reset'];
const step = ref<ResetStep>(1);
const email = ref('');
const otp = ref('');
const password = ref('');
const confirmPassword = ref('');
const emailError = ref('');
const otpError = ref('');
const passwordError = ref('');
const confirmPasswordError = ref('');
const resetToken = ref('')
const errorText = ref('')
const currentUserEmail = ref('')

const { loading, error, resetPassword, verifyOtp, updatePassword } = useAuth()
const router = useRouter()

const submitEmail = async () => {
    emailError.value = '';
    errorText.value = ''
    if (!isValidEmail(email.value.trim())) {
        emailError.value = 'Invalid email format!';
        return;
    }

    email.value = email.value.trim();
    const response = await resetPassword(email.value)
    if (!response || !response.success) {
        errorText.value = error.value
        return
    }
    errorText.value = ''
    currentUserEmail.value = response.data.email
    step.value = 2;
};

const submitOtp = async () => {
    otpError.value = '';
    errorText.value = ''
    if (!/^\d{6}$/.test(otp.value)) {
        otpError.value = 'Enter the 6-digit verification code.';
        return;
    }
    const response = await verifyOtp(currentUserEmail.value, otp.value)
    if (!response || !response.success) {
        errorText.value = error.value
        return
    }
    resetToken.value = response.data.token
    errorText.value = ''
    step.value = 3;
};

const submitNewPassword = async () => {
    passwordError.value = '';
    confirmPasswordError.value = '';
    errorText.value = ''

    if (password.value.length < 6) {
        passwordError.value = 'Password must be a minimum of 6 characters!';
    }
    if (password.value !== confirmPassword.value) {
        confirmPasswordError.value = 'Passwords do not match!';
    }
    if (passwordError.value || confirmPasswordError.value) {
        return;
    }
    const updatePayload = {
        reset_token: resetToken.value,
        new_password: password.value
    }
    const response = await updatePassword(updatePayload)
    if (!response || !response.success) {
        errorText.value = error.value
        return
    }
    errorText.value = ''
    resetToken.value = ''
    router.push('/login')
};

onUnmounted(() => {
    resetToken.value = ''
})

const goBack = () => {
    if (step.value === 3) {
        passwordError.value = '';
        confirmPasswordError.value = '';
        step.value = 2;
    } else if (step.value === 2) {
        otpError.value = '';
        step.value = 1;
    }
};

</script>