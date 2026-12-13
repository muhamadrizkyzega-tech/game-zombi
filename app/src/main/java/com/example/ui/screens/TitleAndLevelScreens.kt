package com.example.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Map
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.data.DifficultyLevel
import com.example.data.GameSettings
import com.example.data.GraphicsQuality
import com.example.data.LevelInfo
import com.example.data.QUARANTINE_LEVELS
import com.example.ui.theme.AshWhite
import com.example.ui.theme.BloodCrimson
import com.example.ui.theme.BloodCrimsonBright
import com.example.ui.theme.BorderSubtle
import com.example.ui.theme.CautionAmber
import com.example.ui.theme.EkgGreen
import com.example.ui.theme.QuarantineBlack
import com.example.ui.theme.SteelMuted
import com.example.ui.theme.SteelSurface

@Composable
fun TitleScreen(
    settings: GameSettings,
    clearedCount: Int,
    onStartMission: () -> Unit,
    onSelectLevel: () -> Unit,
    onOpenSettings: () -> Unit
) {
    Box(modifier = Modifier.fillMaxSize().background(QuarantineBlack)) {
        Image(
            painter = painterResource(id = R.drawable.img_title_backdrop_1797140624250),
            contentDescription = stringResource(R.string.cd_title_backdrop),
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize()
        )

        // Atmospheric directional vignette so text & tactical buttons pop sharply
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.horizontalGradient(
                        colors = listOf(
                            Color(0xE807090B),
                            Color(0x99090B0E),
                            Color(0xDE07090B)
                        )
                    )
                )
        )

        Row(
            modifier = Modifier
                .fillMaxSize()
                .windowInsetsPadding(WindowInsets.safeDrawing)
                .padding(horizontal = 32.dp, vertical = 24.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            // Left: Horror Identity & Status Badges
            Column(
                modifier = Modifier.weight(1.25f),
                verticalArrangement = Arrangement.Center
            ) {
                Surface(
                    color = BloodCrimson.copy(alpha = 0.22f),
                    border = BorderStroke(1.dp, BloodCrimson),
                    shape = RoundedCornerShape(4.dp)
                ) {
                    Text(
                        text = stringResource(R.string.tagline_quarantine),
                        style = MaterialTheme.typography.labelSmall,
                        color = BloodCrimsonBright,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                    )
                }

                Spacer(modifier = Modifier.height(14.dp))

                Text(
                    text = "DEAD",
                    style = MaterialTheme.typography.displayLarge.copy(fontSize = 54.sp, lineHeight = 52.sp),
                    color = AshWhite
                )
                Text(
                    text = "QUARANTINE",
                    style = MaterialTheme.typography.displayLarge.copy(fontSize = 54.sp, lineHeight = 52.sp),
                    color = BloodCrimsonBright
                )

                Spacer(modifier = Modifier.height(14.dp))

                // Compact live configuration summary pills
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    StatusChip(
                        label = when (settings.difficulty) {
                            DifficultyLevel.EASY -> "KESULITAN: MUDAH"
                            DifficultyLevel.NORMAL -> "KESULITAN: NORMAL"
                            DifficultyLevel.HARDCORE -> "KESULITAN: HARDCORE"
                        },
                        accent = CautionAmber
                    )
                    StatusChip(
                        label = if (settings.quality == GraphicsQuality.LOW) "GRAFIS: RENDAH" else "GRAFIS: SEDANG",
                        accent = EkgGreen
                    )
                    StatusChip(
                        label = "ZONA SELESAI: $clearedCount/3",
                        accent = SteelMuted
                    )
                }
            }

            Spacer(modifier = Modifier.width(24.dp))

            // Right: Primary Tactical Menu Stack
            Column(
                modifier = Modifier.width(268.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Button(
                    onClick = onStartMission,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(56.dp)
                        .testTag("start_mission_button"),
                    shape = RoundedCornerShape(8.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = BloodCrimson,
                        contentColor = AshWhite
                    ),
                    contentPadding = PaddingValues(horizontal = 18.dp)
                ) {
                    Icon(Icons.Filled.PlayArrow, contentDescription = null, modifier = Modifier.size(22.dp))
                    Spacer(modifier = Modifier.width(10.dp))
                    Text(
                        text = stringResource(R.string.btn_start_mission),
                        style = MaterialTheme.typography.titleLarge
                    )
                }

                OutlinedButton(
                    onClick = onSelectLevel,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp)
                        .testTag("select_level_button"),
                    shape = RoundedCornerShape(8.dp),
                    border = BorderStroke(1.2.dp, BorderSubtle),
                    colors = ButtonDefaults.outlinedButtonColors(
                        containerColor = SteelSurface.copy(alpha = 0.85f),
                        contentColor = AshWhite
                    )
                ) {
                    Icon(Icons.Filled.Map, contentDescription = null, modifier = Modifier.size(20.dp))
                    Spacer(modifier = Modifier.width(10.dp))
                    Text(
                        text = stringResource(R.string.btn_select_level),
                        style = MaterialTheme.typography.titleMedium
                    )
                }

                OutlinedButton(
                    onClick = onOpenSettings,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp)
                        .testTag("open_settings_button"),
                    shape = RoundedCornerShape(8.dp),
                    border = BorderStroke(1.2.dp, BorderSubtle),
                    colors = ButtonDefaults.outlinedButtonColors(
                        containerColor = SteelSurface.copy(alpha = 0.85f),
                        contentColor = AshWhite
                    )
                ) {
                    Icon(Icons.Filled.Settings, contentDescription = null, modifier = Modifier.size(20.dp))
                    Spacer(modifier = Modifier.width(10.dp))
                    Text(
                        text = stringResource(R.string.btn_settings),
                        style = MaterialTheme.typography.titleMedium
                    )
                }
            }
        }
    }
}

@Composable
private fun StatusChip(label: String, accent: Color) {
    Surface(
        color = QuarantineBlack.copy(alpha = 0.78f),
        border = BorderStroke(1.dp, accent.copy(alpha = 0.55f)),
        shape = RoundedCornerShape(6.dp)
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = accent,
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 5.dp)
        )
    }
}

@Composable
fun LevelSelectScreen(
    clearedLevels: Set<Int>,
    onSelectLevel: (Int) -> Unit,
    onBack: () -> Unit
) {
    BackHandler(onBack = onBack)

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    colors = listOf(Color(0xFF0B0E11), Color(0xFF14090B))
                )
            )
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .windowInsetsPadding(WindowInsets.safeDrawing)
                .padding(horizontal = 24.dp, vertical = 16.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    OutlinedButton(
                        onClick = onBack,
                        modifier = Modifier
                            .height(48.dp)
                            .testTag("level_select_back_button"),
                        shape = RoundedCornerShape(8.dp),
                        border = BorderStroke(1.dp, BorderSubtle),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = AshWhite)
                    ) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = stringResource(R.string.btn_back))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(stringResource(R.string.btn_back), style = MaterialTheme.typography.labelLarge)
                    }
                    Spacer(modifier = Modifier.width(16.dp))
                    Text(
                        text = stringResource(R.string.title_select_level),
                        style = MaterialTheme.typography.headlineMedium,
                        color = AshWhite
                    )
                }

                Text(
                    text = "5 SENJATA GRATIS TERBUKA",
                    style = MaterialTheme.typography.labelSmall,
                    color = EkgGreen
                )
            }

            Spacer(modifier = Modifier.height(14.dp))

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f),
                horizontalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                QUARANTINE_LEVELS.forEach { level ->
                    LevelCard(
                        level = level,
                        isCleared = clearedLevels.contains(level.id),
                        onPlay = { onSelectLevel(level.id) },
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxHeight()
                    )
                }
            }
        }
    }
}

@Composable
private fun LevelCard(
    level: LevelInfo,
    isCleared: Boolean,
    onPlay: () -> Unit,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier
            .border(
                width = 1.dp,
                color = if (level.isBossStage) BloodCrimson.copy(alpha = 0.7f) else BorderSubtle,
                shape = RoundedCornerShape(10.dp)
            ),
        shape = RoundedCornerShape(10.dp),
        colors = CardDefaults.cardColors(containerColor = SteelSurface)
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(0.75f)
            ) {
                Image(
                    painter = painterResource(id = level.imageRes),
                    contentDescription = stringResource(R.string.cd_level_thumbnail),
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .fillMaxSize()
                        .clip(RoundedCornerShape(topStart = 10.dp, topEnd = 10.dp))
                )
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(
                            Brush.verticalGradient(
                                colors = listOf(Color.Transparent, Color(0xCC0D1013))
                            )
                        )
                )

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(8.dp),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Surface(
                        color = QuarantineBlack.copy(alpha = 0.82f),
                        shape = RoundedCornerShape(4.dp)
                    ) {
                        Text(
                            text = "TAHAP ${level.id}",
                            style = MaterialTheme.typography.labelSmall,
                            color = AshWhite,
                            modifier = Modifier.padding(horizontal = 7.dp, vertical = 3.dp)
                        )
                    }

                    if (isCleared) {
                        Surface(
                            color = EkgGreen.copy(alpha = 0.2f),
                            border = BorderStroke(1.dp, EkgGreen),
                            shape = RoundedCornerShape(4.dp)
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                            ) {
                                Icon(Icons.Filled.CheckCircle, contentDescription = null, tint = EkgGreen, modifier = Modifier.size(12.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text(stringResource(R.string.badge_cleared), style = MaterialTheme.typography.labelSmall, color = EkgGreen)
                            }
                        }
                    } else if (level.isBossStage) {
                        Surface(
                            color = BloodCrimson.copy(alpha = 0.85f),
                            shape = RoundedCornerShape(4.dp)
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                            ) {
                                Icon(Icons.Filled.Warning, contentDescription = null, tint = AshWhite, modifier = Modifier.size(12.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text(stringResource(R.string.badge_boss), style = MaterialTheme.typography.labelSmall, color = AshWhite)
                            }
                        }
                    }
                }
            }

            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1.25f)
                    .padding(10.dp),
                verticalArrangement = Arrangement.SpaceBetween
            ) {
                Column {
                    Text(
                        text = stringResource(level.nameRes),
                        style = MaterialTheme.typography.titleLarge.copy(fontSize = 17.sp),
                        color = AshWhite,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    Spacer(modifier = Modifier.height(3.dp))
                    Text(
                        text = stringResource(level.descRes),
                        style = MaterialTheme.typography.bodyMedium.copy(fontSize = 12.sp, lineHeight = 15.sp),
                        color = SteelMuted,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = stringResource(level.threatRes),
                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                        color = if (level.isBossStage) BloodCrimsonBright else CautionAmber,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }

                Button(
                    onClick = onPlay,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(48.dp)
                        .testTag("play_level_${level.id}_button"),
                    shape = RoundedCornerShape(6.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (level.isBossStage) BloodCrimson else Color(0xFF28323B),
                        contentColor = AshWhite
                    )
                ) {
                    Text(stringResource(R.string.btn_deploy), style = MaterialTheme.typography.labelLarge)
                }
            }
        }
    }
}
