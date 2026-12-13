<template>
    <div class="view-base flex justify-center items-center">
        <div class="bg-primary rounded-2xl">
            <div class="p-4 w-lg flex flex-col">
                <form @submit.prevent="submitCredentials" class="flex flex-col">
                    <h1 class="self-center font-bold text-5xl m-8 text-text-base">EffectEmbed</h1>
                    <hr>
                    <h1 class="self-center font-semibold text-3xl m-6 text-text-base">Create An Account</h1>
                    <span v-if="invalidCredentials" class="py-2 px-4 mx-4 rounded-lg bg-error-var border border-error text-error font-bold">{{ errorMessage }}</span>
                    <div class="flex flex-col m-4">
                        <label class="text-md mb-1">Username</label>
                        <input class="input-base" type="text" v-model="username">
                    </div>
                    <div class="flex flex-col m-4">
                        <label class="text-md mb-1">Email</label>
                        <input class="input-base" :class="emailError ? 'border-error!' : ''" type="text" v-model="email">
                        <span v-if="emailError" class="text-sm font-bold text-error mt-1 mx-1">{{ emailError }}</span>
                    </div>
                    <div class="flex flex-col m-4">
                        <label class="text-md mb-1">Password</label>
                        <input class="input-base" :class="passwordError ? 'border-error!' : ''" type="password" v-model="password">
                        <span v-if="passwordError" class="text-sm font-bold text-error mt-1 mx-1">{{ passwordError }}</span>
                    </div>
                    <div class="flex flex-col m-4">
                        <label class="text-md mb-1">Confirm Password</label>
                        <input class="input-base" :class="confirmPasswordError ? 'border-error!' : ''" type="password" v-model="confirmPassword">
                        <span v-if="confirmPasswordError" class="text-sm font-bold text-error mt-1 mx-1">{{ confirmPasswordError }}</span>
                    </div>
                    <div class="m-4">
                        <button class="button-base self-center w-full!" type="submit">Register</button>
                    </div>
                </form>
                <p class="p-4 self-center w-fit text-lg">Have an account? <a href="/login" class="font-bold text-primary-var hover:text-primary-var/70 active:text-primary-var/50">Login.</a></p>
            </div>
        </div>
    </div>
    <div v-if="loading" class="fixed inset-0 bg-black opacity-50 flex items-center justify-center z-50">
        <i class="fi fi-br-spinner animate-spin text-blue-800 text-9xl"></i>
    </div>
</template>

<script setup lang="ts">
import { useAuth } from '@/composables/useAuth';
import { isValidEmail } from '@/utils/validations';
import { ref } from 'vue';

const { loading, error, register } = useAuth();

const username = ref('')
const email = ref('');
const password = ref('');
const confirmPassword = ref('')
const emailError = ref('')
const passwordError = ref('')
const confirmPasswordError = ref('')
const invalidCredentials = ref(false)
const errorMessage = ref('')

const submitCredentials = async () => {
    invalidCredentials.value = false
    errorMessage.value = ''
    emailError.value = ''
    passwordError.value = ''
    confirmPasswordError.value = ''
    if (password.value.length < 6) {
        passwordError.value = "Password must be a minimum of 6 characters!"
    }
    if (password.value.trim() !== confirmPassword.value.trim()) {
        confirmPasswordError.value = "Passwords do not match!"
    }
    if (!isValidEmail(email.value)) {
        emailError.value = "Invalid email format!"
    }
    if (!emailError.value && !passwordError.value && !confirmPasswordError.value) {
        const credentials = {
            username: username.value,
            email: email.value,
            password: password.value,
            role: 'user'
        }
        await register(credentials)
        if (error.value) {
            invalidCredentials.value = true
            errorMessage.value = error.value
        }
    }
}

</script>