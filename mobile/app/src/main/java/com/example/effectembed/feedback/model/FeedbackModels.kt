package com.example.effectembed.feedback.model

data class FeedbackCreation(
    val userId: String,
    val rating: Int,
    val comment: String
)