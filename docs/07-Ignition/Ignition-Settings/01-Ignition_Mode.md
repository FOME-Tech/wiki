# Ignition Settings

These settings tell the ECU how your coils are arranged, which outputs drive them, and what limits to put on ignition timing. Set them before the first start. Settings are under **Ignition > Ignition settings**.

## How it works

The [Firing Order](/Base-Engine/Firing-Order) sets the cylinder count and when each cylinder's turn comes. **Mode** sets which outputs fire on that turn. Outputs are numbered by cylinder: **Ignition cylinder 3** belongs to cylinder 3.

Choose **Mode** by your coils and your sensors. **Individual Coils** also needs a [cam sensor](/Base-Engine/Trigger/Cam-Sync) (or a main trigger that runs off the camshaft), so the ECU can tell a cylinder's compression stroke from its exhaust stroke.

| Your engine has | Mode |
| --- | --- |
| A coil for every cylinder, each on its own ECU output, and a cam sensor | Individual Coils |
| A coil for every cylinder, each on its own ECU output, and no cam sensor | Wasted Spark, with every output assigned |
| A coil for every pair of cylinders, as on the stock NA and NB Miata | Wasted Spark |
| A coil for every cylinder, wired to fire in pairs | Wasted Spark |
| One coil and a distributor | Single Coil |
| Two distributors, each with its own coil and half the cylinders | Two Distributors |

A common Miata upgrade is to fit a coil to each cylinder but keep the stock two-output wiring, so the coils still fire in pairs. To run them individually, add two more ignition output wires from the ECU. See the [Miata COP conversion](/Vehicle-Specific/Mazda-MX5-Miata/Miata-COP-Conversion) for the coil side of the job.

In **Wasted Spark**, one cylinder of a pair is on its compression stroke, and the spark in the other, on its exhaust stroke, is wasted.

| Mode | Outputs fired | Each coil sparks |
| --- | --- | --- |
| Single Coil | The output of the first cylinder in the firing order (normally **Ignition cylinder 1**), for every cylinder | Once for every cylinder, each engine cycle |
| Individual Coils | Each cylinder's own output | Once each engine cycle |
| Wasted Spark | The outputs of both cylinders that are half a cycle apart in the firing order, together | Every crankshaft revolution |
| Two Distributors | The outputs of the first and second cylinders in the firing order, alternating | Once for every cylinder on its distributor, each engine cycle |

The first two cylinders in the firing order aren't always 1 and 2. With 1-8-4-3-6-5-7-2, **Two Distributors** uses **Ignition cylinder 1** and **Ignition cylinder 8**.

In **Wasted Spark**, both outputs of a pair pulse. For a coil pack with one coil per pair, wire each coil to the output of the pair's cylinder that comes first in the firing order. With 1-3-4-2, those are **Ignition cylinder 1** (cylinders 1 and 4) and **Ignition cylinder 3** (cylinders 3 and 2). With one coil per cylinder, wire each coil to its own output.

### Individual coils before the engine is synced

**Individual Coils** needs to know which stroke of the four-stroke cycle the engine is on. Until it does, the ECU fires wasted spark, then switches to one spark per cycle. This applies during early cranking, and again if trigger sync is lost. With a crank-speed trigger and no [cam sync](/Base-Engine/Trigger/Cam-Sync), the engine stays in wasted spark.

Some setups fire nothing until the cam sensor has synced, including any with **Require cam/VVT sync for ignition** on. See [Cam Sync](/Base-Engine/Trigger/Cam-Sync).

### Odd-fire and odd cylinder count engines

On a four-stroke with an odd number of cylinders, or any non-zero [cylinder offset](/Base-Engine/Cylinder-Angle-Offset), wasted spark doesn't pair cylinders. Each cylinder's own output fires every crankshaft revolution, so wire one output per cylinder.

If your engine is odd-fire but one coil fires a pair of companion cylinders, such as the Viper V10, set **Mode** to **Wasted Spark** and turn on **Paired output odd fire wasted spark (Viper)** under **Base Engine > Advanced Trigger**. Only the outputs of the cylinders in the first half of the firing order are used, each firing on both of its pair's turns. This option requires cam sync. The ECU doesn't enforce that, so fit a cam sensor and turn on **Require cam/VVT sync for ignition**.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Enabled | - | Master switch for spark |
| Mode | - | Coil arrangement, as above |
| Maximum timing advance | deg BTDC | The spark never fires earlier than this |
| Minimum timing advance | deg BTDC | The spark never fires later than this. Negative values are after TDC |
| Override ignition table load axis | - | Load axis for the ignition table and related tables. **None** uses the fuel strategy's load |
| Timing Mode | - | **dynamic** for normal running, **fixed** for checking base timing |
| Fixed Timing | deg | Advance used in fixed mode |
| Ignition Output Mode | - | Polarity and drive type of the ignition outputs |
| Ignition cylinder 1 to 12 | - | Output pin for each cylinder. Only as many as your cylinder count are shown |

Proteus and Atlas preassign the ignition outputs in order.

### Timing settings

The timing limits, fixed timing mode and the load axis override are explained with the [Ignition Advance Table](/Ignition/Ignition-Settings/Ignition-Advance-Table).

### Ignition Output Mode

:::warning
Leave this at **default** unless your igniter or coils need something else. The wrong polarity can leave coils charging between sparks and destroy them.
:::

## Setup

1. Set the [firing order](/Base-Engine/Firing-Order).
2. Choose **Mode** to match your coil arrangement, using the table above.
3. Assign the outputs that the mode uses.
4. Set [dwell](/Ignition/Ignition-Settings/Dwell) for your coils.
5. Check each output with the [ignition coil test](/Ignition/Ignition-Settings/Ignition-coil-testing).
6. Set **Timing Mode** to **fixed**, start the engine and compare a timing light reading with **Fixed Timing**. If they differ, correct the [trigger setup](/Base-Engine/Trigger/Trigger-Setup). Set **Timing Mode** back to **dynamic** afterwards.

## Checking it works

- **Ign: Mode** shows the mode in use: 0 single coil, 1 individual coils, 2 wasted spark, 3 two distributors. Odd-fire and odd cylinder count engines show 1 when set to wasted spark.
- **Trg: Fully synchronized** should be on if you expect individual coils to fire once per cycle.
- **Ign: Timing Base** shows the advance being requested.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| **Ign: Mode** stays at 2 with individual coils selected | The cam sensor hasn't synced. See [Cam Sync](/Base-Engine/Trigger/Cam-Sync) |
| No spark at all | **Enabled** is off, outputs not assigned, or waiting for cam sync. See [Clear Reason Codes](/Limits-And-Protections/Clear-Reason-Codes) |
| Some cylinders have no spark in wasted spark | Coil wired to the wrong output of the pair, or wrong firing order |
| Timing doesn't follow the table | **Timing Mode** left on **fixed**, or a timing limit is clipping it |

## Related

- [Smart vs Dumb Coils](/Ignition/Ignition-Hardware/Smart-vs-Dumb-Coils)
- [Firing Order](/Base-Engine/Firing-Order)
- [Ignition Advance Table](/Ignition/Ignition-Settings/Ignition-Advance-Table)
- [Dwell](/Ignition/Ignition-Settings/Dwell)
- [Ignition Coil Test](/Ignition/Ignition-Settings/Ignition-coil-testing)
