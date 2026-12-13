import { TestService } from "@/services/testService"
import type { TestInfo, TestResponseItem, TestResponseItemDetail, TestResultCreation, TestResults } from "@/types/test";
import { ref } from "vue";

export function useTest() {
    const test_results = ref<TestResponseItem[]>([])
    const test_result = ref<TestResponseItemDetail>()
    const loading = ref<boolean>(false)
    const error = ref<string>('')

    const testService = new TestService()

    const handleError = (err: any) => {
        error.value = err instanceof Error ? err.message: 'An unexpected error occured';
        console.error('Test API error: ', err)
    }

    const runTest = async (imageData: FormData): Promise<TestInfo> => {
        try {
            loading.value = true
            const response = await testService.runTestService(imageData)
            return response
        } catch (error) {
            handleError(error)
            return {
                task_id: "",
                status: "An error occurred"
            }
        } finally {
            loading.value = false
        }
    }

    const pollTestResults = async (id: string): Promise<TestResults> => {
        try {
            loading.value = true
            const response = await testService.pollTestResultsService(id)
            return response;
        } catch (error) {
            handleError(error)
            return {
                "state": 'ERROR'
            }
        } finally {
            loading.value = false
        }
    }

    const getTestResults = async (): Promise<void> => {
        try {
            loading.value = true
            const response = await testService.getTestResultsList()

            test_results.value = response.data.test_results

            if (response.data.test_results.length === 0 && response.message) {
                error.value = response.message
            }
        } catch (error) {
            handleError(error)
        } finally {
            loading.value = false
        }
    }

    const getTestResultById = async (id: string): Promise<void> => {
        try {
            loading.value = true
            const response = await testService.getTestResultByIdService(id)

            test_result.value = response.data.test_result

            if (!response.data && response.message) {
                error.value = response.message
            }
        } catch (error) {
            handleError(error)
        } finally {
            loading.value = false
        }
    }

    const createTestResult = async (testResult: TestResultCreation): Promise<void> => {
        try {
            loading.value = true;
            const response = await testService.createTestResultService(testResult)


            if (!response.data && response.message) {
                error.value = response.message
            }
        } catch (error) {
            handleError(error)
        } finally {
            loading.value = false;
        }
    }

    const deleteTestResult = async (id: string): Promise<void> => {
        try {
            loading.value = true;
            const response = await testService.deleteTestResultService(id)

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
        test_results,
        test_result,
        loading,
        error,

        runTest,
        pollTestResults,
        getTestResults,
        getTestResultById,
        createTestResult,
        deleteTestResult,
    }
}