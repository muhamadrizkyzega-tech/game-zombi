package com.example

import android.os.Bundle
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.data.GameScreen
import com.example.ui.GameWebViewHost
import com.example.ui.screens.LevelSelectScreen
import com.example.ui.screens.MissionClearOverlay
import com.example.ui.screens.PauseOverlay
import com.example.ui.screens.PlayerDeadOverlay
import com.example.ui.screens.SettingsOverlay
import com.example.ui.screens.TitleScreen
import com.example.ui.theme.DeadQuarantineTheme
import com.example.viewmodel.GameViewModel

class MainActivity : ComponentActivity() {
    private val viewModel: GameViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        hideSystemBars()

        setContent {
            DeadQuarantineTheme {
                DeadQuarantineApp(viewModel = viewModel)
            }
        }
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) hideSystemBars()
    }

    override fun onPause() {
        super.onPause()
        viewModel.openPauseMenu()
    }

    private fun hideSystemBars() {
        val controller = WindowCompat.getInsetsController(window, window.decorView)
        controller.systemBarsBehavior =
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        controller.hide(WindowInsetsCompat.Type.systemBars())
    }
}

@Composable
private fun DeadQuarantineApp(viewModel: GameViewModel) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()

    // Pressing Android Back during active gameplay pauses cleanly instead of exiting
    BackHandler(enabled = state.screen == GameScreen.Playing) {
        viewModel.openPauseMenu()
    }

    Box(modifier = Modifier.fillMaxSize()) {
        // Persistent offline WebGL 3D FPS arena running underneath overlays for instant resume
        GameWebViewHost(
            isGameplayActive = state.screen == GameScreen.Playing,
            webCommand = state.webCommand,
            onEngineReady = viewModel::onEngineReady,
            onPauseRequested = viewModel::openPauseMenu,
            onMissionClear = viewModel::onMissionClear,
            onPlayerDead = viewModel::onPlayerDead,
            onAutoFireChanged = viewModel::setAutoFire,
            modifier = Modifier.fillMaxSize()
        )

        AnimatedVisibility(
            visible = state.screen == GameScreen.Title,
            enter = fadeIn(),
            exit = fadeOut()
        ) {
            TitleScreen(
                settings = state.settings,
                clearedCount = state.clearedLevels.size,
                onStartMission = {
                    val nextLevel = (1..3).firstOrNull { !state.clearedLevels.contains(it) } ?: 1
                    viewModel.startMission(nextLevel)
                },
                onSelectLevel = viewModel::openLevelSelect,
                onOpenSettings = { viewModel.openSettings(fromPause = false) }
            )
        }

        AnimatedVisibility(
            visible = state.screen == GameScreen.LevelSelect,
            enter = fadeIn(),
            exit = fadeOut()
        ) {
            LevelSelectScreen(
                clearedLevels = state.clearedLevels,
                onSelectLevel = viewModel::startMission,
                onBack = viewModel::returnToMainMenu
            )
        }

        AnimatedVisibility(
            visible = state.screen is GameScreen.Settings,
            enter = fadeIn(),
            exit = fadeOut()
        ) {
            SettingsOverlay(
                settings = state.settings,
                onQualityChange = viewModel::setQuality,
                onDifficultyChange = viewModel::setDifficulty,
                onAutoFireChange = viewModel::setAutoFire,
                onSensitivityChange = viewModel::setSensitivity,
                onVolumeChange = viewModel::setVolume,
                onBack = viewModel::closeSettings
            )
        }

        AnimatedVisibility(
            visible = state.screen == GameScreen.Paused,
            enter = fadeIn(),
            exit = fadeOut()
        ) {
            PauseOverlay(
                settings = state.settings,
                onResume = viewModel::resumeGame,
                onQualityChange = viewModel::setQuality,
                onAutoFireChange = viewModel::setAutoFire,
                onOpenSettings = { viewModel.openSettings(fromPause = true) },
                onRestart = viewModel::restartCurrentLevel,
                onMainMenu = viewModel::returnToMainMenu
            )
        }

        AnimatedVisibility(
            visible = state.screen == GameScreen.MissionClear,
            enter = fadeIn(),
            exit = fadeOut()
        ) {
            MissionClearOverlay(
                stats = state.lastStats,
                onNextLevel = viewModel::nextLevel,
                onLevelSelect = viewModel::openLevelSelect,
                onMainMenu = viewModel::returnToMainMenu
            )
        }

        AnimatedVisibility(
            visible = state.screen == GameScreen.PlayerDead,
            enter = fadeIn(),
            exit = fadeOut()
        ) {
            PlayerDeadOverlay(
                stats = state.lastStats,
                onRetry = viewModel::restartCurrentLevel,
                onMainMenu = viewModel::returnToMainMenu
            )
        }
    }
}
