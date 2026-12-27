# Speedometer Output

FOME can drive an electronic speedometer with a pulse signal that follows vehicle speed. Use it when the speedometer can't read the speed sensor directly, for example when speed comes from CAN. You can also use it to correct the speedometer after a tyre, final drive or gearbox change.

The ECU needs a working [vehicle speed](/Sensors-And-Gauges/General-Sensors/VSS) reading first. Settings are under **Base Engine > Outputs**, in the **Speedometer output** panel.

## How it works

The ECU outputs a square wave with a 50% duty cycle. Its frequency depends on vehicle speed and **Pulse per km**:

frequency (Hz) = speed (km/h) x **Pulse per km** / 3600

For example, at 100 km/h with 2500 pulses per km, the output is about 69 Hz.

Below 1 Hz the signal stops and the output stays off. With 2500 pulses per km, that is any speed below about 1.4 km/h.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Output | - | Pin the speedometer is wired to. To turn the feature off, leave this unassigned |
| Pulse per km | - | Pulses the speedometer expects per kilometre, up to 65000. Greyed out until **Output** is set |

### Pulse per km

Use the figure for the speedometer, not for the car's speed sensor. The speed sensor has its own setting, and the two don't have to match.

- **Speedometer rated in pulses per mile:** divide by 1.609. For example, 16000 pulses per mile is 9944 pulses per km.
- **Speedometer that used to read the car's speed sensor directly:** use the sensor's original pulses per km. This is wheel revolutions per km x sensor gear ratio x tooth count, for the original tyres and final drive.

## Setup

1. Get [vehicle speed](/Sensors-And-Gauges/General-Sensors/VSS) reading correctly against GPS. Any error there also shows on the speedometer.
2. Disconnect the original speed sensor from the speedometer's signal wire, so that only the ECU drives it.
3. Wire the output to the speedometer's signal input.
4. If you use a low-side output and the speedometer has no built-in pull-up resistor, fit one. A low-side output can only pull the signal to ground. The speedometer's instructions should give the voltage it expects.
5. Set **Output** and **Pulse per km**, then burn.
6. Drive at a steady speed. Have a passenger compare the speedometer with the **Vehicle Speed** gauge.
7. If they don't agree, correct the setting:

   new **Pulse per km** = old **Pulse per km** x **Vehicle Speed** / speedometer reading

## Checking it works

The speedometer should agree with the **Vehicle Speed** gauge at both low and high speed. Many factory speedometers read a few percent high by design, so a small constant difference may not be a fault.

## If it fails

If the ECU loses the vehicle speed signal, the output stops and the speedometer drops to 0. See [Vehicle Speed Sensor](/Sensors-And-Gauges/General-Sensors/VSS#if-it-fails).

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Speedometer stays at 0, **Vehicle Speed** is correct | **Output** not set or set to the wrong pin, **Pulse per km** is 0 or far too low, or a missing pull-up |
| Speedometer and **Vehicle Speed** both stay at 0 | Vehicle speed input problem. See [Vehicle Speed Sensor](/Sensors-And-Gauges/General-Sensors/VSS#troubleshooting) |
| Off by the same percentage at every speed | Wrong **Pulse per km** |
| Matches **Vehicle Speed**, but both are wrong | Vehicle speed calibration |
| Needle jumps around, and **Vehicle Speed** does too | Noisy speed signal, or **Averaging window** too short |

## Related

- [Vehicle Speed Sensor](/Sensors-And-Gauges/General-Sensors/VSS)
- [Tachometer Output](/Outputs/Tacho)
- [Check Engine Light](/Outputs/Check-Engine-Light)
