# Rev Limiter

The rev limiter cuts fuel, spark or both when the engine goes over its maximum RPM. The limit can also come down when the engine is cold, or follow a table. Engines with an electronic throttle can close the throttle gently before the hard cut. Set up the hard limit on every engine.

Settings are under **Base Engine > Limits and protection > Rev limiter**.

## How it works

### Hard limit

The ECU uses the lowest of these limits:

- **RPM hard limit**, which always applies.
- The [CLT-based limit](#clt-based-limit), if **Use CLT-based RPM limit curve** is on.
- The [RPM limit table](#rpm-limit-table), if **Use RPM limit table** is on.

The curve and the table can therefore only lower the limit, never raise it above **RPM hard limit**.

When RPM goes above the limit, the ECU cuts whatever **Cut fuel on RPM limit** and **Cut spark on RPM limit** select. The cut ends once RPM is below the limit by more than **Hard limit hysteresis**. If both are set to **no**, none of these limits do anything.

### Fuel cut or spark cut

Use fuel cut unless you have a specific reason not to.

:::danger
With spark cut alone, fuel keeps being injected. It collects in the exhaust and can ignite when spark returns, which can damage the engine and the exhaust.
:::

:::warning
Spark cut removes torque very suddenly, and some engines are known to damage their valvetrain with it.
:::

With both on, there is much less unburned fuel in the exhaust, but the valvetrain risk remains.

### Electronic throttle limiting

With an electronic throttle, the ECU can limit RPM by closing the throttle, which is much smoother than a cut. From **Soft limiter start**, the throttle target is scaled down as RPM rises, reaching closed at **Soft limiter start** plus **Soft limiter range**. "Closed" here means **Minimum ETB position** in the [electronic throttle](/Air-Path/ETB/ETB-Setup) settings.

For example, with a start of 6000 RPM and a range of 200 RPM, the throttle opens half as far as it otherwise would at 6100 RPM, and is closed at 6200 RPM whatever the pedal does.

The soft limiter only uses its own two settings. It doesn't follow the CLT curve or the RPM limit table, and works even if both hard cuts are off.

### Fault RPM limit

Separately from these settings, a jammed electronic throttle limits the engine to 1500 RPM with a fuel cut until the ECU restarts. This applies even with both cuts set to **no**. See [Jam detection](/Air-Path/ETB/ETB-Setup#jam-detection).

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Cut fuel on RPM limit | - | Stop injecting above the limit. Recommended |
| Cut spark on RPM limit | - | Stop firing the coils above the limit. See [Fuel cut or spark cut](#fuel-cut-or-spark-cut) |
| RPM hard limit | rpm | Highest limit the ECU will use |
| Hard limit hysteresis | RPM | How far RPM must fall below the limit before the cut ends |
| Use CLT-based RPM limit curve | - | Also apply the [CLT-based limit](#clt-based-limit) |
| Use RPM limit table | - | Also apply the RPM limit table |
| Soft limiter start | rpm | RPM where the electronic throttle starts to close. 0 turns the soft limiter off |
| Soft limiter range | rpm | How far above the start the throttle is fully closed |
| Coolant (curve) | C | Coolant temperature for each point of the CLT curve, in ascending order |
| RPM Limit (curve) | RPM | Limit at that coolant temperature |
| Table X axis | - | Input for the table's columns |
| Table Y axis | - | Input for the table's rows |
| Rev limit (table) | RPM | Limit for each pair of axis values |

The limit, curve and table settings are greyed out until one of the cuts is on. The soft limiter settings need an accelerator pedal input.

![Electronic Throttle Limiting settings](RPM-Limit/ElectronicThrottleLimiting.png)

### CLT-based limit

This lowers the limit while the engine is cold. It is a 4-point curve of RPM limit against coolant temperature, interpolated between points and constant beyond the first and last.

Keep the limit below the RPM of peak torque until the coolant reaches about 70 to 80 °C, and set the last point to your **RPM hard limit** at about 80 °C.

Oil warms up more slowly than coolant. If you have an oil temperature sensor, the [RPM limit table](#rpm-limit-table) with **Oil temp** on one axis protects a cold engine better. You can use both.

### RPM limit table

The 4x4 table sets the limit from two inputs of your choice, for example **Oil temp**, **Ethanol (Flex) %** or **Gear (detected)**.

If you only need one input, set the other axis to **Zero**, which always reads 0, and fill the table the same along it. Between breakpoints the limit is interpolated, and beyond them the edge values are used. Breakpoints can only go from -3000 to 3000.

A cell at 0 doesn't turn the limit off. It cuts as soon as the engine turns. Where you don't want the table to limit anything, enter your **RPM hard limit** or more.

## Setup

1. Set **Cut fuel on RPM limit** to **yes** and **Cut spark on RPM limit** to **no**.
2. Set **RPM hard limit** a little below the highest RPM the engine can safely reach, because RPM can overshoot slightly before the cut takes effect.
3. Set **Hard limit hysteresis** to 50 to 200 RPM. A larger value gives a slower, rougher bounce off the limiter.
4. With an electronic throttle, set **Soft limiter range** to about 200 RPM, and **Soft limiter start** so that start plus range is just under **RPM hard limit**. Keep the hard cut on as a backstop.
5. If you want a lower limit while cold, set up the [CLT-based limit](#clt-based-limit) or the [table](#rpm-limit-table). Do this with the engine stopped. The curve and table are greyed out until you turn them on, and values left at 0 cut as soon as the engine turns.

## Checking it works

Set **RPM hard limit** to about 3000 RPM and rev the engine gently with no load. It should cut as RPM passes the limit. Remember to put the limit back.

- **Rev limit: target** is the limit in use right now, after the CLT curve and the table are taken into account.
- **Rev limit: X axis** and **Rev limit: Y axis** show the axis values being looked up in the table.
- During a cut, **Fuel: Cut Code** or **Ign: Cut Code** reads 3, and TunerStudio shows **Fuel cut: RPM limit** or **Ign cut: RPM limit**.
- The **ETB RPM Limit** indicator lights while the soft limiter is holding the throttle back.

## If it fails

A failed sensor never removes **RPM hard limit**, but it can change the lower limits:

| Failure | What the ECU does |
| --- | --- |
| Table axis sensor failed or not fitted | That axis reads 0, so the limit comes from the 0 point of the axis. With oil temperature on the axis, that is the 0 °C limit, even with a hot engine |
| CLT sensor failed | The CLT curve uses its 0 °C value, even with a warm engine. If the sensor fails at high RPM, the cut can come in suddenly |

Check what your table gives at 0 on each axis. If that is a high limit, a failed sensor takes the extra protection away without any sign at the limiter.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Never cuts | **Cut fuel on RPM limit** and **Cut spark on RPM limit** are both **no** |
| Cuts well below **RPM hard limit** with code 3 | The CLT curve or the table is lower. Compare **Rev limit: target** with **RPM hard limit** |
| Engine won't start after turning on the CLT curve or the table, code 3 | Curve or table values left at 0 |
| Limited to 1500 RPM with code 4 | [Electronic throttle jammed](/Air-Path/ETB/ETB-Setup#jam-detection) |
| Engine won't pull to the hard limit, and there is no cut code | The electronic throttle is closing. Check **Soft limiter start** and **Soft limiter range** |

## Related

- [Coolant Temperature](/Sensors-And-Gauges/Temperature-Sensors/CLT)
- [Boost Cut](/Limits-And-Protections/Boost-Cut)
- [Clear Reason Codes](/Limits-And-Protections/Clear-Reason-Codes)
- [Electronic Throttle Body](/Air-Path/ETB/ETB-Setup)
- [Auxiliary Temperature Sensors](/Sensors-And-Gauges/Temperature-Sensors/Aux-Temp)
