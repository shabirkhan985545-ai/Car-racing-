package com.example

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Color
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.os.Build
import android.os.Bundle
import android.os.VibrationEffect
import android.os.Vibrator
import android.view.Surface
import android.view.View
import android.view.WindowManager
import android.webkit.ConsoleMessage
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color as ComposeColor
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.example.ui.theme.MyApplicationTheme

class MainActivity : ComponentActivity(), SensorEventListener {

  private var webView: WebView? = null
  private lateinit var sensorManager: SensorManager
  private var tiltSensor: Sensor? = null
  private var lastTiltDispatchMs = 0L

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    enableEdgeToEdge()
    configureImmersiveMode()
    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

    sensorManager = getSystemService(Context.SENSOR_SERVICE) as SensorManager
    tiltSensor =
      sensorManager.getDefaultSensor(Sensor.TYPE_GRAVITY)
        ?: sensorManager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)

    setContent {
      MyApplicationTheme(darkTheme = true, dynamicColor = false) {
        RacingWebViewScreen(
          onWebViewReady = { wv -> webView = wv },
          onBackPressedAction = { handleGameBackNavigation() },
        )
      }
    }
  }

  private fun configureImmersiveMode() {
    val controller = WindowCompat.getInsetsController(window, window.decorView)
    controller.systemBarsBehavior =
      WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
    controller.hide(WindowInsetsCompat.Type.systemBars())
  }

  private fun handleGameBackNavigation() {
    val wv = webView
    if (wv == null) {
      finish()
      return
    }
    wv.evaluateJavascript(
      """
      (function() {
        if (!window.game) return 'exit';
        if (window.game.state === 'racing') {
          window.game.pauseRace();
          return 'handled';
        }
        if (window.game.state === 'paused') {
          window.game.resumeRace();
          return 'handled';
        }
        if (window.game.state !== 'home') {
          window.game._returnToMainMenu();
          return 'handled';
        }
        return 'exit';
      })();
      """
        .trimIndent()
    ) { result ->
      if (result?.contains("exit") == true) {
        finish()
      }
    }
  }

  override fun onResume() {
    super.onResume()
    configureImmersiveMode()
    webView?.onResume()
    webView?.evaluateJavascript("if (window.game && window.game.audio) window.game.audio.resume();", null)
    tiltSensor?.let {
      sensorManager.registerListener(this, it, SensorManager.SENSOR_DELAY_GAME)
    }
  }

  override fun onPause() {
    super.onPause()
    sensorManager.unregisterListener(this)
    webView?.evaluateJavascript(
      "if (window.game) { if (window.game.state === 'racing') window.game.pauseRace(); if (window.game.audio) window.game.audio.suspend(); }",
      null,
    )
    webView?.onPause()
  }

  override fun onDestroy() {
    webView?.destroy()
    webView = null
    super.onDestroy()
  }

  override fun onSensorChanged(event: SensorEvent?) {
    if (event == null || webView == null) return
    val now = System.currentTimeMillis()
    if (now - lastTiltDispatchMs < 24L) return
    lastTiltDispatchMs = now

    @Suppress("DEPRECATION")
    val rotation =
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
        display?.rotation ?: Surface.ROTATION_0
      } else {
        windowManager.defaultDisplay.rotation
      }

    val ax = event.values[0]
    val ay = event.values[1]
    val rawTilt =
      when (rotation) {
        Surface.ROTATION_90 -> ay
        Surface.ROTATION_270 -> -ay
        Surface.ROTATION_180 -> ax
        else -> -ax
      }
    val normalized = (rawTilt / 6.0f).coerceIn(-1f, 1f)
    webView?.evaluateJavascript("if (window.onAndroidTilt) window.onAndroidTilt($normalized);", null)
  }

  override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) = Unit

  inner class AndroidGameBridge {
    @JavascriptInterface
    fun exitApp() {
      runOnUiThread { finish() }
    }

    @JavascriptInterface
    fun vibrate(durationMs: Long) {
      val vibrator = getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator ?: return
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        vibrator.vibrate(
          VibrationEffect.createOneShot(durationMs.coerceIn(5, 100), VibrationEffect.DEFAULT_AMPLITUDE)
        )
      } else {
        @Suppress("DEPRECATION")
        vibrator.vibrate(durationMs.coerceIn(5, 100))
      }
    }
  }

  @SuppressLint("SetJavaScriptEnabled")
  @Composable
  fun RacingWebViewScreen(
    onWebViewReady: (WebView) -> Unit,
    onBackPressedAction: () -> Unit,
  ) {
    BackHandler { onBackPressedAction() }

    Box(
      modifier =
        Modifier.fillMaxSize().background(ComposeColor(0xFF070B14))
    ) {
      AndroidView(
        modifier = Modifier.fillMaxSize(),
        factory = { ctx ->
          WebView(ctx).apply {
            setBackgroundColor(Color.parseColor("#070B14"))
            setLayerType(View.LAYER_TYPE_HARDWARE, null)

            settings.apply {
              javaScriptEnabled = true
              domStorageEnabled = true
              allowFileAccess = true
              @Suppress("DEPRECATION")
              allowFileAccessFromFileURLs = true
              mediaPlaybackRequiresUserGesture = false
              useWideViewPort = true
              loadWithOverviewMode = true
              setSupportZoom(false)
              builtInZoomControls = false
              displayZoomControls = false
              cacheMode = WebSettings.LOAD_DEFAULT
            }

            addJavascriptInterface(AndroidGameBridge(), "AndroidBridge")
            webViewClient = WebViewClient()
            webChromeClient =
              object : WebChromeClient() {
                override fun onConsoleMessage(consoleMessage: ConsoleMessage?): Boolean {
                  return super.onConsoleMessage(consoleMessage)
                }
              }
            loadUrl("file:///android_asset/index.html")
            onWebViewReady(this)
          }
        },
      )
    }
  }
}
