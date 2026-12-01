package com.example.effectembed.auth.viewmodels

import androidx.compose.foundation.text.input.TextFieldState
import androidx.lifecycle.ViewModel
import com.example.effectembed.core.utils.Resource
import kotlinx.coroutines.flow.MutableStateFlow
import androidx.lifecycle.viewModelScope
import com.example.effectembed.auth.model.IAuthRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class RegisterViewModel @Inject constructor(private val repository: IAuthRepository): ViewModel() {
    val usernameState = TextFieldState()
    val emailState = TextFieldState()
    val passwordState = TextFieldState()
    val confirmPasswordState = TextFieldState()

    private var _registerState  = MutableStateFlow<Resource<Unit?>>(Resource.Idle)
    val registerState = _registerState.asStateFlow()

    private var _errorText = MutableStateFlow("")
    val errorText = _errorText.asStateFlow()

    fun register() {
        val password = passwordState.text.toString()
        val confirmPassword = confirmPasswordState.text.toString()
        if (password != confirmPassword) {
            _registerState.value = Resource.Failure("Passwords do not match")
            _errorText.value = "Passwords do not match!"
            return
        }
        val username = usernameState.text.toString()
        val email = emailState.text.toString()
        _registerState.value = Resource.Loading
        viewModelScope.launch {
            try {
                val result = repository.registerUser(username, email, password)
                result.fold(
                    onSuccess = { response ->
                        if (response.success) {
                            _registerState.value = Resource.Success(Unit)
                        } else {
                            _registerState.value = Resource.Failure(response.message)
                            _errorText.value = response.message
                        }
                    },
                    onFailure = { exception ->
                        _registerState.value = Resource.Failure(exception.toString())
                        _errorText.value = exception.toString()
                    }
                )
            } catch (e: Exception) {
                _registerState.value = Resource.Failure("Failed to register user")
                _errorText.value = "Registration Failed"
            }
        }
    }
}