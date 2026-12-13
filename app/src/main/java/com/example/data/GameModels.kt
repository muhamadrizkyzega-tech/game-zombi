package com.example.data

import androidx.annotation.DrawableRes
import androidx.annotation.StringRes
import com.example.R

enum class GraphicsQuality(val jsKey: String) {
    LOW("LOW"),
    MEDIUM("MEDIUM")
}

enum class DifficultyLevel(val jsKey: String) {
    EASY("EASY"),
    NORMAL("NORMAL"),
    HARDCORE("HARDCORE")
}

data class GameSettings(
    val quality: GraphicsQuality = GraphicsQuality.MEDIUM,
    val difficulty: DifficultyLevel = DifficultyLevel.NORMAL,
    val autoFire: Boolean = false,
    val sensitivity: Float = 1.0f,
    val volume: Float = 0.85f
) {
    fun toJsJson(): String {
        val sensStr = String.format(java.util.Locale.US, "%.2f", sensitivity)
        val volStr = String.format(java.util.Locale.US, "%.2f", volume)
        return """{"quality":"${quality.jsKey}","difficulty":"${difficulty.jsKey}","autoFire":$autoFire,"sensitivity":$sensStr,"volume":$volStr}"""
    }
}

data class MissionStats(
    val levelId: Int = 1,
    val kills: Int = 0,
    val headshots: Int = 0,
    val accuracy: Int = 0,
    val elapsedSec: Int = 0
)

data class LevelInfo(
    val id: Int,
    @StringRes val nameRes: Int,
    @StringRes val descRes: Int,
    @StringRes val threatRes: Int,
    @DrawableRes val imageRes: Int,
    val isBossStage: Boolean = false
)

val QUARANTINE_LEVELS = listOf(
    LevelInfo(
        id = 1,
        nameRes = R.string.level_1_name,
        descRes = R.string.level_1_desc,
        threatRes = R.string.level_1_threat,
        imageRes = R.drawable.img_level_lab_1797140605627,
        isBossStage = false
    ),
    LevelInfo(
        id = 2,
        nameRes = R.string.level_2_name,
        descRes = R.string.level_2_desc,
        threatRes = R.string.level_2_threat,
        imageRes = R.drawable.img_level_city_1797140472276,
        isBossStage = false
    ),
    LevelInfo(
        id = 3,
        nameRes = R.string.level_3_name,
        descRes = R.string.level_3_desc,
        threatRes = R.string.level_3_threat,
        imageRes = R.drawable.img_level_quarantine_1797140477407,
        isBossStage = true
    )
)

sealed interface GameScreen {
    data object Title : GameScreen
    data object LevelSelect : GameScreen
    data class Settings(val returnToPause: Boolean) : GameScreen
    data object Playing : GameScreen
    data object Paused : GameScreen
    data object MissionClear : GameScreen
    data object PlayerDead : GameScreen
}
