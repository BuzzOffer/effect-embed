package com.example.effectembed.feedback.viewmodels

import androidx.compose.foundation.text.input.TextFieldState
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.effectembed.core.utils.Resource
import com.example.effectembed.feedback.model.IFeedbackRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class FeedbackViewModel @Inject constructor(private val repository: IFeedbackRepository): ViewModel() {
    val commentState = TextFieldState()

    private var _currentRating = MutableStateFlow(0)
    val currentRating = _currentRating.asStateFlow()

    private var _submitState = MutableStateFlow<Resource<Unit?>>(Resource.Idle)
    val submitState = _submitState.asStateFlow()

    private var _errorText = MutableStateFlow("")
    val errorText = _errorText.asStateFlow()

    fun submitFeedback() {
        val comment = commentState.text.toString()
        _submitState.value = Resource.Loading
        viewModelScope.launch {
            try {
                val result = repository.createFeedback(_currentRating.value, comment)
                result.fold(
                    onSuccess = { response ->
                        if (response.success) {
                            _submitState.value = Resource.Success(Unit)
                        } else {
                            _submitState.value = Resource.Failure(response.message)
                            _errorText.value = response.message
                        }
                    },
                    onFailure = { exception ->
                        _submitState.value = Resource.Failure(exception.toString())
                        _errorText.value = exception.toString()

                    }
                )
            } catch (e: Exception) {
                _submitState.value = Resource.Failure("Failed to submit feedback")
                _errorText.value = "Failed to submit feedback."

            }
        }
    }

    fun setRating(rating: Int) {
        _currentRating.value = rating
    }
}