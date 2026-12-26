# Dwell

Dwell is how long a coil is charged before it fires. Too little gives a weak spark and too much overheats the coil or its driver. It depends on the coil, so set it for yours, and set it again if you change coils. The curves are under **Ignition > Dwell**, and cranking dwell is under **Cranking > Cranking settings > Ignition**.

## How it works

While running, the ECU takes a dwell time from **Dwell time base** at the current RPM and multiplies it by **Dwell voltage correction** at the current battery voltage. A coil charges more slowly at low voltage, so the multiplier is higher there.

While [cranking](/Cranking-Control/Adv-Cranking), it uses **Fixed Cranking Dwell** as is, with no voltage correction.

Each curve holds its end value beyond its first and last points.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Dwell time base | ms vs RPM | Running dwell at nominal voltage |
| Dwell voltage correction | multiplier vs V | Multiplier on the time base by battery voltage |
| Fixed Cranking Dwell | ms | Dwell while cranking |

The RPM points of **Dwell time base** must be in ascending order, or the ECU raises a critical error. A dwell of 0 at any RPM means no spark there.

## Setup

1. Find your coil's dwell figures, from its datasheet or a reliable source for that exact coil. They are often given as a table of dwell against battery voltage, sometimes against RPM too.
2. Choose a nominal voltage, such as 14 V. Enter the dwell for that voltage in **Dwell time base**, the same at every RPM to start with.
3. In **Dwell voltage correction**, enter the multiplier for each voltage: the dwell at that voltage divided by the dwell at the nominal voltage. At the nominal voltage it is 1. For example, if a coil needs 3 ms at 14 V and 4.5 ms at 10 V, the multiplier at 10 V is 1.5.
4. Set **Fixed Cranking Dwell** to suit the lower voltage you see while cranking.
5. Lower the high-RPM points only if the coil can't fit the dwell between sparks (below).

:::warning
Start on the short side if you have no data for your coil. Too much dwell can destroy coils and ignition drivers. Check their temperature after the first runs.
:::

### Time between sparks

A coil needs its dwell and its spark to fit between one firing and the next. This rarely matters with individual coils. It matters most with a single coil, which fires every cylinder: on a four-cylinder engine at 6000 RPM there are only 5 ms between sparks. Keep **Ign: Coil duty cycle** well below 100%.

## Checking it works

| Log channel | What good looks like |
| --- | --- |
| Ign: Dwell | The time base multiplied by the voltage correction, or the cranking value |
| Ign: Coil duty cycle | Well below 100%. The gauge warns above 90% |
| dwellAccuracyRatio | Achieved dwell divided by planned dwell, close to 1 |
| Ign: Overdwell sparks | Not climbing steadily while running |

## If it fails

The ECU protects the spark and the coil when the engine speed changes suddenly or the trigger signal stops:

- If a spark is due before the coil has had 80% of its planned dwell, the spark is delayed until it has. Timing retards slightly instead of misfiring.
- If the trigger tooth that should time the spark hasn't arrived, the coil is fired anyway at about 1.5 times the planned dwell. These are counted in **Ign: Overdwell sparks**.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Misfire under load or at high boost | Dwell too short for the coil |
| Hot coils or igniter, or failed coils | Dwell too long, or voltage multiplier too high |
| Weak spark only when cranking | **Fixed Cranking Dwell** too short for the cranking voltage |
| Dwell is wrong by a consistent factor | Voltage correction not 1 at your nominal voltage, or wrong battery voltage reading |
| **Ign: Overdwell sparks** climbing | Unsteady trigger signal. See [Trigger Troubleshooting](/Base-Engine/Trigger/Trigger-Troubleshooting) |

## Related

- [Ignition Settings](/Ignition/Ignition-Settings/Ignition_Mode)
- [Multispark](/Ignition/Ignition-Settings/Multispark)
- [Cranking Ignition](/Cranking-Control/Adv-Cranking)
