package com.example.data

import android.content.Context

class GamePreferencesRepository(context: Context) {
    private val prefs = context.getSharedPreferences("dead_quarantine_prefs", Context.MODE_PRIVATE)

    fun loadSettings(): GameSettings {
        val quality = runCatching {
            GraphicsQuality.valueOf(prefs.getString(KEY_QUALITY, GraphicsQuality.MEDIUM.name) ?: GraphicsQuality.MEDIUM.name)
        }.getOrDefault(GraphicsQuality.MEDIUM)

        val difficulty = runCatching {
            DifficultyLevel.valueOf(prefs.getString(KEY_DIFFICULTY, DifficultyLevel.NORMAL.name) ?: DifficultyLevel.NORMAL.name)
        }.getOrDefault(DifficultyLevel.NORMAL)

        return GameSettings(
            quality = quality,
            difficulty = difficulty,
            autoFire = prefs.getBoolean(KEY_AUTO_FIRE, false),
            sensitivity = prefs.getFloat(KEY_SENSITIVITY, 1.0f).coerceIn(0.3f, 2.5f),
            volume = prefs.getFloat(KEY_VOLUME, 0.85f).coerceIn(0f, 1f)
        )
    }

    fun saveSettings(settings: GameSettings) {
        prefs.edit()
            .putString(KEY_QUALITY, settings.quality.name)
            .putString(KEY_DIFFICULTY, settings.difficulty.name)
            .putBoolean(KEY_AUTO_FIRE, settings.autoFire)
            .putFloat(KEY_SENSITIVITY, settings.sensitivity)
            .putFloat(KEY_VOLUME, settings.volume)
            .apply()
    }

    fun loadClearedLevels(): Set<Int> {
        val raw = prefs.getStringSet(KEY_CLEARED_LEVELS, emptySet()) ?: emptySet()
        return raw.mapNotNull { it.toIntOrNull() }.toSet()
    }

    fun markLevelCleared(levelId: Int): Set<Int> {
        val updated = loadClearedLevels() + levelId
        prefs.edit()
            .putStringSet(KEY_CLEARED_LEVELS, updated.map { it.toString() }.toSet())
            .apply()
        return updated
    }

    companion object {
        private const val KEY_QUALITY = "graphics_quality"
        private const val KEY_DIFFICULTY = "difficulty_level"
        private const val KEY_AUTO_FIRE = "auto_fire_enabled"
        private const val KEY_SENSITIVITY = "camera_sensitivity"
        private const val KEY_VOLUME = "audio_volume"
        private const val KEY_CLEARED_LEVELS = "cleared_levels"
    }
}
