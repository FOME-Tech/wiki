# Ignition Coolant Correction

The coolant correction adds or removes ignition timing according to coolant temperature. Use it to hold timing back on a cold engine, or to add retard after a cold start to heat the catalytic converter for emissions.

The curve is under **Ignition > Ign CLT correction**.

## How it works

The ECU reads the **Warmup timing correction** curve at the current coolant temperature and adds the value to the [ignition advance](/Ignition/Ignition-Settings/Ignition-Advance-Table). Positive values advance and negative values retard. Below the first point or above the last, the end value is used.

The correction also applies on top of the idle ignition table and launch retard. It is not applied:

- with **Timing Mode** set to **fixed**,
- while cranking, unless **Use Advance Corrections for cranking** (under **Cranking > Cranking settings > Advanced**) is on.

The curve depends only on coolant temperature, not on time since start, so retard added for catalyst heating is still there if you drive off cold.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Coolant | C | Temperature points of the curve, 8 in ascending order |
| Extra | deg | Timing added at each temperature. Stored values are limited to about -12.8 to +12.7 |

## Setup

1. Tune the ignition advance table with the engine at operating temperature, and keep the correction at 0 from that temperature upwards.
2. Set the temperature points to run from your coldest start to operating temperature.
3. Add retard at the cold end as needed, tapering to 0 before operating temperature.
4. Check cold drivability and idle. Retard reduces torque, so the engine may need more idle air when cold.

## Checking it works

In logs, **Ign: CLT correction** should match the curve at the current **CLT**, and fall to 0 as the engine warms up.

## If it fails

With a failed CLT sensor no correction is applied, so any cold-engine retard disappears. See [Coolant Temperature](/Sensors-And-Gauges/Temperature-Sensors/CLT).

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| **Ign: CLT correction** shows a value but timing doesn't change | **Timing Mode** is **fixed**, the engine is cranking, or a timing limit is being hit |
| Always 0 | Curve is all zeros, or the CLT sensor has failed |
| Warm engine is short on torque | The curve hasn't returned to 0 at operating temperature |

## Related

- [Ignition Advance Table](/Ignition/Ignition-Settings/Ignition-Advance-Table)
- [Coolant Temperature](/Sensors-And-Gauges/Temperature-Sensors/CLT)
- [CLT-Based RPM Limit](/Limits-And-Protections/RPM-Limit#clt-based-limit)
