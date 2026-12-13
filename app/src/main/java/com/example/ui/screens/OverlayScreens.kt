package com.example.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.data.DifficultyLevel
import com.example.data.GameSettings
import com.example.data.GraphicsQuality
import com.example.data.MissionStats
import com.example.ui.theme.AshWhite
import com.example.ui.theme.BloodCrimson
import com.example.ui.theme.BloodCrimsonBright
import com.example.ui.theme.BorderSubtle
import com.example.ui.theme.CautionAmber
import com.example.ui.theme.EkgGreen
import com.example.ui.theme.QuarantineBlack
import com.example.ui.theme.SteelMuted
import com.example.ui.theme.SteelSurface
import com.example.ui.theme.SteelSurfaceElevated
import kotlin.math.roundToInt

@Composable
fun SettingsOverlay(
    settings: GameSettings,
    onQualityChange: (GraphicsQuality) -> Unit,
    onDifficultyChange: (DifficultyLevel) -> Unit,
    onAutoFireChange: (Boolean) -> Unit,
    onSensitivityChange: (Float) -> Unit,
    onVolumeChange: (Float) -> Unit,
    onBack: () -> Unit
) {
    BackHandler(onBack = onBack)

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xE807090B))
            .windowInsetsPadding(WindowInsets.safeDrawing)
            .padding(horizontal = 24.dp, vertical = 16.dp),
        contentAlignment = Alignment.Center
    ) {
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .widthIn(max = 760.dp),
            shape = RoundedCornerShape(12.dp),
            color = SteelSurface,
            border = BorderStroke(1.dp, BorderSubtle)
        ) {
            Column(
                modifier = Modifier
                    .padding(20.dp)
                    .verticalScroll(rememberScrollState())
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = stringResource(R.string.title_settings),
                        style = MaterialTheme.typography.headlineMedium,
                        color = AshWhite
                    )
                    OutlinedButton(
                        onClick = onBack,
                        modifier = Modifier
                            .height(48.dp)
                            .testTag("settings_back_button"),
                        shape = RoundedCornerShape(8.dp),
                        border = BorderStroke(1.dp, BorderSubtle),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = AshWhite)
                    ) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = null)
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(stringResource(R.string.btn_back), style = MaterialTheme.typography.labelLarge)
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(20.dp)
                ) {
                    // Left column: Graphics, Difficulty, Auto-Fire
                    Column(
                        modifier = Modifier.weight(1f),
                        verticalArrangement = Arrangement.spacedBy(14.dp)
                    ) {
                        Column {
                            Text(
                                text = stringResource(R.string.setting_graphics),
                                style = MaterialTheme.typography.labelLarge,
                                color = SteelMuted
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                SegmentedChoice(
                                    text = stringResource(R.string.graphics_low),
                                    selected = settings.quality == GraphicsQuality.LOW,
                                    onClick = { onQualityChange(GraphicsQuality.LOW) },
                                    modifier = Modifier.weight(1f).testTag("graphics_low_button")
                                )
                                SegmentedChoice(
                                    text = stringResource(R.string.graphics_medium),
                                    selected = settings.quality == GraphicsQuality.MEDIUM,
                                    onClick = { onQualityChange(GraphicsQuality.MEDIUM) },
                                    modifier = Modifier.weight(1f).testTag("graphics_medium_button")
                                )
                            }
                        }

                        Column {
                            Text(
                                text = stringResource(R.string.setting_difficulty),
                                style = MaterialTheme.typography.labelLarge,
                                color = SteelMuted
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                SegmentedChoice(
                                    text = stringResource(R.string.diff_easy),
                                    selected = settings.difficulty == DifficultyLevel.EASY,
                                    onClick = { onDifficultyChange(DifficultyLevel.EASY) },
                                    modifier = Modifier.weight(1f).testTag("diff_easy_button")
                                )
                                SegmentedChoice(
                                    text = stringResource(R.string.diff_normal),
                                    selected = settings.difficulty == DifficultyLevel.NORMAL,
                                    onClick = { onDifficultyChange(DifficultyLevel.NORMAL) },
                                    modifier = Modifier.weight(1f).testTag("diff_normal_button")
                                )
                                SegmentedChoice(
                                    text = stringResource(R.string.diff_hardcore),
                                    selected = settings.difficulty == DifficultyLevel.HARDCORE,
                                    onClick = { onDifficultyChange(DifficultyLevel.HARDCORE) },
                                    modifier = Modifier.weight(1f).testTag("diff_hardcore_button")
                                )
                            }
                        }

                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = SteelSurfaceElevated,
                            border = BorderStroke(1.dp, if (settings.autoFire) EkgGreen.copy(alpha = 0.5f) else BorderSubtle)
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 12.dp, vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = stringResource(R.string.setting_autofire),
                                        style = MaterialTheme.typography.titleMedium,
                                        color = AshWhite
                                    )
                                    Text(
                                        text = stringResource(R.string.setting_autofire_desc),
                                        style = MaterialTheme.typography.bodyMedium,
                                        color = SteelMuted
                                    )
                                }
                                Spacer(modifier = Modifier.width(8.dp))
                                Switch(
                                    checked = settings.autoFire,
                                    onCheckedChange = onAutoFireChange,
                                    modifier = Modifier.testTag("autofire_switch"),
                                    colors = SwitchDefaults.colors(
                                        checkedThumbColor = QuarantineBlack,
                                        checkedTrackColor = EkgGreen
                                    )
                                )
                            }
                        }
                    }

                    // Right column: Sensitivity & Audio Sliders
                    Column(
                        modifier = Modifier.weight(1f),
                        verticalArrangement = Arrangement.spacedBy(18.dp)
                    ) {
                        Column {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text(
                                    text = stringResource(R.string.setting_sensitivity),
                                    style = MaterialTheme.typography.labelLarge,
                                    color = SteelMuted
                                )
                                Text(
                                    text = String.format(java.util.Locale.US, "%.1fx", settings.sensitivity),
                                    style = MaterialTheme.typography.labelLarge,
                                    color = CautionAmber
                                )
                            }
                            Slider(
                                value = settings.sensitivity,
                                onValueChange = onSensitivityChange,
                                valueRange = 0.3f..2.5f,
                                modifier = Modifier.testTag("sensitivity_slider"),
                                colors = SliderDefaults.colors(
                                    thumbColor = BloodCrimsonBright,
                                    activeTrackColor = BloodCrimson
                                )
                            )
                        }

                        Column {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text(
                                    text = stringResource(R.string.setting_volume),
                                    style = MaterialTheme.typography.labelLarge,
                                    color = SteelMuted
                                )
                                Text(
                                    text = "${(settings.volume * 100).roundToInt()}%",
                                    style = MaterialTheme.typography.labelLarge,
                                    color = EkgGreen
                                )
                            }
                            Slider(
                                value = settings.volume,
                                onValueChange = onVolumeChange,
                                valueRange = 0f..1f,
                                modifier = Modifier.testTag("volume_slider"),
                                colors = SliderDefaults.colors(
                                    thumbColor = EkgGreen,
                                    activeTrackColor = EkgGreen
                                )
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun SegmentedChoice(
    text: String,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    OutlinedButton(
        onClick = onClick,
        modifier = modifier.height(48.dp),
        shape = RoundedCornerShape(6.dp),
        border = BorderStroke(1.2.dp, if (selected) BloodCrimsonBright else BorderSubtle),
        colors = ButtonDefaults.outlinedButtonColors(
            containerColor = if (selected) BloodCrimson.copy(alpha = 0.32f) else SteelSurfaceElevated,
            contentColor = if (selected) AshWhite else SteelMuted
        )
    ) {
        Text(text = text, style = MaterialTheme.typography.labelLarge, maxLines = 1)
    }
}

@Composable
fun PauseOverlay(
    settings: GameSettings,
    onResume: () -> Unit,
    onQualityChange: (GraphicsQuality) -> Unit,
    onAutoFireChange: (Boolean) -> Unit,
    onOpenSettings: () -> Unit,
    onRestart: () -> Unit,
    onMainMenu: () -> Unit
) {
    BackHandler(onBack = onResume)

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xC8050708))
            .windowInsetsPadding(WindowInsets.safeDrawing),
        contentAlignment = Alignment.Center
    ) {
        Surface(
            modifier = Modifier
                .widthIn(max = 520.dp)
                .fillMaxWidth()
                .padding(horizontal = 24.dp),
            shape = RoundedCornerShape(12.dp),
            color = SteelSurface.copy(alpha = 0.96f),
            border = BorderStroke(1.dp, BloodCrimson.copy(alpha = 0.6f))
        ) {
            Column(
                modifier = Modifier
                    .padding(18.dp)
                    .verticalScroll(rememberScrollState()),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = stringResource(R.string.title_pause),
                    style = MaterialTheme.typography.displaySmall,
                    color = AshWhite
                )

                Spacer(modifier = Modifier.height(14.dp))

                // Quick Graphics Quality (Low / Medium) & Auto-Fire controls right in Pause Menu
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    SegmentedChoice(
                        text = "GRAFIS: RENDAH",
                        selected = settings.quality == GraphicsQuality.LOW,
                        onClick = { onQualityChange(GraphicsQuality.LOW) },
                        modifier = Modifier.weight(1f).testTag("pause_graphics_low")
                    )
                    SegmentedChoice(
                        text = "GRAFIS: SEDANG",
                        selected = settings.quality == GraphicsQuality.MEDIUM,
                        onClick = { onQualityChange(GraphicsQuality.MEDIUM) },
                        modifier = Modifier.weight(1f).testTag("pause_graphics_medium")
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(SteelSurfaceElevated, RoundedCornerShape(8.dp))
                        .padding(horizontal = 12.dp, vertical = 6.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = stringResource(R.string.setting_autofire),
                        style = MaterialTheme.typography.titleMedium,
                        color = AshWhite
                    )
                    Switch(
                        checked = settings.autoFire,
                        onCheckedChange = onAutoFireChange,
                        modifier = Modifier.testTag("pause_autofire_switch"),
                        colors = SwitchDefaults.colors(
                            checkedThumbColor = QuarantineBlack,
                            checkedTrackColor = EkgGreen
                        )
                    )
                }

                Spacer(modifier = Modifier.height(16.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Button(
                        onClick = onResume,
                        modifier = Modifier
                            .weight(1f)
                            .height(50.dp)
                            .testTag("resume_button"),
                        shape = RoundedCornerShape(8.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = EkgGreen, contentColor = QuarantineBlack)
                    ) {
                        Icon(Icons.Filled.PlayArrow, contentDescription = null)
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(stringResource(R.string.btn_resume), style = MaterialTheme.typography.labelLarge)
                    }

                    OutlinedButton(
                        onClick = onOpenSettings,
                        modifier = Modifier
                            .weight(1f)
                            .height(50.dp)
                            .testTag("pause_settings_button"),
                        shape = RoundedCornerShape(8.dp),
                        border = BorderStroke(1.dp, BorderSubtle),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = AshWhite)
                    ) {
                        Icon(Icons.Filled.Settings, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(stringResource(R.string.btn_settings), style = MaterialTheme.typography.labelLarge)
                    }
                }

                Spacer(modifier = Modifier.height(10.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    OutlinedButton(
                        onClick = onRestart,
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                            .testTag("pause_restart_button"),
                        shape = RoundedCornerShape(8.dp),
                        border = BorderStroke(1.dp, BorderSubtle),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = AshWhite)
                    ) {
                        Icon(Icons.Filled.Refresh, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(stringResource(R.string.btn_restart), style = MaterialTheme.typography.labelLarge)
                    }

                    OutlinedButton(
                        onClick = onMainMenu,
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                            .testTag("pause_main_menu_button"),
                        shape = RoundedCornerShape(8.dp),
                        border = BorderStroke(1.dp, BloodCrimson.copy(alpha = 0.6f)),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = BloodCrimsonBright)
                    ) {
                        Icon(Icons.Filled.Home, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(stringResource(R.string.btn_main_menu), style = MaterialTheme.typography.labelLarge)
                    }
                }
            }
        }
    }
}

@Composable
fun MissionClearOverlay(
    stats: MissionStats,
    onNextLevel: () -> Unit,
    onLevelSelect: () -> Unit,
    onMainMenu: () -> Unit
) {
    BackHandler(onBack = onMainMenu)

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.radialGradient(
                    colors = listOf(Color(0xD80A1F14), Color(0xF5060809))
                )
            )
            .windowInsetsPadding(WindowInsets.safeDrawing),
        contentAlignment = Alignment.Center
    ) {
        Surface(
            modifier = Modifier
                .widthIn(max = 620.dp)
                .fillMaxWidth()
                .padding(horizontal = 24.dp),
            shape = RoundedCornerShape(12.dp),
            color = SteelSurface.copy(alpha = 0.94f),
            border = BorderStroke(1.5.dp, EkgGreen)
        ) {
            Column(
                modifier = Modifier
                    .padding(20.dp)
                    .verticalScroll(rememberScrollState()),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = stringResource(R.string.title_mission_clear),
                    style = MaterialTheme.typography.displayLarge.copy(fontSize = 42.sp),
                    color = EkgGreen
                )
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = stringResource(
                        if (stats.levelId >= 3) R.string.subtitle_all_clear else R.string.subtitle_mission_clear
                    ),
                    style = MaterialTheme.typography.bodyLarge,
                    color = SteelMuted,
                    textAlign = TextAlign.Center
                )

                Spacer(modifier = Modifier.height(18.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    StatTile(stringResource(R.string.stat_kills), "${stats.kills}", Modifier.weight(1f))
                    StatTile(stringResource(R.string.stat_headshots), "${stats.headshots}", Modifier.weight(1f))
                    StatTile(stringResource(R.string.stat_accuracy), "${stats.accuracy}%", Modifier.weight(1f))
                    StatTile(stringResource(R.string.stat_time), formatTime(stats.elapsedSec), Modifier.weight(1f))
                }

                Spacer(modifier = Modifier.height(20.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    if (stats.levelId < 3) {
                        Button(
                            onClick = onNextLevel,
                            modifier = Modifier
                                .weight(1.4f)
                                .height(52.dp)
                                .testTag("next_level_button"),
                            shape = RoundedCornerShape(8.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = EkgGreen, contentColor = QuarantineBlack)
                        ) {
                            Text(stringResource(R.string.btn_next_level), style = MaterialTheme.typography.labelLarge)
                        }
                    }

                    OutlinedButton(
                        onClick = onLevelSelect,
                        modifier = Modifier
                            .weight(1f)
                            .height(52.dp)
                            .testTag("clear_select_level_button"),
                        shape = RoundedCornerShape(8.dp),
                        border = BorderStroke(1.dp, BorderSubtle),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = AshWhite)
                    ) {
                        Text(stringResource(R.string.btn_select_level), style = MaterialTheme.typography.labelLarge)
                    }

                    OutlinedButton(
                        onClick = onMainMenu,
                        modifier = Modifier
                            .weight(1f)
                            .height(52.dp)
                            .testTag("clear_main_menu_button"),
                        shape = RoundedCornerShape(8.dp),
                        border = BorderStroke(1.dp, BorderSubtle),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = AshWhite)
                    ) {
                        Text(stringResource(R.string.btn_main_menu), style = MaterialTheme.typography.labelLarge)
                    }
                }
            }
        }
    }
}

@Composable
fun PlayerDeadOverlay(
    stats: MissionStats,
    onRetry: () -> Unit,
    onMainMenu: () -> Unit
) {
    BackHandler(onBack = onMainMenu)

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.radialGradient(
                    colors = listOf(Color(0xD6360409), Color(0xFA060203))
                )
            )
            .windowInsetsPadding(WindowInsets.safeDrawing),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .widthIn(max = 520.dp)
                .verticalScroll(rememberScrollState())
                .padding(20.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = stringResource(R.string.title_you_are_dead),
                style = MaterialTheme.typography.displayLarge.copy(fontSize = 54.sp, letterSpacing = 5.sp),
                color = BloodCrimsonBright,
                textAlign = TextAlign.Center
            )
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = stringResource(R.string.subtitle_you_are_dead),
                style = MaterialTheme.typography.bodyLarge,
                color = AshWhite.copy(alpha = 0.8f),
                textAlign = TextAlign.Center
            )

            Spacer(modifier = Modifier.height(18.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                StatTile(stringResource(R.string.stat_kills), "${stats.kills}", Modifier.weight(1f))
                StatTile(stringResource(R.string.stat_headshots), "${stats.headshots}", Modifier.weight(1f))
                StatTile(stringResource(R.string.stat_time), formatTime(stats.elapsedSec), Modifier.weight(1f))
            }

            Spacer(modifier = Modifier.height(24.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Button(
                    onClick = onRetry,
                    modifier = Modifier
                        .weight(1.3f)
                        .height(54.dp)
                        .testTag("retry_button"),
                    shape = RoundedCornerShape(8.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = BloodCrimson, contentColor = AshWhite)
                ) {
                    Icon(Icons.Filled.Refresh, contentDescription = null)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(stringResource(R.string.btn_retry), style = MaterialTheme.typography.titleLarge)
                }

                OutlinedButton(
                    onClick = onMainMenu,
                    modifier = Modifier
                        .weight(1f)
                        .height(54.dp)
                        .testTag("dead_main_menu_button"),
                    shape = RoundedCornerShape(8.dp),
                    border = BorderStroke(1.2.dp, BorderSubtle),
                    colors = ButtonDefaults.outlinedButtonColors(
                        containerColor = QuarantineBlack.copy(alpha = 0.7f),
                        contentColor = AshWhite
                    )
                ) {
                    Text(stringResource(R.string.btn_main_menu), style = MaterialTheme.typography.labelLarge)
                }
            }
        }
    }
}

@Composable
private fun StatTile(label: String, value: String, modifier: Modifier = Modifier) {
    Column(
        modifier = modifier
            .border(1.dp, BorderSubtle, RoundedCornerShape(8.dp))
            .background(QuarantineBlack.copy(alpha = 0.7f), RoundedCornerShape(8.dp))
            .padding(vertical = 10.dp, horizontal = 8.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(text = value, style = MaterialTheme.typography.headlineMedium, color = AshWhite)
        Spacer(modifier = Modifier.height(2.dp))
        Text(text = label, style = MaterialTheme.typography.labelSmall, color = SteelMuted, textAlign = TextAlign.Center)
    }
}

private fun formatTime(totalSec: Int): String {
    val m = totalSec / 60
    val s = totalSec % 60
    return String.format(java.util.Locale.US, "%02d:%02d", m, s)
}
