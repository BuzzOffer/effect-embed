package com.example.effectembed.feedback.model

import com.example.effectembed.core.network.NetworkResponse
import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.Header
import retrofit2.http.POST

interface FeedbackApiService {
    @POST("feedback/create")
    suspend fun createFeedback(
        @Header("Authorization") authHeader: String?,
        @Body reqBody: FeedbackCreation
    ): Response<NetworkResponse>
}