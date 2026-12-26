# Intake Air Temperature Ignition Correction

Hot intake air makes knock more likely. The IAT correction is a table that adds or removes ignition timing according to intake air temperature and load, mostly to take timing out on hot days and with heat soak.

The table is under **Ignition > Ign IAT correction**.

## How it works

The ECU reads the **Ignition Intake Air Temp correction** table, with IAT across and ignition load up, and adds the value to the [ignition advance](/Ignition/Ignition-Settings/Ignition-Advance-Table). A value of -5 removes 5° of advance. Outside either axis the edge value is used.

It isn't applied with **Timing Mode** set to **fixed**, or while cranking unless **Use Advance Corrections for cranking** is on.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Table values | deg | Timing added, negative to retard. Stored values are limited to about -12.8 to +12.7 |
| Temperature axis | C | 8 points of intake air temperature, ascending |
| Load axis | load | 8 points of ignition load, ascending. Same input as the ignition table, including **Override ignition table load axis** |

## Setup

1. Tune the ignition advance table at your normal intake temperatures, so that it holds the most timing you want, and keep the correction at 0 there.
2. Start retarding in the 40 to 50 °C range. A safe start is -0.5° at 45 °C, with another -0.5° for every 5 °C above that.
3. Retard can reduce as load drops, so a finished table usually has the most retard at high load and high temperature, tapering to zero at low load and low temperature.
4. On a hot day, drive the car and log knock. Where it knocks, note **Ign: Load** and **IAT**, and add retard in that cell, and to hotter and higher-load cells for margin. Repeat until it no longer knocks.

You can also add timing for air colder than the main table was tuned at, but it is hard to tune properly.

## Checking it works

In logs, **Ign: IAT correction** should follow **IAT** and **Ign: Load**.

## If it fails

With a failed IAT sensor no correction is applied, so any hot-air retard is lost. See [Intake Air Temperature](/Sensors-And-Gauges/Temperature-Sensors/IAT).

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Always 0 | IAT below the first retarding column, or the sensor has failed |
| Retard appears in traffic and fades when moving | The IAT sensor is heat soaking |
| Wrong row in use | Load axis not rescaled for the fuel strategy or load override |

## Related

- [Ignition Advance Table](/Ignition/Ignition-Settings/Ignition-Advance-Table)
- [Intake Air Temperature](/Sensors-And-Gauges/Temperature-Sensors/IAT)
- [Knock Sensing](/Ignition/Knock-Control)
