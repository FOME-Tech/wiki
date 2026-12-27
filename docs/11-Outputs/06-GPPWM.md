# General Purpose PWM (GPPWM)

FOME has four general purpose outputs, and each one follows its own 8x8 table. You choose the inputs for the two table axes. The output can be variable duty (PWM, pulse width modulation) or simple on/off. Use them for anything without its own feature, such as intake flaps, VTEC-style cam solenoids, water pumps, oil cooler fans and shift lights.

Settings are under **Advanced > General Purpose PWM 1** to **General Purpose PWM 4**.

## How it works

About 20 times a second, each channel reads its two axis inputs and looks up a value from 0 to 100% in its table. The ECU interpolates between cells. If an input goes past the end of an axis, the ECU uses the value at the edge. What happens next depends on **Frequency**:

- **PWM mode** (1 to 500 Hz): the table value is the output duty.
- **On/off mode** (0 Hz): the output turns on when the table value rises above **On above duty**, and off when it falls below **Off below duty**. In between, it keeps its previous state. This gap, called hysteresis, stops the output from switching on and off rapidly.

The table is the only thing that controls the output. The channel doesn't check whether the engine is running. If that matters, use RPM for one of the axes and set the 0 RPM cells to suit.

:::warning
Don't run a fuel pump from a GPPWM channel alone. It has none of the [fuel pump control](/Outputs/Fuel-Pump-Relay) logic, so the pump can keep running after a stall or a crash. If you use a channel to vary pump speed, power the pump driver through the normal fuel pump relay.
:::

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Output | - | Pin the channel drives. Set this first, because most of the other settings are greyed out until you do |
| Frequency | hz | PWM frequency, up to 500. 0 selects on/off mode |
| On above duty | % | On/off mode only. The output turns on above this table value |
| Off below duty | % | On/off mode only. The output turns off below this table value |
| Duty if error | % | Used instead of the table when either axis input isn't valid |
| X Axis | - | Input for the horizontal axis |
| Y Axis | - | Input for the vertical axis |
| Note | - | Your name for the channel, also used as its gauge title |

**Output** and **Frequency** changes take effect when you burn. The rest take effect as soon as TunerStudio sends them.

### On above duty and Off below duty

**Off below duty** must not be higher than **On above duty**. If it is, the ECU raises a critical error and stops the engine. The ECU checks this as soon as TunerStudio sends either value, so change them in the right order:

- If you raise both, change **On above duty** first.
- If you lower both, change **Off below duty** first.

With **On above duty** at 100, the output never turns on. With **Off below duty** at 0, it never turns off once it's on. 60 and 40 work well with a table of 0s and 100s.

### Duty if error

Choose the value that is safest for the hardware. This is usually 100 for a cooling device, and 0 for something that should stay off. In on/off mode, use 0 or 100. This value goes through the same two thresholds, so a value between them leaves the output as it was.

### X Axis and Y Axis

Both axes offer the same inputs:

| Input | Notes |
| --- | --- |
| Zero | Always 0. Use it for an axis you don't need |
| RPM, Fuel Load, Ignition Load | |
| TPS, Accel Pedal | %. **TPS** is the throttle itself, not the pedal, on electronic throttle cars |
| MAP, Baro pressure, Oil pressure, Fuel pressure | kPa. **Fuel pressure** is the low pressure sensor |
| CLT, IAT, Oil temp, Fuel temp, Aux Temp 1 and 2, ECU temp | °C |
| EGT 1 and 2 | °C |
| Vehicle speed | km/h |
| Gear (detected) | 0 is neutral or unknown |
| Boost target, Boost error | kPa. Closed loop boost control only. **Boost error** is positive when boost is below target |
| Turbo speed | Thousands of RPM |
| VVT 1 I, 1 E, 2 I, 2 E | Cam position in degrees, by bank, intake or exhaust |
| Ethanol (Flex) %, Fuel level, Clutch position | % |
| Battery Voltage | V |
| AC State | 100 when the A/C compressor is on, 0 when it is off |
| Lateral accel, Longitudinal accel | m/s² |
| Aux Linear 1 to 4 | The units you calibrated the [sensor](/Sensors-And-Gauges/General-Sensors/Aux-Sensors) in |
| Aux speed 1 and 2 | Hz |
| Lua Gauge 1 to 8 | A value set by your [Lua script](/Lua/Lua-Scripting) |
| GPPWM Output 1 to 4 | Another channel's output in %. An on/off channel reads 0 or 100 |

The two axes have different ranges:

- **X axis** points are whole numbers, up to ±30000. RPM belongs here.
- **Y axis** points have one decimal place, but only go up to ±1000. Use this axis for inputs that need fine steps, such as battery voltage or acceleration.

:::tip
If you don't need an axis, set it to **Zero** and use the same values all along it. If you leave it on a sensor and that sensor fails, the channel uses **Duty if error**, even if the table ignores that sensor.
:::

## Setup

:::warning
Never drive a mechanical relay in PWM mode. It will chatter and burn its contacts.
:::

1. Check that the output can carry the load. For anything larger than a small solenoid, use a relay or a driver module.
2. Set **Output** to the pin the device is wired to.
3. Set **Frequency**. For a relay or an on/off solenoid, use 0. For a PWM device, use the frequency in its datasheet.
4. Set **X Axis** and **Y Axis**.
5. Set **Duty if error**.
6. In on/off mode, set **On above duty** and **Off below duty**.
7. Enter the axis points in ascending order.
8. Fill the table. There is no invert setting, so if the device needs the opposite signal, swap the 0s and 100s.
9. Enter a **Note** so that you can recognise the channel later.
10. Burn.

### Example: intake flap solenoid

This opens an intake flap between about 3300 and 5800 RPM.

- **Frequency** 0, **On above duty** 60, **Off below duty** 40, **Duty if error** 0
- **X Axis** RPM, **Y Axis** Zero
- Every row of the table the same:

| RPM | 0 | 1000 | 2000 | 3000 | 3500 | 5500 | 6000 | 7000 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Table value | 0 | 0 | 0 | 0 | 100 | 100 | 0 | 0 |

Because the ECU interpolates the table, the switching points fall between the columns. With rising RPM, the value passes 60 at 3300 RPM and the output turns on. With falling RPM, it passes 40 at 3200 RPM and the output turns off. That gives 100 RPM of hysteresis. If you need more, move the columns or the thresholds further apart.

To open the flap only at high throttle, set **Y Axis** to TPS and put 0 in the low throttle rows. VTEC-style cam solenoids are set up the same way.

### Example: variable speed oil cooler fan

This runs a fan through a PWM fan controller, faster as the oil heats up and off at speed.

- **Frequency** as the fan controller needs, **Duty if error** 100
- **X Axis** Oil temp, **Y Axis** Vehicle speed
- 0% in the columns up to 90 °C, rising to 100% at 120 °C
- 0% in the rows above about 80 km/h, where airflow is enough. Consider keeping some duty in the hottest columns

If the oil temperature sensor fails, the fan runs at full speed. For the radiator fans, use [Fan Control](/Outputs/Fan-Control) instead, which has its own PWM mode.

### Fixed duty

Some devices need a constant duty, for example 50% for an electronic throttle clutch. Set both axes to **Zero** and fill the whole table with that value.

### Known working PWM controllers

- Ford part number F1FA-9D370-GA

## Checking it works

- The gauges are in the **GPPWM Outputs** category, titled with each channel's **Note**. The log channels are **GPPWM Output 1** to **GPPWM Output 4**. In on/off mode they show the output state, 0 or 100, not the table value.
- **gppwmXAxis 1** and **gppwmYAxis 1** (and so on for each channel) log the axis values. The cursor on the table shows the same thing.

If the device is safe to run, you can test the wiring with the engine off:

1. Save your tune.
2. Set both axes to **Zero**.
3. Fill the table with 100, or with the highest duty that's safe for the device. The output should turn on.
4. Fill the table with 0. The output should turn off.
5. Load the tune you saved, then burn.

## If it fails

If either axis input isn't valid, because its sensor has failed or isn't configured, the channel uses **Duty if error**. The invalid axis shows as 0 in the log.

Some inputs don't trigger this:

| Input | Without a valid signal |
| --- | --- |
| Vehicle speed | Reads 0, so the table's 0 km/h row or column is used |
| EGT 1 and 2 | Reads 0, so the coldest part of the table is used. Don't rely on **Duty if error** to protect against a failed EGT sensor |
| Lua Gauge 1 to 8 | Keeps its last value for 5 seconds after the script stops updating it, then uses **Duty if error** |

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Output stuck at the **Duty if error** value | One of the axis inputs isn't valid. Check both, including one you aren't using |
| Output never turns on in on/off mode | Table values don't go above **On above duty** |
| Output never turns off in on/off mode | Table values don't go below **Off below duty** |
| Output flicks on and off | Thresholds too close together, or a noisy axis input |
| Relay buzzes | **Frequency** isn't 0 |
| Works backwards | The device needs the opposite signal. Swap the 0s and 100s in the table, and check **Duty if error** |
| Critical error about "off below" greater than "on above" | **Off below duty** is higher than **On above duty** |

## Related

- [Fan Control](/Outputs/Fan-Control)
- [Boost Control](/Air-Path/Boost-Control)
- [VVT](/Air-Path/VVT)
- [Aux Sensors](/Sensors-And-Gauges/General-Sensors/Aux-Sensors)
- [Lua Scripting](/Lua/Lua-Scripting)
