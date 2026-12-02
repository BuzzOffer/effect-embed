package com.example.effectembed.feedback.model

import com.example.effectembed.core.network.NetworkResponse
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import javax.inject.Inject

class RemoteFeedbackDataSource @Inject constructor(private val apiService: FeedbackApiService) {
    suspend fun createFeedback(token: String?, userId: String, rating: Int, comment: String): Result<NetworkResponse> {
        return withContext(Dispatchers.IO) {
            try {
                val requestData = FeedbackCreation(userId, rating, comment)
                val response = apiService.createFeedback(token, requestData)
                if (response.isSuccessful && response.body() != null) {
                    Result.success(response.body()!!)
                } else {
                    Result.failure(Exception("Server error: ${response.code()}"))
                }
            } catch (e: Exception) {
                Result.failure(e)
            }
        }
    }
}