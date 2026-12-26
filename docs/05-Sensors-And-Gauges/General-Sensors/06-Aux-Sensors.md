# Aux Sensors

FOME has four general-purpose linear analog inputs and two general-purpose frequency inputs, for sensors that have no dedicated input. Their readings can be logged, shown on a gauge, used as an axis of a [General purpose PWM](/Outputs/GPPWM) table, or read from a [Lua script](/Lua/Lua-Scripting).

Settings are under **Sensors > Aux sensors**.

## How it works

### Linear inputs

Each input reads a voltage and converts it to a value with a straight line through two calibration points: the value at a low voltage and the value at a high voltage. The units are whatever you enter. The sensor's datasheet gives the two points, for example 0.5 V at 0 and 4.5 V at 1000.

For a sensor that reads lower as voltage rises, enter the points as the sensor gives them and the line slopes the other way.

### Frequency inputs

Each input counts the falling edges of a digital signal and reports the frequency in Hz, averaged over **Aux speed averaging window**. If pulses are further apart than the window, the ECU measures from the previous pulse instead. When the next pulse is late, the reading starts to fall, and after 2 seconds without one it reads 0.

## Settings

Each linear sensor has its own panel, **Aux Linear Sensor #1** to **#4**. The voltage and value fields are greyed out until you choose an input.

| Setting | Units | Description |
| --- | --- | --- |
| ADC input | - | Analog input the sensor is wired to. Leave unset to disable this sensor |
| Low voltage | volts | Sensor output voltage at the first calibration point |
| Low value | - | Value the sensor reads at the low voltage |
| High voltage | volts | Sensor output voltage at the second calibration point |
| High value | - | Value the sensor reads at the high voltage |
| auxSpeedSensorInputPin1 | - | Digital input for the first frequency sensor |
| auxSpeedSensorInputPin2 | - | Digital input for the second frequency sensor |
| Aux speed averaging window | ms | Time both frequency inputs are averaged over. Longer is smoother but slower to respond |

### Output range of a linear sensor

A result below -5, or above the larger of **Low value** and **High value**, is treated as a failed reading rather than clamped. So:

- Set the two points to cover the sensor's full span, not just the range you expect to see.
- A sensor whose scale goes below -5 (for example -40 to 120) fails on the lower part of its range. Add an offset to both values so that they aren't negative.

The log has a resolution of 0.1 and can't go above about 3276, so choose units that fit. For example, use bar instead of Pa.

## Setup

1. Pick the analog or digital input the sensor is wired to (see your board's pinout).
2. For a linear sensor, enter its two calibration points as voltage and value pairs.
3. Burn, then compare the reading with a known reference.

## Checking it works

| Input | Gauge | Log channel | Table axis |
| --- | --- | --- | --- |
| Linear 1 to 4 | **Aux linear 1** to **4** | **Aux linear 1** to **4** | **Aux Linear 1** to **4** |
| Frequency 1 and 2 | **Aux Freq Input1** and **2** | **Aux speed 1** and **2** | **Aux speed 1 Hz** and **2 Hz** |

For a linear sensor, check it at a known state (for example a pressure sensor open to atmosphere), and if you can, at the other end of its range.

## If it fails

There are no fault codes.

A linear sensor is failed if no input is selected or the converted value is outside the range above. A disconnected or shorted sensor is only caught if its voltage converts to a value outside that range. When a sensor has failed:

- The gauge and log channel read 0.
- A General purpose PWM output using it as an axis uses its **Duty if error** value, and a PWM fan uses its **Safety duty**.
- Most other tables using it as an axis read 0.
- Lua reads nil.

A disconnected frequency sensor reads 0 Hz like a stopped one, and is not treated as failed. A frequency sensor with no pin set is.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Linear sensor always 0 | No **ADC input** set, sensor unplugged, or reading outside the allowed range |
| Reads 0 only at the top or bottom of its travel | The calibration points don't cover the full range |
| Reads high when it should read low | Voltage and value pairs entered the wrong way round |
| Reading is offset or scaled wrongly | Calibration points don't match the datasheet |
| Frequency always 0 | No pin set, no clean digital pulses, or less than one pulse every 2 seconds |
| Frequency noisy | **Aux speed averaging window** too short, or noise adding extra edges |

## Related

- [General purpose PWM](/Outputs/GPPWM)
- [Lua Scripting](/Lua/Lua-Scripting)
- [Aux Temp Sensors](/Sensors-And-Gauges/Temperature-Sensors/Aux-Temp)
