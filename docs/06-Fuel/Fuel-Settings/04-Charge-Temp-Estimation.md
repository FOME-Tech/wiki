# Charge Temperature Estimation

Air picks up heat from the intake and cylinder head after it passes the IAT sensor. Charge temperature estimation works out how warm it really is when it enters the cylinder, so speed density can calculate the right air density. Without a good estimate, an engine tuned in cool weather tends to run lean when the intake air is hotter, especially at idle and light cruise. For the theory, see [What is charge temperature estimation](/Fundamentals-Of-Tuning/Charge-Temperature-Estimation).

Settings are under **Fuel > Charge temperature estimation**.

## How it works

The estimate is a blend of the IAT and CLT sensors:

`charge temperature = IAT × coefficient + CLT × (1 - coefficient)`

A coefficient of 1 uses IAT alone (the air gains no heat). A coefficient of 0 uses CLT alone (the air is fully heated to coolant temperature). With IAT at 40 °C and CLT at 80 °C:

| Coefficient | Estimate | Typical of |
| --- | --- | --- |
| 0.25 | 70 °C | Idle and light load: slow air has time to pick up heat |
| 0.90 | 44 °C | High load and RPM: fast air doesn't |

Only the speed density strategy uses the estimate for fuel. Alpha-N and MAF don't, so changing these settings has no effect on their fuelling. The estimate is still calculated and logged.

### Mode

**Mode** sets how the coefficient is worked out:

- **RPM+TPS (Default)**: interpolates between four coefficients, by RPM and throttle position. The low RPM coefficients apply at 500 RPM and the high RPM ones at 8000 RPM. Outside that range the trend continues, with the result limited to 0 to 1.
- **Air Mass Interpolation**: a straight line from **Low flow coefficient** at zero airflow to **High flow coefficient** at **Max air flow**, and constant above that. With 0.1, 0.9 and 300 kg/h, the coefficient at 150 kg/h is 0.5.
- **Table**: a curve of coefficient against airflow, with 16 points.

![Charge temperature coefficient curve](Charge-Temp-Estimation/cteCoeff.png)

The two airflow modes use the ECU's own airflow estimate, logged as **Air: Flow estimate**, so they don't need a MAF. Heat pickup depends mostly on airflow, so they describe the engine better than RPM and TPS, especially with boost.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Mode | - | How the coefficient is worked out (see above) |
| Increase rate limit | deg/sec | Fastest the estimate may rise. 0 means no limit |
| Decrease rate limit | deg/sec | Fastest the estimate may fall. 0 means no limit |
| Low RPM/Low TPS, Low RPM/High TPS, High RPM/Low TPS, High RPM/High TPS | - | Coefficients for RPM+TPS mode, 0 to 1 |
| Low flow coefficient | - | Air Mass Interpolation mode: coefficient at zero airflow |
| High flow coefficient | - | Air Mass Interpolation mode: coefficient at **Max air flow** and above |
| Max air flow | kg/h | Air Mass Interpolation mode: airflow where the high flow coefficient is reached |
| Charge temperature estimation coefficient | ratio vs kg/h | Curve for Table mode |

The rate limits stop the estimate jumping when the throttle moves, since intake parts take time to heat and cool. For example, if the calculated value steps from 40 to 50 °C, an **Increase rate limit** of 1 deg/sec takes 10 seconds to get there.

:::warning
Fill in the curve before selecting **Table**. If it is all zeros, the estimate is simply coolant temperature, and a warm engine will run lean.
:::

## Setup

Do this before tuning the VE table. The estimate feeds directly into the fuel calculation, so changing it later shifts the fuelling: raising the estimate from 50 to 70 °C removes about 6% of the fuel.

1. Choose a **Mode**.
2. Start with a low coefficient at low load or airflow, around 0.2 to 0.3, and a high one at full load, around 0.9.
3. For **Air Mass Interpolation**, log **Air: Flow estimate** at full throttle and high RPM, and set **Max air flow** to 50 to 75% of the peak.
4. Tune the VE table with the engine fully warm, and note the IAT you did it at.
5. Later, on a much hotter or colder day, log lambda at the same steady idle and cruise points, with the engine fully warm and closed loop correction off.
6. Adjust the coefficient for that load or airflow using the table below, then recheck VE there.

| Compared with the day you tuned VE | Change |
| --- | --- |
| Lean with hotter air, or rich with colder air | The estimate follows IAT too closely. Lower the coefficient |
| Rich with hotter air, or lean with colder air | The estimate follows IAT too little. Raise the coefficient |

Check the IAT sensor first. One that soaks up heat from the manifold reads high and looks the same as a coefficient that is too high. See [Intake Air Temperature](/Sensors-And-Gauges/Temperature-Sensors/IAT).

## Checking it works

The gauge is **Fuel: Estimated charge temperature**. In logs, use **Air: Charge temperature estimate**, which is in °C, or °F if your TunerStudio project is set to Fahrenheit. **Air: Charge temperature estimate K** is the same value in kelvin.

On a warm engine the estimate should always sit between **IAT** and **CLT**: closer to CLT at idle, and moving towards IAT as load rises.

## If it fails

| Failed sensor | What the estimate does |
| --- | --- |
| CLT | Uses IAT alone |
| IAT | Assumes the intake air is at 0 °C, and still blends it with CLT |
| Both | Uses 0 °C |
| TPS | RPM+TPS mode uses the low TPS coefficients. The airflow modes don't use TPS directly |

With a failed CLT or IAT sensor and a warm engine, the estimate normally comes out too cold, so speed density runs rich rather than lean. The rate limits still apply as it changes.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Lean at idle on hot days or after a hot restart | Coefficient too high at low load, or a heat-soaked IAT sensor |
| Estimate equals **CLT** all the time | Table mode with an empty curve, or coefficients at 0 |
| Estimate lags well behind load changes | Rate limits too low |
| Changing the settings does nothing to fuelling | Fuel strategy is Alpha-N or MAF |
| Whole VE table off after changing the coefficients | Expected. Recheck VE |

## Related

- [What is charge temperature estimation](/Fundamentals-Of-Tuning/Charge-Temperature-Estimation)
- [Speed Density](/Fuel/Fuel-Algorithms/SD)
- [IAT Multiplier](/Fuel/Fuel-Settings/IAT_Multiplier)
- [Intake Air Temperature](/Sensors-And-Gauges/Temperature-Sensors/IAT)
- [Coolant Temperature](/Sensors-And-Gauges/Temperature-Sensors/CLT)
