<template>
    <div class="view-base flex justify-center items-center">
        <div class="bg-primary rounded-2xl">
            <div class="p-4 w-lg flex flex-col">
                <form @submit.prevent="submitCredentials" class="flex flex-col">
                    <h1 class="self-center font-bold text-5xl m-8 text-text-base">EffectEmbed</h1>
                    <hr>
                    <h1 class="self-center font-semibold text-3xl m-6 text-text-base">Create An Account</h1>
                    <div class="flex flex-col m-4">
                        <label class="text-md mb-1">Username</label>
                        <input class="input-base" type="text" v-model="email">
                    </div>
                    <div class="flex flex-col m-4">
                        <label class="text-md mb-1">Email</label>
                        <input class="input-base" type="text" v-model="email">
                    </div>
                    <div class="flex flex-col m-4">
                        <label class="text-md mb-1">Password</label>
                        <input class="input-base" type="password" v-model="password">
                    </div>
                    <div class="flex flex-col m-4">
                        <label class="text-md mb-1">Confirm Password</label>
                        <input class="input-base" type="password" v-model="password">
                    </div>
                    <button class="m-2 button-base self-end" type="submit">Register</button>
                </form>
                <p class="p-4 self-center w-fit">Have an account? <a href="/login" class="text-text-on-primary hover:text-text-on-primary/70 active:text-text-on-primary/50">Login.</a></p>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { useAuth } from '@/composables/useAuth';
import { isValidEmail } from '@/utils/validations';
import { ref } from 'vue';

const { loading, error, login } = useAuth();

const email = ref('');
const password = ref('');
const rememberMe = ref(false);
const errorMessage = ref('');
const invalidCredentials = ref(false);

const submitCredentials = async () => {
    invalidCredentials.value = false;
    if (!isValidEmail(email.value)) {
        invalidCredentials.value = true;
        errorMessage.value = 'Invalid email format!';
        return
    }
    const credentials = {
        email: email.value,
        password: password.value,
    }
    await login(credentials, rememberMe.value)
}

</script>