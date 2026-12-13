package com.example.ui

import android.annotation.SuppressLint
import android.graphics.Color
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.view.View
import android.webkit.ConsoleMessage
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.example.viewmodel.WebCommand
import org.json.JSONObject

private const val LOCAL_ASSET_HOST = "appassets.androidplatform.net"
private const val LOCAL_GAME_URL = "https://$LOCAL_ASSET_HOST/assets/game/index.html"

class GameJsBridge(
    private val onReady: () -> Unit,
    private val onPause: () -> Unit,
    private val onMissionClear: (String) -> Unit,
    private val onPlayerDead: (String) -> Unit,
    private val onAutoFireChanged: (Boolean) -> Unit
) {
    private val mainHandler = Handler(Looper.getMainLooper())

    @JavascriptInterface
    fun onEngineReady() {
        mainHandler.post(onReady)
    }

    @JavascriptInterface
    fun onPauseRequested() {
        mainHandler.post(onPause)
    }

    @JavascriptInterface
    fun onMissionClear(statsJson: String) {
        mainHandler.post { onMissionClear.invoke(statsJson) }
    }

    @JavascriptInterface
    fun onPlayerDead(statsJson: String) {
        mainHandler.post { onPlayerDead.invoke(statsJson) }
    }

    @JavascriptInterface
    fun onAutoFireToggled(enabled: Boolean) {
        mainHandler.post { onAutoFireChanged.invoke(enabled) }
    }
}

@SuppressLint("SetJavaScriptEnabled", "ClickableViewAccessibility")
@Composable
fun GameWebViewHost(
    isGameplayActive: Boolean,
    webCommand: WebCommand?,
    onEngineReady: () -> Unit,
    onPauseRequested: () -> Unit,
    onMissionClear: (String) -> Unit,
    onPlayerDead: (String) -> Unit,
    onAutoFireChanged: (Boolean) -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current

    val webView = remember {
        WebView(context).apply {
            setBackgroundColor(Color.parseColor("#07090A"))
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false
            overScrollMode = View.OVER_SCROLL_NEVER

            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                allowFileAccess = false
                mediaPlaybackRequiresUserGesture = false
                setSupportZoom(false)
                builtInZoomControls = false
                displayZoomControls = false
                useWideViewPort = true
                loadWithOverviewMode = true
                cacheMode = WebSettings.LOAD_NO_CACHE
            }

            // Serve bundled local assets via a secure HTTPS origin with zero network traffic
            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(
                    view: WebView?,
                    request: WebResourceRequest?
                ): WebResourceResponse? {
                    val uri = request?.url ?: return null
                    if (uri.host != LOCAL_ASSET_HOST) {
                        // Block all external requests strictly (100% offline guarantee)
                        return WebResourceResponse("text/plain", "UTF-8", 403, "Forbidden", emptyMap(), null)
                    }
                    val path = uri.path?.removePrefix("/assets/") ?: return null
                    if (path.contains("..")) return null
                    return runCatching {
                        val mime = when {
                            path.endsWith(".html") -> "text/html"
                            path.endsWith(".js") -> "application/javascript"
                            path.endsWith(".css") -> "text/css"
                            else -> "application/octet-stream"
                        }
                        WebResourceResponse(mime, "UTF-8", context.assets.open(path))
                    }.getOrNull()
                }
            }

            webChromeClient = object : WebChromeClient() {
                override fun onConsoleMessage(consoleMessage: ConsoleMessage?): Boolean {
                    if (consoleMessage?.messageLevel() == ConsoleMessage.MessageLevel.ERROR) {
                        Log.w("DeadQuarantineJS", "${consoleMessage.message()} (${consoleMessage.lineNumber()})")
                    }
                    return true
                }
            }

            addJavascriptInterface(
                GameJsBridge(
                    onReady = onEngineReady,
                    onPause = onPauseRequested,
                    onMissionClear = onMissionClear,
                    onPlayerDead = onPlayerDead,
                    onAutoFireChanged = onAutoFireChanged
                ),
                "AndroidBridge"
            )
            loadUrl(LOCAL_GAME_URL)
        }
    }

    // Prevent WebView from intercepting touches while Compose overlays/menus are visible
    LaunchedEffect(isGameplayActive) {
        webView.setOnTouchListener { _, _ -> !isGameplayActive }
    }

    LaunchedEffect(webCommand?.seq) {
        val cmd = webCommand ?: return@LaunchedEffect
        val js = when (cmd) {
            is WebCommand.StartLevel -> {
                val quoted = JSONObject.quote(cmd.settingsJson)
                "window.DQApp && window.DQApp.startLevel(${cmd.levelId}, $quoted);"
            }
            is WebCommand.UpdateSettings -> {
                val quoted = JSONObject.quote(cmd.settingsJson)
                "window.DQApp && window.DQApp.updateSettings($quoted);"
            }
            is WebCommand.SetPaused -> {
                "window.DQApp && window.DQApp.setPaused(${cmd.paused});"
            }
        }
        webView.evaluateJavascript(js, null)
    }

    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_RESUME -> webView.onResume()
                Lifecycle.Event.ON_PAUSE -> webView.onPause()
                else -> Unit
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose {
            lifecycleOwner.lifecycle.removeObserver(observer)
            webView.removeJavascriptInterface("AndroidBridge")
            webView.destroy()
        }
    }

    AndroidView(
        factory = { webView },
        modifier = modifier.fillMaxSize()
    )
}
