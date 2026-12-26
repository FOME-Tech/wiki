# Turbo Speed

FOME can read the speed of a turbocharger from a speed sensor on the compressor, and report it in RPM. It is useful in logs for matching a turbo, and can be read by a Lua script or used as a table axis. No engine control feature uses it unless you choose it as an axis.

Settings are under **Sensors > Misc sensors**.

## How it works

The sensor gives a pulse train, one pulse per blade pass or per target on the shaft. The ECU counts the falling edges, measures their frequency over **Turbo speed averaging window**, then multiplies by **Turbo Speed Multiplier** and by 60 to get RPM.

If pulses are further apart than the window, the ECU measures from the previous pulse instead. When the next pulse is late, the reading starts to fall, and after 2 seconds without one it reads 0. A stopped turbo therefore reads 0, which is a normal reading and not a fault.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Turbo Speed Sensor | - | Input pin the sensor is wired to. Leave unset if there is no sensor |
| Turbo Speed Multiplier | mult | Shaft revolutions per input pulse |
| Turbo speed averaging window | ms | Time the pulse frequency is averaged over. Longer is smoother but slower to respond |

### Turbo Speed Multiplier

This is 1 divided by the pulses per shaft revolution. For a sensor that gives 4 pulses per revolution, enter 0.25. If the sensor or its interface divides the signal, include that division.

## Setup

1. Choose the input pin in **Turbo Speed Sensor**. The signal must be a clean digital pulse train.
2. Set **Turbo Speed Multiplier** from the pulses per revolution.
3. Burn, and check the reading against a known speed, if you have one. Raise the averaging window if the reading is noisy.

## Checking it works

The gauge and log channel are both **Turbocharger Speed**, in RPM, in steps of 10 RPM. The gauge reads up to 300,000 RPM.

- With the engine off it should read 0.
- With the engine running it should rise with boost.

As a table axis, **Turbo speed kRPM** is in thousands of RPM, so a bin of 100 means 100,000 RPM.

## If it fails

There is no fault code. A disconnected or dead sensor reads 0, the same as a stopped turbo, so a table that uses turbo speed as an axis sees 0. If no pin is set, the reading is invalid: **Turbocharger Speed** shows 0, a [General purpose PWM](/Outputs/GPPWM) output using it as an axis uses its **Duty if error** value, and Lua reads nil.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Always 0 | No pin chosen, sensor not connected, or the signal isn't a clean digital pulse train |
| Reads a multiple or fraction of the correct speed | Wrong **Turbo Speed Multiplier** |
| Reading jumps upwards | Noise adding extra edges |
| Reading is noisy | **Turbo speed averaging window** too short |

## Related

- [Boost Control](/Air-Path/Boost-Control)
- [General purpose PWM](/Outputs/GPPWM)
