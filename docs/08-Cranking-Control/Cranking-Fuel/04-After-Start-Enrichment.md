# After-Start Enrichment

An engine that has just fired up needs extra fuel for a short time before it can idle cleanly. Even if cranking fuel got it started, the ports and combustion chambers are still cold, fuel isn't vaporising well yet, and the intake manifold is still settling. This creates a natural tendency for the mixture to go lean right after the engine catches. After-start enrichment adds extra fuel to prevent stumbling, stalling or surging during this time, then tapers off, handing control back to the normal fuel calculation. Without it, engines often start but won't stay running, or run very roughly just after starting.

Settings are under **Cranking > After-start enrichment**, plus **Cranking > After-start enrichment table** in table mode.

## How it works

After-start enrichment is a fuel multiplier, applied to the running fuel along with the other corrections such as the warm-up [CLT Multiplier](/Fuel/Fuel-Settings/CLT-Multiplier). Its clock starts when cranking ends, the moment RPM passes the **Cranking RPM limit** (see [Cranking RPM Limit](/Cranking-Control/Cranking-RPM-Limit)). It doesn't apply while cranking. While it's active, [DFCO](/Fuel/Fuel-Settings/DFCO) won't cut fuel.

There are two modes, chosen with **After start enrichment mode**.

### Basic

The multiplier starts at **Post-Cranking factor** when cranking ends, and falls in a straight line to 1 (no enrichment) at **Duration** seconds. It's the same whatever the coolant temperature, so it's a compromise between cold and warm starts, but it's reasonable for most users. A factor of 1 turns it off.

### Table

The multiplier comes from the **After-start enrichment table**, against time since cranking ended (**Run time**) and coolant temperature (**CLT**). This lets the enrichment vary with temperature. In the event the engine is already warm, the multiplier can drop away quickly, as the port walls are warm enough to vaporise the fuel. On a cold winter morning, it can be larger and last longer.

The table is interpolated in both directions, and it uses the current coolant temperature, so as the engine warms up it moves down the rows. Values are limited to between 1 and 5, so the table can only add fuel. After the last **Run time** point, the last column applies for as long as the engine runs.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| After start enrichment mode | - | **Basic** or **Table** |
| Post-Cranking factor | mult | Multiplier at the moment cranking ends, from 1 to 3. Basic mode only |
| Duration | seconds | Time to taper to no enrichment, up to 30 s. Basic mode only |
| After-start enrichment table | ratio | Multiplier by run time (sec) and CLT (C), from 1 to 5. Table mode only |

## Setup

1. For basic mode, reasonable values to start with are between 1.05 and 1.15 for **Post-Cranking factor**, and 5 to 20 seconds for **Duration**.
2. For table mode, set the **Run time** points closer together at the start, where the enrichment changes quickly, for example 0, 1, 2, 3, 5, 10, 20 and 40 s. The points are whole seconds, so within the first second the multiplier moves in a straight line from the 0 s value to the 1 s value.
3. Fill the table with the largest values at low temperature and short run time, tapering to 1 along each row, so the fuel blends smoothly back to the normal fuel calculation. Make the last column 1.
4. Before tuning, set up anything else that changes the fuel in the first seconds. On MAF fuelling, set **MAF filter parameter** first: it decides how much air the ECU sees while the manifold pumps down just after the start (see [Intake manifold filter](/Sensors-And-Gauges/General-Sensors/MAF#intake-manifold-filter)). [Wall wetting](/Fuel/Acceleration/Wall-Wetting) adds fuel to the first injections after a start, then gives some back as manifold pressure falls, so recheck this table whenever you change wall wetting.
5. Tune with a wideband: start the engine and watch lambda for the first seconds and minutes. Lean dips or stalls just after the start need more enrichment at that time and temperature. A rich, lazy idle needs less. Lambda shows the result of the fuel a few tenths of a second after it was injected, which matters in the first second, when the multiplier changes quickly.
6. Judge each temperature by a first attempt after the engine has sat. Fuel left in the ports by a failed attempt makes the next start richer, so a start that only works on the second try was short of fuel the first time, in cranking fuel or in this table.

:::note
A wideband can take a while to heat up after a start, so its readings in the first few seconds may not be valid.
:::

## Checking it works

Log a start and watch **Fuel: Post cranking mult**. It should be at its highest just as RPM passes the cranking RPM limit, then fall to 1 over the time you set. **running_timeSinceCrankingInSecs** shows the time since cranking ended, which is the **Run time** axis of the table.

## If it fails

In table mode, if the coolant sensor has failed, the table uses its 0 °C row.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Starts, then stumbles or dies in the first few seconds | Not enough enrichment at short run times |
| Rich and lazy just after the start, black smoke | Too much enrichment |
| Fine at first, then lean and hunting a little later | Enrichment ends too soon |
| Engine stays rich long after starting | Table's last column isn't 1, or **Duration** too long |
| Enrichment does nothing in basic mode | **Post-Cranking factor** is 1 |

## Related

- [Cranking Fuel](/Cranking-Control/Cranking-Fuel)
- [Cranking RPM Limit](/Cranking-Control/Cranking-RPM-Limit)
- [CLT Multiplier](/Fuel/Fuel-Settings/CLT-Multiplier)
- [Cranking Idle Air Control](/Cranking-Control/Cranking-IAC)
