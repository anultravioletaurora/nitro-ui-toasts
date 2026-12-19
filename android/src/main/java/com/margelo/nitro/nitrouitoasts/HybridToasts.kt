package com.margelo.nitro.nitrouitoasts

import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Handler
import android.os.Looper
import android.view.Gravity
import android.view.HapticFeedbackConstants
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.view.accessibility.AccessibilityManager
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import com.margelo.nitro.core.ArrayBuffer
import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.callAndForget
import com.margelo.nitro.renderer.AndroidHost
import java.io.File
import java.util.concurrent.ExecutionException
import java.util.concurrent.FutureTask

private const val DEFAULT_SHADOW_OPACITY = 0.16
private const val DEFAULT_SHADOW_RADIUS = 16.0
private const val SNACKBAR_MARGIN = 8.0
private const val SNACKBAR_MAX_WIDTH = 600.0
private const val SNACKBAR_CORNER_RADIUS = 4f
private const val SNACKBAR_ELEVATION = 6f
private const val SNACKBAR_MIN_HEIGHT = 48f
private const val SNACKBAR_TEXT_SIZE = 14f

class HybridToasts : HybridNativeToastsSpec() {
  companion object : HybridNativeToastsSpec.Companion {
    private val main = Handler(Looper.getMainLooper())
    private val presenter = ToastPresenter()

    private inline fun <T> onMain(crossinline action: () -> T): T {
      if (Looper.myLooper() == Looper.getMainLooper()) return action()
      val task = FutureTask { action() }
      main.post(task)
      return try {
        task.get()
      } catch (error: ExecutionException) {
        throw error.cause ?: error
      }
    }

    override fun configure(light: NativeToastStyle, dark: NativeToastStyle) {
      onMain { presenter.configure(light, dark) }
    }

    override fun show(options: NativeToastOptions) {
      AndroidHost.activity
      onMain { presenter.show(options) }
    }

    override fun update(id: String, options: NativeToastOptions) {
      AndroidHost.activity
      onMain { presenter.update(id, options) }
    }

    override fun dismiss(id: String) {
      onMain { presenter.dismiss(id.takeIf(String::isNotEmpty)) }
    }

    override fun setBottomInset(inset: Double) {
      onMain { presenter.setBottomInset(inset.coerceAtLeast(0.0)) }
    }

    override fun registerIconFont(name: String, data: ArrayBuffer) {
      val buffer = data.getBuffer(false)
      onMain { ToastIconFonts.register(name, buffer) }
    }

    override fun setPressHandler(handler: Callback<(id: String) -> Unit>) {
      onMain { presenter.pressHandler = handler }
    }
  }
}

/** Fonts registered for toast icons, keyed by the name given at registration. */
private object ToastIconFonts {
  private val registered = mutableMapOf<String, Typeface>()

  fun register(name: String, data: java.nio.ByteBuffer) {
    // Typeface reads fonts from files, not from memory.
    val directory = File(AndroidHost.context.cacheDir, "toast-icon-fonts")
    directory.mkdirs()
    val file = File(directory, name)
    file.outputStream().channel.use { channel -> channel.write(data.duplicate()) }
    // Typeface.createFromFile falls back to the default typeface for bytes it can't read; the builder returns null.
    val typeface = Typeface.Builder(file).build()
    if (typeface == null) {
      file.delete()
      throw IllegalArgumentException("Icon font $name could not be decoded.")
    }
    registered[name] = typeface
  }

  fun load(name: String): Typeface? = registered[name]
}

private class ToastPresenter {
  private val main = Handler(Looper.getMainLooper())
  private var lightStyle: NativeToastStyle? = null
  private var darkStyle: NativeToastStyle? = null
  private var activeId: String? = null
  private var activeView: ToastCardView? = null
  private var timer: Runnable? = null
  private var bottomInset = 0.0
  private var windowManager: WindowManager? = null
  private var params: WindowManager.LayoutParams? = null
  var pressHandler: Callback<(id: String) -> Unit>? = null

  private fun currentStyle(): NativeToastStyle {
    val context = AndroidHost.context
    val night = context.resources.configuration.uiMode and 0x30 == 0x20
    return (if (night) darkStyle else lightStyle)
      ?: lightStyle
      ?: darkStyle
      ?: NativeToastStyle(0xffffffffL.toDouble(), 0x16151dffL.toDouble(), 0x615d72ffL.toDouble(), "", "", "", 15.0, 13.0, 19.0, 22.0, null, 0.0, 0x000000ffL.toDouble(), DEFAULT_SHADOW_OPACITY, DEFAULT_SHADOW_RADIUS, false, null, false)
  }

  fun configure(light: NativeToastStyle, dark: NativeToastStyle) {
    lightStyle = light
    darkStyle = dark
    activeView?.let { view -> activeId?.let { view.apply(currentStyle(), view.options) } }
  }

  fun show(options: NativeToastOptions) {
    val activity = AndroidHost.activity
    cancelTimer()
    if (activeId != options.id) dismiss(null, animate = false)

    val view = activeView ?: ToastCardView(activity).also { card ->
      card.apply(currentStyle(), options)
      val decor = activity.window.decorView
      val token = decor.windowToken ?: throw IllegalStateException("The NitroUI Activity window is not attached.")
      val manager = activity.getSystemService(WindowManager::class.java)
      val layout = WindowManager.LayoutParams(
        WindowManager.LayoutParams.WRAP_CONTENT,
        WindowManager.LayoutParams.WRAP_CONTENT,
        WindowManager.LayoutParams.TYPE_APPLICATION_PANEL,
        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
          WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL or
          WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
        android.graphics.PixelFormat.TRANSLUCENT,
      ).apply {
        this.token = token
        gravity = Gravity.TOP or Gravity.CENTER_HORIZONTAL
      }
      manager.addView(card, layout)
      windowManager = manager
      params = layout
      activeView = card
      activeId = options.id
      card.setOnTouchListener { _, event -> handleSwipe(event, card) }
      card.setOnClickListener {
        val current = card.options
        if (current?.pressable == true) pressHandler?.callAndForget(current.id) else dismiss(activeId)
      }
    }

    activeId = options.id
    view.apply(currentStyle(), options)
    position(view, options.position)
    view.animateIn(options.position)
    performHaptic(view, options.haptic)
    if (view.isTouchExplorationEnabled()) {
      view.announceForAccessibility(options.message.ifEmpty { options.title })
    }
    scheduleDismiss(options.id, options.duration, view.isTouchExplorationEnabled())
  }

  fun update(id: String, options: NativeToastOptions) {
    val view = activeView ?: return
    if (activeId != id) return
    cancelTimer()
    view.apply(currentStyle(), options)
    position(view, options.position)
    scheduleDismiss(id, options.duration, view.isTouchExplorationEnabled())
  }

  fun setBottomInset(inset: Double) {
    bottomInset = inset
    activeView?.let { view ->
      if (params != null) position(view, view.options?.position ?: ToastPosition.TOP)
    }
  }

  fun dismiss(id: String?, animate: Boolean = true) {
    if (id != null && id != activeId) return
    val view = activeView ?: return
    cancelTimer()
    activeId = null
    val manager = windowManager
    val remove: () -> Unit = {
      try {
        if (view.parent != null) manager?.removeView(view)
      } finally {
        if (activeView === view) {
          activeView = null
          windowManager = null
          params = null
        }
      }
      Unit
    }
    if (animate) view.animateOut(view.options?.position ?: ToastPosition.TOP, remove) else remove()
  }

  private fun position(view: ToastCardView, requested: ToastPosition) {
    val layout = params ?: return
    val decor = AndroidHost.activity.window.decorView
    val decorInsets = decor.rootWindowInsets
    val systemInset = if (decorInsets == null) 0 else decorInsets.systemWindowInsetTop
    val position = if (view.isSnackbar) ToastPosition.BOTTOM else requested
    val margin = if (view.isSnackbar) SNACKBAR_MARGIN else 12.0
    layout.gravity = when (position) {
      ToastPosition.TOP -> Gravity.TOP or Gravity.CENTER_HORIZONTAL
      ToastPosition.BOTTOM -> Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL
    }
    layout.width = if (view.isSnackbar) {
      (decor.width - dp(SNACKBAR_MARGIN * 2)).coerceIn(0, dp(SNACKBAR_MAX_WIDTH))
    } else {
      WindowManager.LayoutParams.WRAP_CONTENT
    }
    layout.y = if (position == ToastPosition.TOP) dp(margin) + systemInset else dp(margin + bottomInset) + decorInsets?.systemWindowInsetBottom.orZero()
    windowManager?.updateViewLayout(view, layout)
  }

  private fun performHaptic(view: View, haptic: ToastHaptic) {
    val constant = when (haptic) {
      ToastHaptic.NONE -> return
      ToastHaptic.LIGHT -> HapticFeedbackConstants.KEYBOARD_TAP
      ToastHaptic.MEDIUM -> HapticFeedbackConstants.CONTEXT_CLICK
      ToastHaptic.HEAVY -> HapticFeedbackConstants.LONG_PRESS
      ToastHaptic.SUCCESS -> if (android.os.Build.VERSION.SDK_INT >= 30) HapticFeedbackConstants.CONFIRM else HapticFeedbackConstants.VIRTUAL_KEY
      ToastHaptic.WARNING, ToastHaptic.ERROR -> if (android.os.Build.VERSION.SDK_INT >= 30) HapticFeedbackConstants.REJECT else HapticFeedbackConstants.LONG_PRESS
    }
    view.performHapticFeedback(constant)
  }

  private fun scheduleDismiss(id: String, duration: Double, screenReader: Boolean) {
    if (duration <= 0) return
    val work = Runnable { dismiss(id) }
    timer = work
    main.postDelayed(work, (duration * if (screenReader) 2 else 1).toLong())
  }

  private fun cancelTimer() {
    timer?.let { main.removeCallbacks(it) }
    timer = null
  }

  private fun handleSwipe(event: MotionEvent, view: ToastCardView): Boolean {
    if (view.isSnackbar) return handleSnackbarSwipe(event, view)
    when (event.actionMasked) {
      MotionEvent.ACTION_DOWN -> view.tag = event.rawY
      MotionEvent.ACTION_MOVE -> {
        val start = view.tag as? Float ?: event.rawY
        view.translationY = event.rawY - start
      }
      MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
        if (kotlin.math.abs(view.translationY) > dp(40)) dismiss(activeId) else view.animate().translationY(0f).setDuration(150).start()
        view.tag = null
      }
    }
    return false
  }

  /** Material snackbars are swiped away sideways. */
  private fun handleSnackbarSwipe(event: MotionEvent, view: View): Boolean {
    when (event.actionMasked) {
      MotionEvent.ACTION_DOWN -> view.tag = event.rawX
      MotionEvent.ACTION_MOVE -> {
        val start = view.tag as? Float ?: event.rawX
        view.translationX = event.rawX - start
        view.alpha = 1f - (kotlin.math.abs(view.translationX) / view.width).coerceIn(0f, 1f)
      }
      MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
        if (kotlin.math.abs(view.translationX) > view.width / 3f) {
          dismiss(activeId)
        } else {
          view.animate().translationX(0f).alpha(1f).setDuration(150).start()
        }
        view.tag = null
      }
    }
    return false
  }

  private fun dp(value: Double): Int = (value * AndroidHost.context.resources.displayMetrics.density).toInt()
  private fun dp(value: Int): Int = dp(value.toDouble())
  private fun Int?.orZero(): Int = this ?: 0
}

private class ToastCardView(context: android.content.Context) : LinearLayout(context) {
  private val icon = TextView(context)
  private val spinner = ProgressBar(context)
  private val labels = LinearLayout(context)
  private val title = TextView(context)
  private val message = TextView(context)
  var options: NativeToastOptions? = null
    private set
  var isSnackbar = false
    private set

  init {
    orientation = HORIZONTAL
    gravity = Gravity.CENTER_VERTICAL
    val density = resources.displayMetrics.density
    val horizontal = (16 * density).toInt()
    val vertical = (12 * density).toInt()
    setPadding(horizontal, vertical, horizontal, vertical)
    elevation = 12 * density
    isClickable = true
    isFocusable = false
    importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_YES
    if (android.os.Build.VERSION.SDK_INT >= 19) {
      accessibilityLiveRegion = View.ACCESSIBILITY_LIVE_REGION_POLITE
    }
    icon.textSize = 19f
    icon.setTypeface(null, Typeface.BOLD)
    icon.visibility = GONE
    spinner.visibility = GONE
    addView(icon, LayoutParams(LayoutParams.WRAP_CONTENT, LayoutParams.WRAP_CONTENT).apply { marginEnd = (12 * density).toInt() })
    addView(spinner, LayoutParams((20 * density).toInt(), (20 * density).toInt()).apply { marginEnd = (12 * density).toInt() })
    labels.orientation = VERTICAL
    labels.addView(title)
    labels.addView(message)
    addView(labels, LayoutParams(LayoutParams.WRAP_CONTENT, LayoutParams.WRAP_CONTENT, 1f))
  }

  fun apply(style: NativeToastStyle, options: NativeToastOptions?) {
    if (options == null) return
    this.options = options
    isSnackbar = style.snackbar
    if (style.snackbar) {
      applySnackbar(style, options)
      return
    }
    minimumHeight = 0
    val padding = (16 * resources.displayMetrics.density).toInt()
    val vertical = (12 * resources.displayMetrics.density).toInt()
    setPadding(padding, vertical, padding, vertical)
    background = GradientDrawable().apply {
      setColor(parseColor(style.background))
      cornerRadius = style.cornerRadius.toFloat() * resources.displayMetrics.density
      val border = style.borderColor
      if (border != null && style.borderWidth > 0) {
        setStroke((style.borderWidth * resources.displayMetrics.density).toInt().coerceAtLeast(1), parseColor(border))
      }
    }
    val shadowScale = style.shadowOpacity / DEFAULT_SHADOW_OPACITY
    val radiusScale = style.shadowRadius / DEFAULT_SHADOW_RADIUS
    elevation = 12 * resources.displayMetrics.density * (radiusScale * shadowScale.coerceAtLeast(1.0)).toFloat()
    if (android.os.Build.VERSION.SDK_INT >= 28) {
      val color = parseColor(style.shadowColor)
      val alpha = (Color.alpha(color) * shadowScale.coerceAtMost(1.0)).toInt()
      val shadow = Color.argb(alpha, Color.red(color), Color.green(color), Color.blue(color))
      outlineSpotShadowColor = shadow
      outlineAmbientShadowColor = shadow
    }
    title.text = options.title
    title.setTextColor(parseColor(style.title))
    title.textSize = style.titleSize.toFloat()
    title.typeface = if (style.titleFont.isEmpty()) Typeface.create(Typeface.DEFAULT, Typeface.BOLD) else Typeface.create(style.titleFont, Typeface.BOLD)
    message.text = options.message
    message.visibility = if (options.message.isEmpty()) GONE else VISIBLE
    message.setTextColor(parseColor(style.message))
    message.textSize = style.messageSize.toFloat()
    message.typeface = if (style.messageFont.isEmpty()) Typeface.DEFAULT else Typeface.create(style.messageFont, Typeface.NORMAL)
    val night = resources.configuration.uiMode and 0x30 == 0x20
    val tint = parseColor((if (night) options.tintDark else null) ?: options.tint ?: style.title)
    icon.setTextColor(tint)
    icon.textSize = style.iconSize.toFloat()
    icon.typeface = if (style.iconFont.isEmpty()) {
      Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
    } else {
      ToastIconFonts.load(style.iconFont) ?: Typeface.create(style.iconFont, Typeface.NORMAL)
    }
    if (options.icon == "loading") {
      icon.visibility = GONE
      spinner.visibility = VISIBLE
      if (android.os.Build.VERSION.SDK_INT >= 21) spinner.indeterminateTintList = android.content.res.ColorStateList.valueOf(tint)
    } else {
      spinner.visibility = GONE
      icon.text = symbol(options.icon)
      icon.visibility = if (options.icon.isEmpty()) GONE else VISIBLE
    }
    contentDescription = options.message.takeIf(String::isNotEmpty)?.let { "${options.title}. $it" } ?: options.title
  }

  /**
   * Lays the toast out as a Material 3 snackbar: the style's colours inverted, 4dp corners,
   * level 3 elevation, 14sp text and no icon.
   */
  private fun applySnackbar(style: NativeToastStyle, options: NativeToastOptions) {
    val density = resources.displayMetrics.density
    val container = parseColor(style.title)
    val text = parseColor(style.background)
    background = GradientDrawable().apply {
      setColor(container)
      cornerRadius = SNACKBAR_CORNER_RADIUS * density
    }
    elevation = SNACKBAR_ELEVATION * density
    if (android.os.Build.VERSION.SDK_INT >= 28) {
      outlineSpotShadowColor = Color.BLACK
      outlineAmbientShadowColor = Color.BLACK
    }
    minimumHeight = (SNACKBAR_MIN_HEIGHT * density).toInt()
    setPadding((16 * density).toInt(), (14 * density).toInt(), (16 * density).toInt(), (14 * density).toInt())
    icon.visibility = GONE
    spinner.visibility = GONE
    title.text = options.title
    title.setTextColor(text)
    title.textSize = SNACKBAR_TEXT_SIZE
    title.typeface = if (style.titleFont.isEmpty()) Typeface.DEFAULT else Typeface.create(style.titleFont, Typeface.NORMAL)
    message.text = options.message
    message.visibility = if (options.message.isEmpty()) GONE else VISIBLE
    message.setTextColor(text)
    message.textSize = SNACKBAR_TEXT_SIZE
    message.typeface = if (style.messageFont.isEmpty()) Typeface.DEFAULT else Typeface.create(style.messageFont, Typeface.NORMAL)
    contentDescription = options.message.takeIf(String::isNotEmpty)?.let { "${options.title}. $it" } ?: options.title
  }

  fun animateIn(position: ToastPosition) {
    if (isSnackbar) {
      translationX = 0f
      translationY = 0f
      alpha = 0f
      scaleX = 0.8f
      scaleY = 0.8f
      animate().alpha(1f).scaleX(1f).scaleY(1f).setDuration(150)
        .setInterpolator(android.view.animation.DecelerateInterpolator()).start()
      return
    }
    translationY = if (position == ToastPosition.TOP) -height.toFloat() else height.toFloat()
    alpha = 0f
    animate().translationY(0f).alpha(1f).setDuration(250).start()
  }

  fun animateOut(position: ToastPosition, completion: () -> Unit) {
    if (isSnackbar) {
      animate().alpha(0f).setDuration(75).withEndAction(completion).start()
      return
    }
    animate().translationY(if (position == ToastPosition.TOP) -height.toFloat() else height.toFloat())
      .alpha(0f).setDuration(180).withEndAction(completion).start()
  }

  fun isTouchExplorationEnabled(): Boolean {
    val manager = context.getSystemService(android.content.Context.ACCESSIBILITY_SERVICE) as AccessibilityManager
    return manager.isEnabled && manager.isTouchExplorationEnabled
  }

  private fun symbol(name: String): String = when (name) {
    "check-circle" -> "✓"
    "alert" -> "!"
    "information" -> "i"
    "heart" -> "♥"
    else -> name
  }

  /** Converts the 0xRRGGBBAA number `processColor` returns to an Android colour. */
  private fun parseColor(value: Double): Int {
    val number = value.toLong()
    return Color.argb(
      (number and 0xff).toInt(),
      ((number shr 24) and 0xff).toInt(),
      ((number shr 16) and 0xff).toInt(),
      ((number shr 8) and 0xff).toInt(),
    )
  }

}
