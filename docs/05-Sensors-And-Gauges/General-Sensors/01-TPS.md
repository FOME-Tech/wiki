# Throttle Position Sensor

The throttle position sensor (TPS) tells the ECU how far the throttle is open. Alpha-N fuelling depends on it entirely, and acceleration enrichment, idle control, DFCO and many other features use it. This page covers the single sensor on a cable throttle. An electronic throttle needs two tracks: see [ETB Throttle Position Sensors](/Air-Path/ETB/ETB-TPS).

Settings are under **Sensors > TPS**.

## How it works

Most sensors are three-wire potentiometers: connect them to the ECU's 5 V sensor supply, sensor ground and an analog input. The ECU converts the signal voltage to a percentage with a straight line through two calibration points, **Primary min** (closed, 0 %) and **Primary max** (wide open, 100 %). The voltage can rise or fall as the throttle opens.

The calibration values are in TunerStudio's ADC units, where 1 V is 200 units.

If an accelerator pedal sensor is also configured, features that follow the driver's demand, such as idle control and DFCO, use the pedal instead. See [Accelerator Pedal](/Sensors-And-Gauges/Driver-Controls-And-Feedback/APP).

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| TPS minimum valid value | % | A reading below this counts as a failed sensor |
| TPS maximum valid value | % | A reading above this counts as a failed sensor |
| Primary sensor | - | Analog input the sensor is wired to |
| Primary min | ADC | Reading with the throttle closed |
| Primary max | ADC | Reading with the throttle wide open |

The two valid-value limits also apply to the pedal and the wastegate position sensor.

**Throttle Body #2** has the same fields for a second throttle. **Secondary sensor**, **Secondary min**, **Secondary max**, **Partial Secondary TPS Maximum** and the auto calibrate buttons are for dual-track and electronic throttles. Leave the secondary input unassigned for a single sensor. See [ETB Throttle Position Sensors](/Air-Path/ETB/ETB-TPS) and [Redundant Sensors](/Air-Path/ETB/Redundant-Sensors).

## Setup

1. Set **Primary sensor** under **Throttle Body #1** to the input the signal is wired to, and burn.
2. With the ignition on and the engine off, read the **Raw TPS 1 Primary** gauge with the throttle fully closed. Multiply the voltage by 200 and enter it as **Primary min**. For example, 0.5 V is 100.
3. Hold the throttle wide open and do the same for **Primary max**. Open it with the accelerator pedal, so that cable slack or a mis-set stop shows up.
4. Burn, and check the reading over the whole travel.

:::note
The two calibration points must be at least 0.5 V apart, or the ECU raises a fatal configuration error.
:::

Recalibrate after adjusting the throttle stop or replacing the sensor or throttle body.

## Checking it works

The dialog shows the **Raw TPS 1 Primary** gauge. The calibrated reading is the **Throttle position** gauge, logged as **TPS**. The raw voltage is logged as **Raw: TPS 1 primary**.

- Closed should read about 0 % and wide open about 100 %.
- It should rise smoothly, with no jumps or dropouts as you open the throttle slowly.
- The indicator should read **TPS OK**.

## If it fails

The sensor has failed if its reading is outside the two valid-value limits, or if the input isn't being sampled. A short to ground or 5 V is only detected if it falls outside those limits, so a sensor that works very close to 0 V or 5 V may not be covered.

The analog voltage inputs on FOME ECUs have weak pull-downs, so an unplugged or broken signal wire reads 0 V. That's detected as long as the sensor's own voltages stay well away from 0 V and 5 V.

**Throttle position** then reads 0 % and the indicator shows **TPS error**. If the fault persists, the ECU stores a [fault code](/Limits-And-Protections/Fault-Codes): P0122 (low), P0123 (high) or P0120 (not sampled). On a cable throttle with no pedal sensor:

| Feature | With a failed TPS |
| --- | --- |
| [Alpha-N](/Fuel/Fuel-Algorithms/AlphaN#if-it-fails) fuelling | No fuel is injected, and the engine stops |
| Throttle acceleration enrichment | Sees 0 %, so no enrichment |
| Estimated MAP (used if the MAP sensor fails) | Looked up at 0 % throttle |
| VE table with a TPS override | Uses 0 % |
| Target AFR or ignition table with a TPS override | Uses 100 % |
| Closed-loop idle, idle ignition and idle VE tables | Not used, as the engine doesn't count as idling |
| DFCO, launch control | Disabled |
| Anti-lag | Treats the throttle as closed |
| Cranking TPS multiplier | No correction |
| Flood clear | Doesn't work |
| Boost control | Falls back to the safe duty if it uses TPS (**No boost control below TPS** above 0, or a TPS table axis) |
| General purpose PWM with a TPS axis | Uses **Duty if error** |
| A/C **Max TPS** cut | Never triggers |
| Lambda protection | Not applied, if **and above TPS** is 0 or more |

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Fatal error saying the calibration values are too close together | **Primary min** and **Primary max** not set, or the sensor wasn't moving or connected when you read them |
| Reads 100 % closed and 0 % open | **Primary min** and **Primary max** swapped |
| Wide open reads well under 100 % | **Primary max** wrong, or the cable doesn't open the throttle fully |
| Doesn't move | Wrong input selected, no 5 V or ground at the sensor, or the sensor isn't turning with the shaft |
| Jumps or drops out part way through the travel | Worn sensor track or a poor connection. Log the raw voltage while moving the throttle slowly |

## Related

- [ETB Throttle Position Sensors](/Air-Path/ETB/ETB-TPS)
- [Accelerator Pedal](/Sensors-And-Gauges/Driver-Controls-And-Feedback/APP)
- [Alpha-N](/Fuel/Fuel-Algorithms/AlphaN)
- [Fault Codes](/Limits-And-Protections/Fault-Codes)
