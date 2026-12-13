package com.example.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable

private val DeadQuarantineColorScheme = darkColorScheme(
    primary = BloodCrimson,
    onPrimary = AshWhite,
    primaryContainer = BloodCrimsonDark,
    onPrimaryContainer = AshWhite,
    secondary = EkgGreen,
    onSecondary = QuarantineBlack,
    tertiary = CautionAmber,
    onTertiary = QuarantineBlack,
    background = QuarantineBlack,
    onBackground = AshWhite,
    surface = SteelSurface,
    onSurface = AshWhite,
    surfaceVariant = SteelSurfaceElevated,
    onSurfaceVariant = SteelMuted,
    outline = BorderSubtle,
    error = BloodCrimsonBright,
    onError = AshWhite
)

@Composable
fun DeadQuarantineTheme(
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = DeadQuarantineColorScheme,
        typography = Typography,
        content = content
    )
}
