# ETB Pedal Target

The pedal target table converts the accelerator pedal position into the throttle position the ETB should aim for. It is what makes a drive-by-wire throttle feel the way you want: a straight 1:1 table makes the throttle follow the pedal, and reshaping it gives a more progressive pedal, a softer response at low RPM, or a restricted maximum opening.

Settings are under **Advanced > ETB pedal target**. See [Accelerator Pedal](/Sensors-And-Gauges/Driver-Controls-And-Feedback/APP) for the pedal sensor itself.

## How it works

The table is looked up with the current engine speed and the pedal position, and returns a target throttle position in percent. Positions between table points are interpolated, and values beyond the first or last bin use the edge of the table. The Y axis is the pedal position (**Throttle pedal position**, %), and the X axis is RPM.

The table output is then adjusted before it reaches the throttle:

1. **Idle control.** The idle position is added by squeezing the table's range upward: a table value of 0 % becomes the idle throttle opening, and 100 % stays at 100 %. This is why a 0 % row in the table doesn't mean a fully closed throttle while idle control is active. See [ETB Idle](/Air-Path/ETB/ETB-Idle).
2. **Lua adjustment.** A Lua script can add an offset. The offset is ignored if the script hasn't refreshed it within the last 0.2 seconds. While anti-lag is active, its ETB adder is added here too.
3. **ETB #2 trim.** The throttle on H-bridge #2 gets its own trim from the [ETB #2 Trim](/Air-Path/ETB/ETB-2-Trim) table, limited to plus or minus 10 %.
4. **ETB rev limiter.** If the soft limiter (**Electronic Throttle Limiting**, see [RPM Limit](/Limits-And-Protections/RPM-Limit)) is set, the target tapers to closed between its start RPM and the end of its range.
5. **Position limits.** The result is held between **Minimum ETB position** and **Maximum ETB position**.

The result is the setpoint for the [ETB PID](/Air-Path/ETB/ETB-PID).

## Settings

The table has 8 pedal bins and 8 RPM bins, all editable.

| Setting | Units | Description |
| --- | --- | --- |
| Pedal bins (Y) | % | Pedal positions to look up. Must be in ascending order |
| RPM bins (X) | RPM | Engine speeds to look up. Must be in ascending order |
| Table values | % | Target throttle position for each pedal and RPM |

If either set of bins isn't ascending, the ECU raises a fatal configuration error.

## Setup

1. Start with a 1:1 table: each row's value equal to its pedal bin, the same at every RPM.
2. Make sure the pedal is calibrated and the throttle follows it correctly first. Check the pedal is reading 0 % to 100 %.
3. Reshape the table to taste (see [Shaping the table](#shaping-the-table) below), and keep the last row at 100 % at the top of the range unless you want to limit maximum throttle.
4. Keep the bins closely spaced where you want fine control, usually at small pedal openings.

:::note
The final throttle opening is limited by **Maximum ETB position** regardless of the table values.
:::

### Shaping the table

At small openings the throttle is choked: while manifold pressure is below about half of atmospheric, the air through it depends on how far it's open and hardly at all on RPM. So a table with the same values in every RPM column feels like a cable throttle. A given pedal position gives about the same airflow, and so about the same power, at any RPM. The car settles at a speed for each pedal position, and pulls the same after an upshift. Making the columns differ changes this. For example, lower values at low RPM soften a pull-away, but then the car pulls harder as the revs rise at a fixed pedal.

A 1:1 table usually wastes much of the pedal. The engine often reaches its full airflow well before full throttle, and at a smaller opening the lower the RPM, so the top of the pedal travel does little and all the control is crowded into the first part. To spread it out:

1. Find the throttle position above which opening further adds almost no air at your highest RPM. On a naturally aspirated engine, that's where **MAP** comes within a few kPa of atmospheric during a slow roll-on at high RPM.
2. Make the table progressive: small throttle steps at small pedal positions, reaching that throttle position near the top of the pedal travel, then 100 % at full pedal.
3. For a cable-like feel, keep the same values in every RPM column.

## Checking it works

Log **Throttle pedal position** and the ETB target, and compare with the measured throttle position. The measured position should follow the target closely. If it doesn't, the problem is the [ETB PID](/Air-Path/ETB/ETB-PID) tuning and not the table.

## If it fails

If the pedal fails, the pedal position is taken as 0 % and the table is looked up at its 0 % row for the current RPM, so the throttle goes to idle position and the driver loses control of it. See [Accelerator Pedal](/Sensors-And-Gauges/Driver-Controls-And-Feedback/APP) for the codes and the other effects.

## Related

- [Accelerator Pedal](/Sensors-And-Gauges/Driver-Controls-And-Feedback/APP)
- [ETB PID](/Air-Path/ETB/ETB-PID)
- [ETB Idle](/Air-Path/ETB/ETB-Idle)
- [ETB Bias Curve](/Air-Path/ETB/ETB-Bias-Table)
- [ETB #2 Trim](/Air-Path/ETB/ETB-2-Trim)
- [Electronic Throttle Body](/Air-Path/ETB/ETB-Setup)
