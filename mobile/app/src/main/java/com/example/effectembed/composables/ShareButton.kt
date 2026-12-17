package com.example.effectembed.composables

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.FilledIconButton
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import androidx.core.content.FileProvider
import com.example.effectembed.R
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import java.io.FileOutputStream

@Composable
fun ShareButton(bitmap: Bitmap?) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    FilledIconButton(
        onClick = {
            bitmap?.let { bitmap ->
                scope.launch {
                    shareImage(context, bitmap)
                }
            }
        },
        enabled = bitmap != null,
        modifier = Modifier
            .padding(vertical = 4.dp),
        shape = RoundedCornerShape(20.dp)
    ) {
        Icon(
            painter = painterResource(R.drawable.baseline_share_24),
            contentDescription = "Share Logo"
        )
    }
}

suspend fun shareImage(context: Context, bitmap: Bitmap) {
    val uri = withContext(Dispatchers.IO) {
        val imagesFolder = File(context.cacheDir, "images").apply { mkdirs() }
        val file = File(imagesFolder, "stego_image.png")
        FileOutputStream(file).use { stream ->
            bitmap.compress(Bitmap.CompressFormat.PNG, 100, stream)
        }
        FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)
    }
    val sendIntent = Intent(Intent.ACTION_SEND).apply {
        type = "image/png"
        putExtra(Intent.EXTRA_STREAM, uri)
        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
    }
    context.startActivity(Intent.createChooser(sendIntent, "Share Image"))
}