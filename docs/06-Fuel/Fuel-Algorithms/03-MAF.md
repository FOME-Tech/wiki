# MAF

A mass air flow (MAF) sensor directly measures the mass of air entering the engine. Because the sensor reads air mass directly, altitude, air temperature and changes to the engine are mostly accounted for without retuning. All the engine's air must pass through the sensor, so it isn't practical with open trumpets, and it depends on an accurate sensor calibration.

Choose it with **Fuel strategy** under **Base Engine > Base engine**. The correction table is **Fuel > MAF Trim**. The sensor's own settings and calibration are on the [Mass Air Flow Meter](/Sensors-And-Gauges/General-Sensors/MAF) page.

## How it works

**1. Air per cylinder.** The transfer function turns the sensor voltage into airflow in kg/h. Each cylinder of a four-stroke fills once every two revolutions, so:

```text
airflow (g/s)        = airflow (kg/h) × 1000 ÷ 3600
air per revolution   = airflow (g/s) ÷ (RPM ÷ 60)
cylinder airmass (g) = air per revolution ÷ (number of cylinders ÷ 2)
```

**2. Limit and filter.** The airmass is limited by the [MAF maximum load](/Sensors-And-Gauges/General-Sensors/MAF#maf-maximum-load) curve, then passed through the [intake manifold filter](#intake-manifold-filter).

**3. Load.** The airmass is compared to a cylinder full of air at standard conditions (101.325 kPa and 20 °C, which is 1.204 g per litre):

```text
standard air charge (g) = cylinder displacement (L) × 1.204
load (%)                = 100 × cylinder airmass ÷ standard air charge
```

This is the fuel load and ignition load, so it's the load axis of the MAF Trim, target lambda, ignition and other load-based tables, unless you [override the axis](/Fuel/Fuel-Settings/Override-Table-Axis). A healthy naturally aspirated engine reaches somewhere around 80 to 100% at full throttle. A boosted engine goes well past 100%.

**4. Trim and fuel.** The airmass is corrected by the MAF Trim table, then turned into fuel:

```text
corrected airmass = cylinder airmass × MAF Trim ÷ 100 × VE blends
fuel mass (g)     = corrected airmass ÷ (stoichiometric ratio × target lambda)
```

For example, 100 kg/h at 3000 RPM on a 2 litre four cylinder is 27.8 g/s, or 0.556 g per revolution and 0.278 g per cylinder. The standard air charge is 0.5 × 1.204 = 0.602 g, so the load is 46%. With a trim of 100 and lambda 1 on petrol, that needs about 19 mg of fuel.

The VE table, idle VE table and charge temperature estimate aren't used in this mode. [VE blend tables](#ve-blend-tables) set to **MAF (trim table)** multiply the trim, and blends set to any other option are ignored.

### Intake manifold filter

The MAF measures the air going past the throttle, but while the intake manifold is filling or emptying, that isn't the air going into the cylinders. FOME models the manifold by filtering the cylinder airmass with a time constant of **MAF filter parameter** ÷ RPM, in seconds. This removes the MAF's overshoot when the throttle opens, keeps fuel going in while the manifold empties after the throttle closes, and keeps the fuel up while the manifold pumps down just after a start.

The right value depends on the manifold volume and the engine's VE, and can be measured from a MAP log. See [Intake manifold filter](/Sensors-And-Gauges/General-Sensors/MAF#intake-manifold-filter) on the MAF sensor page.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Fuel strategy | - | Set to **MAF Air Charge** |
| MAF Trim (table) | % | Correction to the measured airmass, against RPM and load. 100 means no correction |
| VE blend tables | % | Optional percentage corrections on top of the MAF Trim, based on another input. Set **Apply to table** to **MAF (trim table)** |

**MAF Trim** is only available once a **MAF ADC input** is set. Use it for errors the transfer function can't fix, such as pulsing or reversing airflow in the intake at certain RPM. If the error follows airflow wherever it happens in the table, correct the transfer function. If you want a different mixture, change the [target lambda](/Fuel/Fuel-Settings/AFR-setting).

### VE blend tables

A [VE blend table](/Fuel/Fuel-Algorithms/AlphaN#combining-alpha-n-with-map) can correct the MAF Trim based on another input, such as ethanol content, cam position or throttle position. It works the same way as with the other strategies: the blend table value, scaled by the bias curve, is a percentage that multiplies the trim. With a trim of 110% and a blend output of +5, the airmass is multiplied by 1.10 × 1.05. Several blends set to MAF stack by multiplying.

To set one up, follow the steps for [combining alpha-n with MAP](/Fuel/Fuel-Algorithms/AlphaN#combining-alpha-n-with-map), but set **Apply to table** to **MAF (trim table)**.

- Leave **Y axis override (set Zero for no override)** at **Zero** to use the MAF Trim load axis, which is the load in % from step 3 above. Set the blend table's load axis to match.
- **Override VE table load axis** doesn't apply to MAF blends.
- Like the trim, blends don't change the reported load, so **Fuel: Load** and the load axes of other tables are unaffected.
- The blend only has an effect with the MAF strategy. A blend set to **MAF (trim table)** does nothing with speed density or alpha-N, and blends set to those do nothing with MAF.

## Setup

1. Set up and calibrate the sensor, including **MAF filter parameter** and **MAF maximum load**. See [Mass Air Flow Meter](/Sensors-And-Gauges/General-Sensors/MAF).
2. Set **Displacement** and **Firing order** in [Base Engine Settings](/Base-Engine/Base-Engine-Settings), and the [injector](/Fuel/Injectors/Injector-configuration) flow and dead time.
3. Set every cell of **MAF Trim** to 100, and its load axis up to the highest load the engine reaches.
4. If you're changing from another strategy, set the load axis of the target lambda, ignition and other load-based tables to suit load in %. The ignition table matters most, as the wrong row can give too much advance.
5. Leave the [IAT multiplier](/Fuel/Fuel-Settings/IAT_Multiplier) and [barometric pressure correction](/Fuel/Fuel-Settings/Barometric-Pressure-Compensation) at 1.00. The MAF already accounts for both, so anything else corrects twice.
6. Set **Fuel strategy** to **MAF Air Charge**.
7. With the engine warm and [closed loop fuel](/Fuel/Fuel-Settings/Closed-Loop-Fuel) off, compare measured and target lambda in steady running. Once the transfer function is right, correct what's left:

```text
new trim = old trim × measured lambda ÷ target lambda
```

Trims should end up close to 100. Large ones usually mean the transfer function, injector flow or displacement is wrong.

## Checking it works

| Gauge or log channel | What to look for |
| --- | --- |
| **Raw MAF** | Rises smoothly with airflow, and stays between the minimum and maximum MAF voltage settings |
| **MAF** | Airflow in kg/h. If you have a MAP sensor and a tuned VE table, run on speed density first and check it against **Air: Flow estimate** |
| **Fuel: Load** | Cylinder filling in %, before the trim |
| **Air: Cylinder airmass** | Airmass per cylinder, after the filter, the trim and any blends |
| veBlendBias 1, veBlendYAxis 1, veBlendOutput 1 | For each MAF blend, the bias, the load value used and the correction in % |
| **Air: MAF airmass limited** | Off in steady running. If it's on at full load, **MAF maximum load** is too low |

## If it fails

A MAF reading is invalid if its voltage is below **Minimum MAF voltage** or above **Maximum MAF voltage**, or if the input stops being sampled. The ECU doesn't fall back to another strategy.

**Minimum MAF voltage** is 0 by default, so a reading can't be too low, and a broken signal wire may go unnoticed. Set it a little below the sensor's output with the engine off.

When a reading is invalid:

| Failure | What happens |
| --- | --- |
| One MAF of two | The working sensor's reading is doubled, and the engine keeps running |
| The only MAF, or both | No air is calculated and no fuel is injected, so the engine dies |

After the only MAF fails, an engine with **Fuel Source For Cranking** set to **Fixed** can still fire on cranking fuel, but dies as it passes the cranking RPM limit. It isn't counted as a fuel cut, so **Fuel: Cut Code** stays at 0. Look for a [fault code](/Limits-And-Protections/Fault-Codes): P0101 (no signal), P0102 (voltage too low) or P0103 (voltage too high). Both MAFs share the same codes. Then check **Raw MAF** against the two voltage limits, and look for **Air: Cylinder airmass** at 0 with the engine turning.

A failed IAT or baro sensor only affects the **MAF maximum load** limit, which then assumes 20 °C or 101.325 kPa.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Fires, then dies straight away, every time | MAF reading invalid, or **Minimum MAF voltage** set above the sensor's output at idle |
| Lean everywhere, or lean at idle and better at higher load | Air leak between the MAF and the engine |
| Lean at full load, with **Air: MAF airmass limited** on | **MAF maximum load** too low |
| Lean at full load, with **Raw MAF** flat at its highest value | Sensor has reached the top of its range |
| Lean for a moment on lift-off, or just after a start | **MAF filter parameter** too low. See [What the value means](/Sensors-And-Gauges/General-Sensors/MAF#what-the-value-means) |
| Changing the VE table does nothing | Expected. Use **MAF Trim** |
| VE blend table has no effect | **Apply to table** isn't **MAF (trim table)**, or the bias is 0% |

## Related

- [Mass Air Flow Meter](/Sensors-And-Gauges/General-Sensors/MAF)
- [How to pick a fuel method](/Intro-Start-Here/Which-Fuel-Method-For-Me)
- [Speed Density](/Fuel/Fuel-Algorithms/SD)
- [Target Lambda and AFR Tables](/Fuel/Fuel-Settings/AFR-setting)
- [Wall Wetting](/Fuel/Acceleration/Wall-Wetting)
