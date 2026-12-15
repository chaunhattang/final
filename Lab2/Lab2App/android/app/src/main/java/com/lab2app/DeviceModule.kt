package com.lab2app

import android.content.Context
import android.os.BatteryManager
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class DeviceModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String {
        return "DeviceModule"
    }

    // Exercise 1: Lấy phần trăm pin hiện tại bằng BatteryManager
    @ReactMethod
    fun getBatteryPercentage(promise: Promise) {
        try {
            val bm = reactApplicationContext.getSystemService(Context.BATTERY_SERVICE) as BatteryManager
            val percentage = bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)
            promise.resolve(percentage)
        } catch (e: Exception) {
            promise.reject("BATTERY_ERROR", e.message)
        }
    }

    // Exercise 2: Chỉnh độ sáng màn hình (giá trị từ 0.0f đến 1.0f)
    @ReactMethod
    fun setBrightness(brightness: Float) {
        val activity = reactApplicationContext.currentActivity ?: return
        activity.runOnUiThread {
            val layoutParams = activity.window.attributes
            layoutParams.screenBrightness = brightness
            activity.window.attributes = layoutParams
        }
    }
}