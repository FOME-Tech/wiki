# Flex Fuel Sensor

A flex fuel sensor sits in the fuel line and measures how much ethanol is in the fuel. FOME uses the reading to adjust fuelling, and optionally ignition timing, boost and limits, so you can fill up with any blend. It also reports fuel temperature. This page covers the sensor itself. For using the reading, see [Flex Fuel](/Fuel/Fuel-Settings/Flex-Fuel).

Settings are under **Sensors > Flex fuel sensor**.

## How it works

FOME supports the common Continental/GM type sensor. Its output is a square wave that carries two readings:

- **Ethanol content** is in the frequency: 50 Hz is 0% ethanol, 150 Hz is 100%, and it's linear in between, so 100 Hz is 50%.
- **Fuel temperature** is in the width of the low part of each pulse: 1 ms is -40 °C and 5 ms is 125 °C.

Both readings are filtered, so they take a second or so to settle after a step change. While the sensor is working, the ECU keeps saving the ethanol content to memory that survives a restart. The next start begins from that value instead of ramping up from 0%.

If a **Fuel temp sensor** input is set, the fuel temperature comes from that thermistor instead (see [Auxiliary Temperature Inputs](/Sensors-And-Gauges/Temperature-Sensors/Aux-Temp)).

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Flex fuel sensor | - | Digital input the sensor's signal wire is connected to. Leave unset if there is no sensor |
| DTC P0176 severity | - | What to do when the signal stops (see [Fault Codes](/Limits-And-Protections/Fault-Codes)) |
| DTC P0178 severity | - | What to do when the frequency is too low |
| DTC P0179 severity | - | What to do when the frequency is too high |

Setting the input also makes the flex fuel settings available elsewhere in TunerStudio, such as **E100 stoichiometric ratio** and **Use Flex Fuel cranking table**.

## Setup

1. Fit the sensor in the fuel line, and wire its supply (12 V), ground and signal. Check the pinout for your exact sensor.
2. Connect the signal to a digital input with a pull-up resistor. The sensor only pulls the signal to ground, so it needs a pull-up to make the high level. Most boards have one on their digital inputs. FOME doesn't turn on the microcontroller's internal pull-up for this input, so fit a resistor if your board doesn't have one.
3. Set **Flex fuel sensor** to that input and burn.
4. Check the reading (below), then set up [Flex Fuel](/Fuel/Fuel-Settings/Flex-Fuel).

## Checking it works

Watch the **Flex Ethanol %** and **Fuel temp** gauges. In logs, the channels are **Flex Ethanol %** and **fuelTemp**.

- On ordinary pump petrol, expect 0 to 10%, depending on what's sold locally.
- Pump E85 varies in strength, so a reading well under 85% isn't necessarily a fault. An ethanol test tube is a cheap way to check.
- With the car cold, fuel temperature should be close to the outside air temperature.
- After filling with a different blend, the reading only changes once the new fuel reaches the sensor.

## If it fails

A frequency below 45 Hz or above 155 Hz fails the reading straight away (P0178 or P0179). Some sensors raise their frequency above the normal range to warn of contaminated fuel, such as fuel with methanol in it. FOME doesn't tell this apart from any other high frequency. It sets P0179 and stops using the reading. The reading comes back as soon as the frequency is in range, but the code stays until the ECU is power cycled.

If the signal stops, the last reading is held for 30 seconds before it fails (P0176). P0176 only appears if the sensor has worked since the ECU was powered up. A sensor that was already dead at power-up fails without a fault code, and **Flex Ethanol %** just reads 0%.

Fuelling doesn't drop back to petrol when the sensor fails. The ECU uses the last ethanol content it saved, even from before a restart. If it has none saved, it uses **Failed flex sensor ethanol content**. That only happens if the sensor has never worked, or the saved value was lost, for example because the ECU's backup memory lost power.

Other features read the sensor directly and don't use the saved value:

| Feature | With a failed flex sensor |
| --- | --- |
| Stoichiometric ratio (base fuelling) | Uses the saved ethanol content, or **Failed flex sensor ethanol content** |
| Cranking fuel, with **Use Flex Fuel cranking table** on | Same as above |
| VE, ignition and boost blends with ethanol as **Blend parameter** | The blend is turned off, leaving only the main table |
| RPM limit table and boost cut table axes | Read 0% ethanol |
| VVT, torque and traction control table axes, and blend table **Y axis override** | Read 0% ethanol |
| Boost control table axes | Boost control goes to **Safe duty cycle** |
| General purpose PWM axes | Output goes to **Duty if error** |
| PWM fan axis | Fan goes to **Safety duty** |
| Gauge, CAN and OBD output | Report 0% |
| Fuel temperature (no thermistor fitted) | Reads 0 °C. There is no fault code for this |

:::warning

Don't change to a different fuel blend while the sensor is failed. The ECU can't see the change, so it keeps fuelling for the old blend. Going from petrol to E85 this way runs the engine very lean.

If you have to run without the sensor, set **Flex fuel sensor** to none and set **Stoichiometric ratio** to suit the fuel in the tank.

:::

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| **Flex Ethanol %** stays at 0% and no fault code | Petrol with no ethanol in it. Otherwise no signal since power-up: no sensor supply or ground, missing pull-up, broken wire, or the wrong input selected |
| P0176 | The signal stopped while running: connector, wiring, or a failed sensor |
| P0178 | Failing sensor, or pulses being missed because of a weak signal |
| P0179 | Contaminated fuel, electrical noise on the signal, or a failing sensor |
| Ethanol content is right but fuel temperature isn't | A **Fuel temp sensor** input is set, so the temperature comes from there |

## Related

- [Flex Fuel](/Fuel/Fuel-Settings/Flex-Fuel)
- [Auxiliary Temperature Inputs](/Sensors-And-Gauges/Temperature-Sensors/Aux-Temp)
- [Fault Codes](/Limits-And-Protections/Fault-Codes)
- [Cranking Fuel](/Cranking-Control/Cranking-Fuel)
