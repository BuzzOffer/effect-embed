import type { TestInfo, TestResponseItem, TestResultCreation, TestResultDetailResponse, TestResultResponse, TestResults, TestResultShortResponse } from "@/types/test"
import { getAuthHeaders, handleResponse } from "@/utils/api"

export class TestService {
    private baseTestUrl: string
    private baseTestResultUrl: string

    constructor() {
        const fastBaseUrl = `${import.meta.env.VITE_TEST_PIPELINE_API_URL}/api/v1`
        const nodeBaseUrl = `${import.meta.env.VITE_BACKEND_API_URL}/api`
        if (!fastBaseUrl) {
            throw new Error('VITE_TEST_PIPELINE_API_URL environment variable is not set')
        }

        this.baseTestUrl = `${fastBaseUrl}/test`
        this.baseTestResultUrl = `${nodeBaseUrl}/test-results`
    }

    async runTestService(imageData: FormData): Promise<TestInfo> {
        const response = await fetch(`${this.baseTestUrl}`,  {
            method: 'POST',
            body: imageData
        })
        return handleResponse(response)
    }

    async pollTestResultsService(id: string): Promise<TestResults> {
        const response = await fetch(`${this.baseTestUrl}/status/${id}`)
        return handleResponse(response)
    }

    async getTestResultsList(): Promise<TestResultResponse> {
        const response = await fetch(`${this.baseTestResultUrl}`, {
            headers: getAuthHeaders(),
        })
        return handleResponse(response)
    }

    async getTestResultByIdService(id: string): Promise<TestResultDetailResponse> {
        const response = await fetch(`${this.baseTestResultUrl}/${id}`, {
            headers: getAuthHeaders(),
        })
        return handleResponse(response)
    }

    async createTestResultService(testResult: TestResultCreation): Promise<TestResultShortResponse> {
        const response = await fetch(`${this.baseTestResultUrl}/create`,  {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(testResult),
        })
        return handleResponse(response)
    }

    async deleteTestResultService(id: string): Promise<TestResultShortResponse> {
        const response = await fetch(`${this.baseTestResultUrl}/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
        })
        return handleResponse(response)
    }
}