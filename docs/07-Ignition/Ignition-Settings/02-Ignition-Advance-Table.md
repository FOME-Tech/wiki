# Ignition Advance Table

The ignition advance table sets when the spark fires at each engine speed and load while the engine is running. It has more effect on torque and engine safety than any other ignition setting. For why timing matters, see [Ignition Timing](/Fundamentals-Of-Tuning/Spark).

The table is under **Ignition > Ignition advance**. Related settings are under **Ignition > Ignition settings** and **Ignition > Ignition blend tables**.

## How it works

The table has 16 RPM columns and 16 load rows, and values are in degrees before top dead centre (positive is advance). The ECU interpolates between cells. Beyond either end of an axis it uses the edge value.

The load axis is normally the load from the fuel strategy: MAP in kPa with speed density, throttle position with Alpha-N, or cylinder filling with MAF. **Override ignition table load axis** changes it, see [Table Load Axis Overrides](/Fuel/Fuel-Settings/Override-Table-Axis). The value in use is logged as **Ign: Load**.

The final spark angle is built up in this order:

1. The main table, plus the anti-lag retard (when anti-lag is active) and any blend tables.
2. When idling, the [idle ignition table](/Idle-Control/Idle-Ignition-Table), if enabled, takes over from step 1.
3. When [launch control](/Air-Path/Launch-Control) timing retard is active, it takes over from, or blends away from, the result so far.
4. The [coolant](/Ignition/Ignition-Settings/Ignition-Coolant-Correction) and [IAT](/Ignition/Ignition-Settings/IAT-Ignition-Adder) corrections and [closed-loop idle timing](/Idle-Control/Idle-Settings#closed-loop-idle-timing) are added, and [DFCO](/Fuel/Fuel-Settings/DFCO) timing retard is subtracted.
5. Lua timing adjustments and torque reduction retard are applied.
6. [Cylinder trim](/Ignition/Ignition-Settings/Ignition-Cylinder-Trim) is added and [knock](/Ignition/Knock-Control) retard is subtracted.
7. The result is limited to between **Minimum timing advance** and **Maximum timing advance**.

While cranking, [cranking ignition settings](/Cranking-Control/Adv-Cranking) replace steps 1 to 3.

### Blend tables

There are four ignition blend tables, each an 8x8 table of timing (RPM against load) added to the main table. Use one to change timing with a third input, such as ethanol content.

For each blend, **Blend parameter** picks the input. A bias curve against that input sets how much of the blend table is added: a table value of +10 with a bias of 50% adds 5°. Negative table values retard.

- A blend does nothing if **Blend parameter** is **Zero** or its input has no valid reading. A failed sensor therefore removes the whole adjustment, including any retard.
- **Y axis override (set Zero for no override)** puts another input on the blend table's load axis. With **Zero** it uses the same load as the main table.
- A blend table appears in the menu once its **Blend parameter** is set.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Ignition advance table | deg | Timing by RPM and ignition load, -20 to 90. Both axes must be in ascending order |
| Override ignition table load axis | - | **None**, **MAP**, **TPS**, **Acc Pedal** or **Cyl Filling %** |
| Timing Mode | - | **dynamic** uses the table and corrections. **fixed** holds **Fixed Timing** |
| Fixed Timing | deg | Timing held in **fixed** mode once running |
| Minimum timing advance | deg BTDC | The spark is never later than this. Negative is after TDC |
| Maximum timing advance | deg BTDC | The spark is never earlier than this |
| Blend parameter | - | Input for each blend's bias curve. **Zero** turns the blend off |
| Y axis override (set Zero for no override) | - | Input for the blend table's load axis |

The overrides also affect the trailing spark table, IAT correction, cylinder trims and knock tables, so read the override page before changing one.

**fixed** mode is for checking base timing with a timing light. The table, idle table, blends and the corrections in step 4 are ignored. Cylinder 1 trim, knock retard, Lua, torque reduction and the timing limits still apply, so make sure none of them is moving the timing while you check.

## Setup

1. Confirm base timing with a timing light (see [Trigger Setup](/Base-Engine/Trigger/Trigger-Setup)), then set **Timing Mode** back to **dynamic**. The table means nothing until this is right.
2. Set the RPM axis to cover idle to the rev limit, and the load axis to cover everything the engine will see, including peak boost.
3. Fill the table with conservative values, from a known tune for the same engine and fuel if you can. Don't assume the table in a new tune is safe for your engine.
4. Tune a cell at a time in small steps, watching for knock. Stop when torque stops rising or before the engine knocks, whichever comes first. At part load you can [compare fuel flow](/Fundamentals-Of-Tuning/Spark#comparing-changes-by-fuel-flow) without a dyno.

:::warning
Too much advance causes knock, which can destroy an engine quickly. Start low, and take timing out of high-load cells until you have proven them.
:::

## Checking it works

The table cursor should follow the engine. In logs:

- **Ign: Timing Base** is the timing after step 5, before cylinder trim, knock retard and the limits.
- **Ign: Timing Cyl 1** to **Ign: Timing Cyl 12** are the final angle for each cylinder.
- **Ign: CLT correction**, **Ign: IAT correction**, **Idle: Timing adjustment**, **DFCO: Timing retard**, **Knock: Retard**, **ignBlendOutput 1** to **ignBlendOutput 4** and **Ign: Lua timing add** show what has been added or removed.

## If it fails

If the MAP sensor fails on speed density with no load override, the table is read using the [MAP estimate table](/Fuel/Fuel-Algorithms/SD). With an override set, a failed or missing sensor gives a fixed high load, see [Table Load Axis Overrides](/Fuel/Fuel-Settings/Override-Table-Axis#if-it-fails).

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Timing doesn't match the table | A correction, idle table, blend, launch retard or knock retard is active. Check the log channels above |
| Timing won't go above or below a certain value | **Maximum timing advance** or **Minimum timing advance** |
| Timing never changes when running | **Timing Mode** is **fixed** |
| Cursor sits on the wrong row | Load axis doesn't suit the fuel strategy or the override |
| Timing light disagrees with the log | **Trigger Angle Advance** is wrong |

## Related

- [Table Load Axis Overrides](/Fuel/Fuel-Settings/Override-Table-Axis)
- [Cranking Ignition](/Cranking-Control/Adv-Cranking)
- [Idle Ignition Table](/Idle-Control/Idle-Ignition-Table)
- [Knock Sensing](/Ignition/Knock-Control)
- [Multi-Dimensional Mapping](/Fundamentals-Of-Tuning/Multi-Dimensional-Mapping)
