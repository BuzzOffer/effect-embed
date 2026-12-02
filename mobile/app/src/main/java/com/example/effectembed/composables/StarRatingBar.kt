package com.example.effectembed.composables

import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.example.effectembed.R
import com.example.effectembed.ui.theme.EffectEmbedTheme

@Composable
fun StarRatingBar(
    rating: Int,
    onRatingChanged: (Int) -> Unit,
    maxStars: Int = 5,
    starSize: Dp = 32.dp,
    activeColor: Color = MaterialTheme.colorScheme.primary,
    inactiveColor: Color = MaterialTheme.colorScheme.primary
) {
    Row(
        modifier = Modifier.selectableGroup()
    ) {
        for (i in 1..maxStars) {
            val isSelected = i <= rating
            val starIcon = if (isSelected) R.drawable.baseline_star_24 else R.drawable.baseline_star_border_24
            Icon(
                painter = painterResource(starIcon),
                contentDescription = "Rate $i out of $maxStars",
                tint = if (isSelected) activeColor else inactiveColor,
                modifier = Modifier
                    .size(starSize)
                    .selectable(
                        selected = isSelected,
                        onClick = { onRatingChanged(i) },
                        role = Role.RadioButton,
                    )
            )
        }
    }
}

@Preview(showBackground = true)
@Composable
fun PreviewStarBar() {
    EffectEmbedTheme {
        StarRatingBar(
            rating = 2,
            onRatingChanged = {},
        )
    }
}