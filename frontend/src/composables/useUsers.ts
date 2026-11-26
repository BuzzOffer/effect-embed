import { UserService } from "@/services/userService"
import type { UserLog, UserUpdate } from "@/types/user"
import { ref } from "vue"

export function useUsers() {
    const users = ref<UserLog[]>([])
    const user = ref<UserLog>()

    const loading = ref<boolean>(false)
    const error = ref<string>('')

    const userService = new UserService()

    const handleError = (err: any) => {
        error.value = err instanceof Error ? err.message: 'An unexpected error occured';
        console.error('Users API error: ', err)
    }

    const fetchUsers = async (): Promise<void> => {
        try {
            loading.value = true;
            const response = await userService.getUserList()

            users.value = response.data.users

            if (response.data.users.length === 0 && response.message) {
                error.value = response.message
            }
        } catch (error) {
            handleError(error)
        } finally {
            loading.value = false;
        }
    }

    const fetchUserById = async (id: string): Promise<void> => {
        try {
            loading.value = true;
            const response = await userService.getUserById(id)

            user.value = response.data.user

            if (!response.data && response.message) {
                error.value = response.message
            }
        } catch (error) {
            handleError(error)
        } finally {
            loading.value = false;
        }
    }

    const updateUser = async (id: string, user: UserUpdate): Promise<void> => {
        try {
            loading.value = true;
            const response = await userService.updateUser(id, user)


            if (!response.data && response.message) {
                error.value = response.message
            }
        } catch (error) {
            handleError(error)
        } finally {
            loading.value = false;
        }
    }


    const deleteUser = async (id: string): Promise<void> => {
        try {
            loading.value = true;
            const response = await userService.deleteUser(id)

            if (!response.data && response.message) {
                error.value = response.message
            }
        } catch (error) {
            handleError(error)
        } finally {
            loading.value = false;
        }
    }

    return {
        users,
        user,
        loading,
        error,

        fetchUsers,
        fetchUserById,
        updateUser,
        deleteUser,
    }
}