# Boost Cut

Boost cut is overboost protection. If manifold pressure goes above a limit, the ECU cuts fuel until it falls back. It doesn't control boost. It is the backstop for when [Boost Control](/Air-Path/Boost-Control) can't, such as a stuck wastegate, a split hose or a wrong table. Set it up on every boosted engine before tuning boost.

Settings are under **Base Engine > Limits and protection > Boost cut**.

## How it works

The ECU compares the **MAP** reading with the boost cut pressure. When MAP goes above it, all injection stops. Fuel comes back once MAP has fallen 20 kPa below the cut pressure. The 20 kPa hysteresis is fixed.

Only fuel is cut. Boost cut never cuts spark.

The pressure is absolute, like every MAP reading. At sea level, 1 bar (14.5 psi) of boost is about 200 kPa.

**Boost cut mode** picks where the limit comes from:

- **Fixed** uses the single **Boost cut pressure**. Set it to 0 to turn boost cut off.
- **Table** looks the limit up in a 4x4 table, with an input of your choice on each axis. A common use is ethanol content on one axis, to allow more boost on E85 than on pump fuel. Between breakpoints the value is interpolated, and beyond them the edge values are used. Boost cut can't be turned off in this mode.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Boost cut mode | - | **Fixed** or **Table** |
| Boost cut pressure | kPa (absolute) | MAP above which fuel is cut, in **Fixed** mode. 0 turns boost cut off |
| Table X axis | - | Input for the table's columns, in **Table** mode |
| Table Y axis | - | Input for the table's rows, in **Table** mode |
| Boost cut (table) | kPa (absolute) | MAP above which fuel is cut, for each pair of axis values |

### Table mode

The axis inputs are the same list the GPPWM and boost control tables use, for example **Ethanol (Flex) %**, **RPM**, **IAT** or **Gear (detected)**. If you only need one axis, set the other to **Zero**, which always reads 0, and fill the table the same along it.

The breakpoints can only go from -3000 to 3000. With **RPM** on an axis, everything above 3000 RPM uses the last breakpoint.

A low cell value doesn't turn the cut off. A cell at 0 cuts fuel all the time in that region. To allow unlimited boost somewhere, set the cell above the MAP sensor's range.

## Setup

1. Check that the MAP sensor can read above the pressure you want to cut at, and that **High value threshold** in the [MAP](/Sensors-And-Gauges/Pressure-Sensors/MAP) settings is above it too. A reading above that threshold counts as a sensor fault, and boost cut then does nothing (see [If it fails](#if-it-fails)).
2. Set **Boost cut mode** to **Fixed** and **Boost cut pressure** to about 110 kPa. Make a gentle pull until the engine starts making boost. It should cut as MAP passes 110 kPa, with **Fuel: Cut Code** reading 5.
3. Set **Boost cut pressure** 10 to 20 kPa above the highest boost target. Leave enough margin that normal overshoot doesn't trip it, but keep it low enough to catch a boost control failure before it hurts the engine.
4. If you want the limit to change with fuel or conditions, switch to **Table**, choose the axes, then set the breakpoints and fill in the table.

## Checking it works

Log **MAP**, **Boost cut: target** and **Fuel: Cut Code**. In table mode, **Boost cut: X axis** and **Boost cut: Y axis** show the axis values being looked up.

- **Boost cut: target** is the cut pressure in use right now. It reads 0 when boost cut is off.
- When MAP goes above the target, **Fuel: Cut Code** goes to 5 and TunerStudio shows **Fuel cut: boost cut**. It returns to 0 once MAP is 20 kPa below the target.

Only one cut code is shown at a time. If the rev limiter or lambda protection is cutting fuel at the same moment, the code shows that instead. See [Clear Reason Codes](/Limits-And-Protections/Clear-Reason-Codes).

## If it fails

| Failure | What the ECU does |
| --- | --- |
| MAP sensor failed | MAP is taken as 0, so boost cut never cuts, and a cut in progress ends. There is no overboost protection until it is fixed. See [MAP](/Sensors-And-Gauges/Pressure-Sensors/MAP) |
| Table axis sensor failed | That axis reads 0. With ethanol content on the axis, a failed flex sensor gives the E0 limit |

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Never cuts, even with MAP well above the limit | **Boost cut pressure** is 0, MAP went above **High value threshold** (P0108), or the MAP sensor ran out of range |
| Cuts well below the boost you expected | Limit entered as gauge pressure instead of absolute. In table mode, compare **Boost cut: target** with the axis values |
| Cuts at low boost in table mode only | A table cell set too low, an axis sensor failed and reading 0, or an RPM axis that stops at 3000 |
| Engine bucks on and off at the top of a pull | Boost cut is doing its job. Boost is overshooting, so fix the boost control or add margin |

## Related

- [Boost Control](/Air-Path/Boost-Control)
- [MAP](/Sensors-And-Gauges/Pressure-Sensors/MAP)
- [Clear Reason Codes](/Limits-And-Protections/Clear-Reason-Codes)
- [Rev Limiter](/Limits-And-Protections/RPM-Limit)
- [Flex Fuel Sensor](/Sensors-And-Gauges/Fuel-Sensors/Flex-Fuel-Sensor)
