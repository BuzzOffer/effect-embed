package com.example.effectembed.auth.views

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedSecureTextField
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.LinkAnnotation
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextLinkStyles
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withLink
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.example.effectembed.R
import com.example.effectembed.auth.model.UserInfo
import com.example.effectembed.core.utils.Resource
import com.example.effectembed.ui.theme.EffectEmbedTheme

@Composable
fun LoginPage(
    onNavigateToRegister: () -> Unit,
    onLoginClicked: () -> Unit,
    goToHome: () -> Unit,
    loginState: Resource<UserInfo?>,
    errorText: String,
    emailState: TextFieldState,
    passwordState: TextFieldState
) {
    Surface(
        modifier = Modifier.fillMaxSize(),
        color = MaterialTheme.colorScheme.background
    ) {
        Column(
            modifier = Modifier.fillMaxSize(),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.padding(bottom = 24.dp)
            ) {
                Icon(
                    painter = painterResource(R.drawable.effect_embed_logo),
                    contentDescription = "App Logo",
                    modifier = Modifier.size(100.dp),
                    tint = MaterialTheme.colorScheme.primary,
                )
                Text(
                    text = "EffectEmbed",
                    style = MaterialTheme.typography.displayMedium,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.padding(top = 16.dp),
                )
            }
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surfaceContainer,
                modifier = Modifier
                    .fillMaxWidth(0.9f)
                    .padding(16.dp)
            ) {
                Column(
                    verticalArrangement = Arrangement.Center,
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.padding(24.dp),
                ) {
                    Text(
                        text = "Welcome Back",
                        style = MaterialTheme.typography.headlineMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier.padding(bottom = 24.dp),
                    )
                    OutlinedTextField(
                        state = emailState,
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(bottom = 16.dp),
                        label = { Text("Email") },
                        leadingIcon = {
                            Icon(
                                painter = painterResource(R.drawable.outline_email_24),
                                contentDescription = "Email logo",
                                tint = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    )
                    OutlinedSecureTextField(
                        state = passwordState,
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(bottom = 16.dp),
                        label = { Text("Password") },
                        leadingIcon = {
                            Icon(
                                painter = painterResource(R.drawable.outline_password_24),
                                contentDescription = "Password logo",
                                tint = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        },
                    )
                    Button(
                        onClick = { onLoginClicked() },
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(top = 8.dp),
                        shape = RoundedCornerShape(20.dp)
                    ) {
                        Icon(
                            painter = painterResource(R.drawable.baseline_login_24),
                            contentDescription = "Login Logo",
                            modifier = Modifier.size(24.dp),
                        )
                        Text(
                            text = "Login",
                            style = MaterialTheme.typography.titleMedium,
                            modifier = Modifier.padding(start = 8.dp, top = 8.dp, bottom = 8.dp)
                        )
                    }
                    Text(
                        text = buildAnnotatedString {
                            append("First time user? ")
                            val clickableLink = LinkAnnotation.Clickable(
                                tag = "REGISTER_PAGE",
                                styles = TextLinkStyles(
                                    style = SpanStyle(
                                        color = MaterialTheme.colorScheme.primary,
                                        fontWeight = FontWeight.Bold
                                    )
                                ),
                                linkInteractionListener = {
                                    onNavigateToRegister()
                                }
                            )
                            withLink(clickableLink) {
                                append("Sign up")
                            }
                        },
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier.padding(top = 16.dp)
                    )
                    if (errorText.isNotEmpty()) {
                        Text(
                            text = errorText,
                            color = MaterialTheme.colorScheme.error,
                            style = MaterialTheme.typography.bodyMedium,
                            modifier = Modifier.padding(top = 16.dp)
                        )
                    }
                }
            }
        }
    }
    when (loginState) {
        is Resource.Idle -> {}
        is Resource.Loading -> {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color.Black.copy(alpha = 0.5f))
                    .clickable(enabled = false) {},
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator(color = MaterialTheme.colorScheme.primary)
            }
        }
        is Resource.Success -> {
            goToHome()
        }
        is Resource.Failure -> {}
    }
}

@Preview(showBackground = true)
@Composable
fun PreviewLoginPage() {
    EffectEmbedTheme {
        LoginPage(
            onNavigateToRegister = {},
            onLoginClicked = {},
            goToHome = {},
            loginState = Resource.Idle,
            errorText = "",
            emailState = TextFieldState(initialText = "hawyee@gmail.com"),
            passwordState = TextFieldState(initialText = "hawyee123")
        )
    }
}