package com.example.effectembed.feedback.model

import com.example.effectembed.auth.model.SessionManager
import com.example.effectembed.core.network.NetworkResponse
import javax.inject.Inject

interface IFeedbackRepository {
    suspend fun createFeedback(rating: Int, comment: String): Result<NetworkResponse>
}

class FeedbackRepository @Inject constructor(
    private val remoteDataSource: RemoteFeedbackDataSource,
    private val sessionManager: SessionManager
) : IFeedbackRepository {
    override suspend fun createFeedback(rating: Int, comment: String): Result<NetworkResponse> {
        val token = sessionManager.getUserInfo().token
        val authHeader = "Bearer $token"
        val userId = sessionManager.getUserInfo().id
        return remoteDataSource.createFeedback(authHeader, userId, rating, comment)
    }
}