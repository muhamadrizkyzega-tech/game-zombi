package com.example.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import com.example.data.DifficultyLevel
import com.example.data.GamePreferencesRepository
import com.example.data.GameScreen
import com.example.data.GameSettings
import com.example.data.GraphicsQuality
import com.example.data.MissionStats
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import org.json.JSONObject

sealed interface WebCommand {
    val seq: Long

    data class StartLevel(val levelId: Int, val settingsJson: String, override val seq: Long) : WebCommand
    data class UpdateSettings(val settingsJson: String, override val seq: Long) : WebCommand
    data class SetPaused(val paused: Boolean, override val seq: Long) : WebCommand
}

data class GameUiState(
    val screen: GameScreen = GameScreen.Title,
    val currentLevelId: Int = 1,
    val settings: GameSettings = GameSettings(),
    val clearedLevels: Set<Int> = emptySet(),
    val lastStats: MissionStats = MissionStats(),
    val engineReady: Boolean = false,
    val webCommand: WebCommand? = null
)

class GameViewModel(application: Application) : AndroidViewModel(application) {
    private val repo = GamePreferencesRepository(application)
    private var commandSeq = 0L
    private var pendingStartLevelId: Int? = null

    private val _uiState = MutableStateFlow(
        GameUiState(
            settings = repo.loadSettings(),
            clearedLevels = repo.loadClearedLevels()
        )
    )
    val uiState: StateFlow<GameUiState> = _uiState.asStateFlow()

    fun onEngineReady() {
        val pending = pendingStartLevelId
        pendingStartLevelId = null
        _uiState.update { it.copy(engineReady = true) }
        if (pending != null) {
            dispatchStartLevel(pending)
        } else {
            sendCommand { seq -> WebCommand.UpdateSettings(_uiState.value.settings.toJsJson(), seq) }
        }
    }

    fun startMission(levelId: Int = 1) {
        _uiState.update { it.copy(currentLevelId = levelId, screen = GameScreen.Playing) }
        if (_uiState.value.engineReady) {
            dispatchStartLevel(levelId)
        } else {
            pendingStartLevelId = levelId
        }
    }

    private fun dispatchStartLevel(levelId: Int) {
        val json = _uiState.value.settings.toJsJson()
        sendCommand { seq -> WebCommand.StartLevel(levelId, json, seq) }
    }

    fun openLevelSelect() {
        _uiState.update { it.copy(screen = GameScreen.LevelSelect) }
    }

    fun openSettings(fromPause: Boolean) {
        _uiState.update { it.copy(screen = GameScreen.Settings(returnToPause = fromPause)) }
    }

    fun closeSettings() {
        val fromPause = (_uiState.value.screen as? GameScreen.Settings)?.returnToPause == true
        _uiState.update { it.copy(screen = if (fromPause) GameScreen.Paused else GameScreen.Title) }
    }

    fun openPauseMenu() {
        if (_uiState.value.screen == GameScreen.Playing) {
            _uiState.update { it.copy(screen = GameScreen.Paused) }
            sendCommand { seq -> WebCommand.SetPaused(true, seq) }
        }
    }

    fun resumeGame() {
        _uiState.update { it.copy(screen = GameScreen.Playing) }
        sendCommand { seq -> WebCommand.SetPaused(false, seq) }
    }

    fun returnToMainMenu() {
        _uiState.update { it.copy(screen = GameScreen.Title) }
        sendCommand { seq -> WebCommand.SetPaused(true, seq) }
    }

    fun restartCurrentLevel() {
        startMission(_uiState.value.currentLevelId)
    }

    fun nextLevel() {
        val next = (_uiState.value.currentLevelId + 1).coerceAtMost(3)
        startMission(next)
    }

    fun onMissionClear(statsJson: String) {
        val stats = parseStats(statsJson, _uiState.value.currentLevelId)
        val updatedCleared = repo.markLevelCleared(stats.levelId)
        _uiState.update {
            it.copy(
                screen = GameScreen.MissionClear,
                lastStats = stats,
                clearedLevels = updatedCleared
            )
        }
    }

    fun onPlayerDead(statsJson: String) {
        val stats = parseStats(statsJson, _uiState.value.currentLevelId)
        _uiState.update {
            it.copy(
                screen = GameScreen.PlayerDead,
                lastStats = stats
            )
        }
    }

    fun setQuality(quality: GraphicsQuality) {
        updateSettings { it.copy(quality = quality) }
    }

    fun setDifficulty(difficulty: DifficultyLevel) {
        updateSettings { it.copy(difficulty = difficulty) }
    }

    fun setAutoFire(enabled: Boolean) {
        updateSettings { it.copy(autoFire = enabled) }
    }

    fun setSensitivity(value: Float) {
        updateSettings { it.copy(sensitivity = value.coerceIn(0.3f, 2.5f)) }
    }

    fun setVolume(value: Float) {
        updateSettings { it.copy(volume = value.coerceIn(0f, 1f)) }
    }

    private fun updateSettings(transform: (GameSettings) -> GameSettings) {
        val updated = transform(_uiState.value.settings)
        repo.saveSettings(updated)
        _uiState.update { it.copy(settings = updated) }
        if (_uiState.value.engineReady) {
            sendCommand { seq -> WebCommand.UpdateSettings(updated.toJsJson(), seq) }
        }
    }

    private fun sendCommand(builder: (Long) -> WebCommand) {
        commandSeq += 1L
        val cmd = builder(commandSeq)
        _uiState.update { it.copy(webCommand = cmd) }
    }

    private fun parseStats(json: String, fallbackLevel: Int): MissionStats {
        return runCatching {
            val obj = JSONObject(json)
            MissionStats(
                levelId = obj.optInt("levelId", fallbackLevel),
                kills = obj.optInt("kills", 0),
                headshots = obj.optInt("headshots", 0),
                accuracy = obj.optInt("accuracy", 0),
                elapsedSec = obj.optInt("elapsedSec", 0)
            )
        }.getOrDefault(MissionStats(levelId = fallbackLevel))
    }
}
