package com.lab3app

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.nfc.NfcAdapter
import android.nfc.Tag
import android.nfc.tech.Ndef
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import kotlin.math.atan2
import kotlin.math.roundToInt

class SensorModule(reactContext: ReactApplicationContext) :
    NativeSensorModuleSpec(reactContext) {

    companion object {
        const val NAME = "SensorModule"
    }

    private var nfcAdapter: NfcAdapter? = NfcAdapter.getDefaultAdapter(reactContext)
    private val sensorManager =
        reactContext.getSystemService(Context.SENSOR_SERVICE) as SensorManager
    private var gravity: FloatArray? = null
    private var geomagnetic: FloatArray? = null

    override fun getName(): String = NAME

    // ==================== EXERCISE 1: NFC ====================
    override fun startNfc() {
        val adapter = nfcAdapter
        if (adapter == null) {
            reactApplicationContext.emitDeviceEvent(
                "NfcStatus",
                "NFC is not supported on this device"
            )
            return
        }
        val activity = reactApplicationContext.currentActivity ?: return
        val flags = NfcAdapter.FLAG_READER_NFC_A or
            NfcAdapter.FLAG_READER_NFC_B or
            NfcAdapter.FLAG_READER_NFC_F or
            NfcAdapter.FLAG_READER_NFC_V or
            NfcAdapter.FLAG_READER_NFC_BARCODE

        adapter.enableReaderMode(activity, { tag: Tag ->
            val idHex = tag.id?.joinToString(":") { "%02X".format(it) } ?: "Unknown"
            val techs = tag.techList.joinToString(", ") { it.substringAfterLast('.') }
            var ndefText = "No NDEF message"

            val ndef = Ndef.get(tag)
            if (ndef != null) {
                try {
                    ndef.connect()
                    val msg = ndef.ndefMessage ?: ndef.cachedNdefMessage
                    val record = msg?.records?.firstOrNull()
                    if (record != null && record.payload.isNotEmpty()) {
                        val payload = record.payload
                        val langLen = payload[0].toInt() and 0x3F
                        ndefText = if (payload.size > langLen + 1) {
                            String(payload, langLen + 1, payload.size - langLen - 1, Charsets.UTF_8)
                        } else {
                            String(payload, Charsets.UTF_8)
                        }
                    }
                    ndef.close()
                } catch (_: Exception) {}
            }

            val map = Arguments.createMap().apply {
                putString("id", idHex)
                putString("techs", techs)
                putString("data", ndefText)
            }
            reactApplicationContext.emitDeviceEvent("NfcTagRead", map)
        }, flags, null)

        reactApplicationContext.emitDeviceEvent("NfcStatus", "Ready! Tap an NFC tag...")
    }

    override fun stopNfc() {
        val activity = reactApplicationContext.currentActivity ?: return
        nfcAdapter?.disableReaderMode(activity)
    }

    // ==================== EXERCISE 2: COMPASS ====================
    private val sensorListener = object : SensorEventListener {
        override fun onSensorChanged(event: SensorEvent) {
            if (event.sensor.type == Sensor.TYPE_ACCELEROMETER) {
                gravity = event.values.clone()
            }
            if (event.sensor.type == Sensor.TYPE_MAGNETIC_FIELD) {
                geomagnetic = event.values.clone()

                var angle = 0
                val g = gravity
                val m = geomagnetic
                if (g != null && m != null) {
                    val r = FloatArray(9)
                    val i = FloatArray(9)
                    if (SensorManager.getRotationMatrix(r, i, g, m)) {
                        val orientation = FloatArray(3)
                        SensorManager.getOrientation(r, orientation)
                        val deg = Math.toDegrees(orientation[0].toDouble())
                        angle = ((deg + 360) % 360).roundToInt()
                    }
                } else if (m != null) {
                    val deg = Math.toDegrees(atan2(m[1].toDouble(), m[0].toDouble()))
                    angle = ((deg + 360) % 360).roundToInt()
                }

                val dirs = arrayOf("N", "NE", "E", "SE", "S", "SW", "W", "NW")
                val dirIndex = ((angle + 22.5) / 45.0).toInt() % 8

                val map = Arguments.createMap().apply {
                    putInt("angle", angle)
                    putString("direction", dirs[dirIndex])
                }
                reactApplicationContext.emitDeviceEvent("CompassUpdate", map)
            }
        }

        override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {}
    }

    override fun startCompass() {
        val mag = sensorManager.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD)
        val acc = sensorManager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)
        if (mag != null) {
            sensorManager.registerListener(sensorListener, mag, SensorManager.SENSOR_DELAY_UI)
        }
        if (acc != null) {
            sensorManager.registerListener(sensorListener, acc, SensorManager.SENSOR_DELAY_UI)
        }
    }

    override fun stopCompass() {
        sensorManager.unregisterListener(sensorListener)
    }

    override fun addListener(eventName: String) {}

    override fun removeListeners(count: Double) {}
}