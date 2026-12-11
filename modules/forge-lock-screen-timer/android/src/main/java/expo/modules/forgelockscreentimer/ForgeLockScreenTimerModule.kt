package expo.modules.forgelockscreentimer

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.os.Build
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private const val CHANNEL_ID = "forge-workout-timer"
private const val NOTIFICATION_ID = 41071
private const val PREFS = "forge-lock-screen"
private const val ENABLED = "timer_enabled"

class ForgeLockScreenTimerModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ForgeLockScreenTimer")

    Function("available") {
      Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
    }

    Function("enabled") {
      appContext.reactContext?.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        ?.getBoolean(ENABLED, false) ?: false
    }

    Function("setEnabled") { value: Boolean ->
      val context = appContext.reactContext ?: return@Function false
      context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
        .putBoolean(ENABLED, value).apply()
      if (!value) manager(context).cancel(NOTIFICATION_ID)
      true
    }

    Function("sync") { deadlineMs: Double?, kind: String? ->
      val context = appContext.reactContext ?: return@Function false
      sync(context, deadlineMs, kind)
    }
  }

  private fun manager(context: Context): NotificationManager =
    context.getSystemService(NotificationManager::class.java)

  private fun sync(context: Context, deadlineMs: Double?, kind: String?): Boolean {
    val manager = manager(context)
    val enabled = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getBoolean(ENABLED, false)
    val deadline = deadlineMs?.takeIf { it.isFinite() }?.toLong() ?: 0L
    val remaining = deadline - System.currentTimeMillis()
    if (!enabled || remaining <= 0 || remaining > 86_400_000L ||
      (kind != "wod" && kind != "rest") || Build.VERSION.SDK_INT < Build.VERSION_CODES.O ||
      !manager.areNotificationsEnabled()
    ) {
      manager.cancel(NOTIFICATION_ID)
      return false
    }

    val channel = NotificationChannel(CHANNEL_ID, "Workout timers", NotificationManager.IMPORTANCE_LOW)
    channel.lockscreenVisibility = Notification.VISIBILITY_PUBLIC
    manager.createNotificationChannel(channel)
    if (manager.getNotificationChannel(CHANNEL_ID)?.importance == NotificationManager.IMPORTANCE_NONE) return false

    val launcher = context.packageManager.getLaunchIntentForPackage(context.packageName)
    val contentIntent = launcher?.let {
      PendingIntent.getActivity(context, 0, it, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    }
    val builder = Notification.Builder(context, CHANNEL_ID)
      .setSmallIcon(R.drawable.ic_forge_timer)
      .setContentTitle(if (kind == "wod") "WOD countdown" else "Rest countdown")
      .setVisibility(Notification.VISIBILITY_PUBLIC)
      .setCategory(Notification.CATEGORY_STOPWATCH)
      .setWhen(deadline)
      .setShowWhen(true)
      .setUsesChronometer(true)
      .setChronometerCountDown(true)
      .setOnlyAlertOnce(true)
      .setOngoing(true)
      .setTimeoutAfter(remaining)
    if (contentIntent != null) builder.setContentIntent(contentIntent)
    return try {
      manager.notify(NOTIFICATION_ID, builder.build())
      true
    } catch (_: SecurityException) {
      false
    }
  }
}
