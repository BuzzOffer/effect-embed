package com.example.effectembed.stego.domain

import android.R
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.util.Log
import com.example.effectembed.core.utils.Resource
import com.example.effectembed.stego.effects.StegoEffect
import com.example.effectembed.stego.model.StegoApiService
import com.example.effectembed.stego.model.StegoEffectApiService
import okhttp3.MediaType.Companion.toMediaTypeOrNull
import okhttp3.MultipartBody
import okhttp3.RequestBody.Companion.toRequestBody
import java.io.ByteArrayOutputStream
import javax.inject.Inject
import kotlin.io.encoding.Base64

class StegoEngine @Inject constructor(private val apiService: StegoEffectApiService) {
    private val cryptoEngine = CryptoEngine(KeyManager())
//    var stegoEffect: StegoEffect
//
//    constructor(stegoEffect: StegoEffect) {
//        this.stegoEffect = stegoEffect
//    }

//    fun setEffect(effect: StegoEffect) {
//        stegoEffect = effect
//    }

    suspend fun embedData(coverImage: Bitmap?, data: String, effect: String, passkey: String): Bitmap? {
        if (coverImage == null) {
            return null
        }

        val stream = ByteArrayOutputStream()
        val workingBitmap = coverImage.copy(Bitmap.Config.ARGB_8888, true)

        workingBitmap.compress(Bitmap.CompressFormat.PNG, 100, stream)
        val byteArray = stream.toByteArray()

        val requestFile = byteArray.toRequestBody("image/png".toMediaTypeOrNull(), 0, byteArray.size)
        val imagePart = MultipartBody.Part.createFormData("image", "upload.png", requestFile)

        val encryptedData = cryptoEngine.encrypt(data, passkey)
        val encodedPayload = Base64.encode(encryptedData)
        val payloadPart = encodedPayload.toRequestBody("text/plain".toMediaTypeOrNull())
        val effectPart = effect.toRequestBody("text/plain".toMediaTypeOrNull())

        val response = apiService.embedImage(imagePart, payloadPart, effectPart)
//        val resultBitmap = stegoEffect.embed(workingBitmap, encryptedData)
        if (response.isSuccessful) {
            val responseBody = response.body()
            if (responseBody != null) {
                val inputStream = responseBody.byteStream()
                return BitmapFactory.decodeStream(inputStream)
            }
        } else {
            throw Error("Error while embedding: " + response.message())
        }
        return null
    }

    suspend fun extractData(stegoImage: Bitmap?, effect: String, passkey: String): String? {
        if (stegoImage == null) {
            return null
        }

        val stream = ByteArrayOutputStream()

        val workingBitmap = stegoImage.copy(Bitmap.Config.ARGB_8888, true)
        workingBitmap.compress(Bitmap.CompressFormat.PNG, 100, stream)
        val byteArray = stream.toByteArray()

        val requestFile = byteArray.toRequestBody("image/png".toMediaTypeOrNull(), 0, byteArray.size)
        val imagePart = MultipartBody.Part.createFormData("image", "upload.png", requestFile)

        val effectPart = effect.toRequestBody("text/plain".toMediaTypeOrNull())

        val response = apiService.extractImage(imagePart,effectPart)
//        val resultBitmap = stegoEffect.embed(workingBitmap, encryptedData)
        if (response.isSuccessful) {
            val responseBody = response.body()
            if (responseBody != null) {
                val inputStream = responseBody.byteStream()
                val rawMessage = inputStream.readBytes()
                Log.d("StegoEngine", "Extracted raw message: ${rawMessage.contentToString()}")
                val decryptedMessage = cryptoEngine.decrypt(rawMessage, passkey)
                return decryptedMessage
            }
        } else {
            throw Error("Error while extracting")
        }
        return null
    }
}