<template>
    <div class="view-base">
        <h1 class="page-header pb-10">Users</h1>
        <table v-if="!loading && users.length !== 0"  class="border border-background bg-surface">
            <thead class="bg-primary">
                <tr class="border">
                    <th class="table-cell">ID</th>
                    <th class="table-cell">Username</th>
                    <th class="table-cell">Email</th>
                    <th class="table-cell">Role</th>
                    <th class="table-cell">Created At</th>
                    <th class="table-cell">Actions</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="log in users" :key="log.id" class="border">
                    <td class="table-cell">{{ log.id }}</td>
                    <td class="table-cell">{{ log.username }}</td>
                    <td class="table-cell">{{ log.email }}</td>
                    <td class="table-cell">{{ snakeToTitle(log.role) }}</td>
                    <td class="table-cell">{{ formatTimestamp(log.created_at) }}</td>
                    <td class="table-cell">
                        <div v-if="authStore.user?.id !== log.id" class="flex flex-row gap-2">
                            <button class="cursor-pointer" @click="openEdit(log)">
                                <i class="fi fi-rr-pencil text-secondary hover:text-secondary/80 active:text-secondary/90"></i>
                            </button>
                            <button class="cursor-pointer" @click="openDelete(log.id)">
                                <i class="fi fi-rs-trash text-error hover:text-error/80 active:text-error/90"></i>
                            </button>
                        </div>
                        
                    </td>
                </tr>
            </tbody>
        </table>
        <div v-else>
            <p>No users found.</p>
        </div>
    </div>
    <dialog ref="editDialog" class="dialog-base">
        <h1 class="text-2xl font-bold m-2">Edit User</h1>
        <div class="flex flex-col m-2 mt-4">
            <label class="text-md mb-1">Username</label>
            <input class="input-base" type="text" v-model="username">
        </div>
        <div class="flex flex-col m-2 mt-4">
            <label class="text-md mb-1">Role</label>
            <select v-model="userRole" class="input-base w-sm">
                <option v-for="role in userRoles" :value="role">{{ snakeToTitle(role) }}</option>
            </select>
        </div>
        <div class="mt-6 flex justify-end gap-3">
            <button class="secondary-button-base" @click="cancelEdit">Cancel</button>
            <button class="button-base" @click="handleSave">Save Changes</button>
        </div>
    </dialog>
    <!-- <dialog ref="deleteDialog" class="justify-self-center self-center rounded-xl">
        <div class="bg-slate-50 p-10 rounded-xl">
            <h1 class="text-2xl font-bold m-4">Are you sure you want to delete this user?</h1>
            <p class="text-lg mx-4 my-2">The changes cannot be undone.</p>
            <div class="flex flex-row justify-end gap-4">
                <button class="secondary-button-base" @click="cancelDelete">No</button>
                <button class="red-button-base" @click="handleDelete">Yes</button>
            </div>
        </div>
    </dialog> -->
    <DialogBox v-model="showDeleteDialog" title="Delete User" message="Are you sure you want to delete this user? The changes cannot be undone." confirm-label="Delete" @confirm="handleDelete" />
    <DialogBox v-model="showDeleteErrorDialog" title="Invalid Delete" message="You may not delete users with stego logs." :show-cancel="false" />

    <div v-if="loading" class="fixed inset-0 bg-black opacity-50 flex items-center justify-center z-50">
        <i class="fi fi-br-spinner animate-spin text-blue-800 text-9xl"></i>
    </div>
</template>

<script setup lang="ts">
import DialogBox from '@/components/DialogBox.vue';
import { useUsers } from '@/composables/useUsers';
import { useAuthStore } from '@/stores/authStore';
import type { UserLog } from '@/types/user';
import { capitalizeString, formatTimestamp, snakeToTitle, toSnakeCase } from '@/utils/helpers';
import { onMounted, ref } from 'vue';

const { users, loading, error, fetchUsers, fetchUserById, updateUser, deleteUser } = useUsers()
const authStore = useAuthStore()

const editDialog = ref<HTMLDialogElement | null>(null)
const showErrorEdit = ref(false)
// const deleteDialog = ref<HTMLDialogElement | null>(null)
const showDeleteDialog = ref(false)
const showDeleteErrorDialog = ref(false)
const deletingUserId = ref<string>('')
const username = ref('')
const userRole = ref('')
const editingUserId = ref('')
const editingUser = ref()

const userRoles = ref(['admin', 'user'])

onMounted(async () => {
    await fetchUsers()
})

const openEdit = (user: UserLog) => {
    editingUser.value = user
    username.value = editingUser.value.username
    userRole.value = editingUser.value.role
    editDialog.value?.showModal()
}

const cancelEdit = () => {
    editingUserId.value = ''
    username.value = ''
    editDialog.value?.close()
}

const handleSave = async () => {
    if (username.value === '') {
        showErrorEdit.value = true
        return
    }
    if (userRole.value !== 'admin' && userRole.value !== 'user') {
        showErrorEdit.value = true
        return
    }
    await updateUser(editingUser.value.id, {
        username: username.value,
        role: userRole.value.toLowerCase()
    })
    await fetchUsers()
    cancelEdit()
}

const openDelete = (id: string) => {
    deletingUserId.value = id
    showDeleteDialog.value = true
}

const cancelDelete = () => {
    deletingUserId.value = ''
    showDeleteDialog.value = false
}

const handleDelete = async () => {
    //TODO: Add error handling for deleting users with stego logs
    await deleteUser(deletingUserId.value)
    await fetchUsers()
    cancelDelete()
}

</script>