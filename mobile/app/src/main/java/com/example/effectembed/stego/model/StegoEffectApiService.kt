package com.example.effectembed.stego.model
import okhttp3.MultipartBody
import okhttp3.RequestBody
import okhttp3.ResponseBody
import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.Header
import retrofit2.http.Multipart
import retrofit2.http.POST
import retrofit2.http.Part

interface StegoEffectApiService {
    @Multipart
    @POST("embed")
    suspend fun embedImage(
        @Part image: MultipartBody.Part,
        @Part("encrypted_payload") encrypted_payload: RequestBody,
        @Part("effect_type") effect_type: RequestBody
    ): Response<ResponseBody>

    @Multipart
    @POST("extract")
    suspend fun extractImage(
        @Part image: MultipartBody.Part,
        @Part("effect_type") effect_type: RequestBody
    ): Response<ResponseBody>
}