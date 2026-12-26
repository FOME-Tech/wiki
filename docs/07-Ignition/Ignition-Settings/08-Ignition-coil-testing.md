# Ignition Coil Test

The ignition coil test pulses one ignition output at a time with the engine stopped. Use it to check coil wiring, and which cylinder each output fires, before the first start and after any wiring change. It is under **Ignition > Ignition coil test**.

## How it works

Each **Spark #** button pulses the matching output: **Spark #3** drives **Ignition cylinder 3**. The coil charges for the on time and sparks when the pulse ends. It then waits for the off time and repeats.

The buttons work only while the engine is stopped. The menu entry is greyed out if ignition is disabled, and only as many buttons as your cylinder count are available. The test uses its own on time, not the [dwell](/Ignition/Ignition-Settings/Dwell) curves.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Iterations | - | Number of sparks per button press |
| On (dwell) time | ms | Coil charge time for each pulse |
| Off time | ms | Pause between pulses |

**Abort test** stops a running test.

:::warning
Don't set **On (dwell) time** much above your coil's normal dwell, or the coil or its driver can overheat. 2 to 3 ms is enough for most coils.
:::

:::warning
Ignition produces high voltage. Keep the spark plug in the engine, or firmly grounded to it, and don't hold the plug or lead while testing. Keep fuel and fuel vapour away from any exposed spark.
:::

## Setup

1. Make sure the coils have power, not just the ECU over USB.
2. Set **On (dwell) time** to 2 to 3 ms and **Off time** to a few hundred ms or more, so each spark is a distinct click.
3. Press **Spark #1** and find which cylinder clicks or sparks.
4. Repeat for each output your [ignition mode](/Ignition/Ignition-Settings/Ignition_Mode) uses.

## Checking it works

**Ignition Test Iterations** counts the pulses. What should fire depends on the wiring:

| Wiring | Expected |
| --- | --- |
| One output per cylinder | **Spark #N** fires cylinder N only |
| One coil per cylinder pair (wasted spark) | The button for the pair's first cylinder in the firing order fires both plugs. The other button does nothing |
| Distributor | Only the buttons for the coil outputs do anything. The rotor position decides which plug gets the spark |

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Nothing happens on any button | Engine not seen as stopped, or coils not powered |
| One output never sparks | Output not assigned, wiring fault, failed coil or plug, or missing igniter for a coil that needs one ([Smart vs Dumb Coils](/Ignition/Ignition-Hardware/Smart-vs-Dumb-Coils)) |
| Wrong cylinder sparks | Output N isn't wired to cylinder N |

## Related

- [Ignition Settings](/Ignition/Ignition-Settings/Ignition_Mode)
- [Firing Order](/Base-Engine/Firing-Order)
- [Bench Test](/Tools/Bench-Test)
