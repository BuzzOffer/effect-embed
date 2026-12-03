import { AuthService } from "@/services/authService";
import { useAuthStore } from "@/stores/authStore";
import type { LoginCredentials, RegisterCredentials, ResetPasswordResponse, UpdatePasswordPayload, UpdatePasswordResponse, VerifyOTPResponse } from "@/types/auth";
import { ref } from "vue";
import { useRouter } from "vue-router";

export function useAuth() {
    const loading = ref<boolean>(false);
    const error = ref<string>('');

    const authService = new AuthService()
    const authStore = useAuthStore()
    const router = useRouter()

    const handleError = (err: any) => {
        error.value = err instanceof Error ? err.message: 'An unexpected error occured';
        console.error('Auth API error: ', err)
    }

    const login = async (credentials: LoginCredentials, rememberMe: boolean = false): Promise<void> => {
        try {
            loading.value = true;
            const response = await authService.loginUser(credentials);

            if (!response.success && response.message) {
                error.value = response.message
                return
            }

            if (response.data.user && response.data.token) {
                authStore.setAuthData(response.data.user, response.data.token, rememberMe);
                router.push('/home')
            }
        } catch (error) {
            handleError(error)
        } finally {
            loading.value = false;
        }
    }

    const register = async (credentials: RegisterCredentials): Promise<void> => {
        try {
            loading.value = true;
            const response = await authService.registerUser(credentials);

            if (!response.success && response.message) {
                error.value = response.message
                return
            }

            if (response.data) {
                router.push('/login')
            }
        } catch (error) {
            handleError(error)
        } finally {
            loading.value = false;
        }
    }

    const resetPassword = async (email: string): Promise<ResetPasswordResponse | null> => {
        try {
            loading.value = true;
            const response = await authService.resetPasswordService(email);

            if (!response.success && response.message) {
                error.value = response.message
            }
            return response
        } catch (error) {
            handleError(error)
            return null
        } finally {
            loading.value = false;
        }
    }

    const verifyOtp = async (email: string, otp: string): Promise<VerifyOTPResponse | null> => {
        try {
            loading.value = true;
            const response = await authService.verifyOtpService(email, otp);

            if (!response.success && response.message) {
                error.value = response.message
            }
            return response
        } catch (error) {
            handleError(error)
            return null
        } finally {
            loading.value = false;
        }
    }

    const updatePassword = async (payload: UpdatePasswordPayload): Promise<UpdatePasswordResponse | null> => {
        try {
            loading.value = true;
            const response = await authService.updatePasswordService(payload);

            if (!response.success && response.message) {
                error.value = response.message
            }
            return response
        } catch (error) {
            handleError(error)
            return null
        } finally {
            loading.value = false;
        }
    }

    return {
        loading,
        error,

        login,
        register,
        resetPassword,
        verifyOtp,
        updatePassword
    }
}