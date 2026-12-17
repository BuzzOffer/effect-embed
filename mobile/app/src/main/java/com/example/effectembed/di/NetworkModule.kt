package com.example.effectembed.di

import com.example.effectembed.auth.model.AuthApiService
import com.example.effectembed.feedback.model.FeedbackApiService
import com.example.effectembed.stego.model.StegoApiService
import com.example.effectembed.stego.model.StegoEffectApiService
import com.google.gson.FieldNamingPolicy
import com.google.gson.Gson
import com.google.gson.GsonBuilder
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import javax.inject.Qualifier
import javax.inject.Singleton

@Qualifier
@Retention(AnnotationRetention.BINARY)
annotation class NodeBackend

@Qualifier
@Retention(AnnotationRetention.BINARY)
annotation class FastAPIBackend

@Module
@InstallIn(SingletonComponent::class)
object NetworkModule {
    @Provides
    @Singleton
    fun provideGson(): Gson {
        return GsonBuilder()
            .setFieldNamingPolicy(FieldNamingPolicy.LOWER_CASE_WITH_UNDERSCORES)
            .create()
    }

    @Provides
    @Singleton
    @NodeBackend
    fun provideRetrofitNode(gson: Gson): Retrofit {
        return Retrofit.Builder()
            .baseUrl("http://10.0.2.2:3000/api/")
            .addConverterFactory(GsonConverterFactory.create(gson))
            .build()
    }

    @Provides
    @Singleton
    @FastAPIBackend
    fun provideRetrofitFastAPI(gson: Gson): Retrofit {
        return Retrofit.Builder()
            .baseUrl("http://10.0.2.2:8000/api/v1/")
            .addConverterFactory(GsonConverterFactory.create(gson))
            .build()
    }

    @Provides
    @Singleton
    fun provideAuthApiService(@NodeBackend retrofit: Retrofit): AuthApiService {
        return retrofit.create(AuthApiService::class.java)
    }

    @Provides
    @Singleton
    fun provideStegoApiService(@NodeBackend retrofit: Retrofit): StegoApiService {
        return retrofit.create(StegoApiService::class.java)
    }

    @Provides
    @Singleton
    fun provideStegoEffectApiService(@FastAPIBackend retrofit: Retrofit): StegoEffectApiService {
        return retrofit.create(StegoEffectApiService::class.java)
    }

    @Provides
    @Singleton
    fun provideFeedbackApiService(@NodeBackend retrofit: Retrofit): FeedbackApiService {
        return retrofit.create(FeedbackApiService::class.java)
    }
}