# Mass Air Flow Meter

A MAF (Mass Air Flow) sensor measures how much air is entering the engine. The engine computer (ECU) uses this information to calculate how much fuel to inject so the air-fuel mixture stays correct. Most MAFs work by sensing how much incoming air cools a heated element, which tells the ECU the mass of the air, not just its volume. The MAF sends a voltage back to the ECU (the raw MAF) which is then converted to an actual MAF value in Kg/h units using a calibration curve.

## TunerStudio Setup

By default, most ECUs will be set to run on manifold absolute pressure (MAP) not MAF. Under **Base Engine > Base engine**, set **Fuel strategy** to **MAF Air Charge**. Under **Sensors > MAF sensor**, set **MAF ADC input** to the correct pin on the ECU (it will likely be labelled as MAF).

Next in the sensors tab, open the **MAF transfer function** setting. This graph shows the relationship between the MAF raw voltage and the actual MAF reading. If data is available for your specific MAF, that can simply be copied across and used (cautiously checking it when driving for the first few times). If MAF data is unavailable, it can be approximated which is detailed below.

In MAF mode the VE table isn't used. Its place is taken by the **MAF Trim** table under **Fuel**. Before starting the engine for the first time, make sure it is filled with values of "100": a value of 100 means that the fuel calculation uses 100% of its measured air mass to decide on the fuel injection pulse. Tuning this table will adjust for dynamic airflow effects that happen in the inlet of an engine and will allow small (or large but hopefully not) corrections to the fuel injection which may be required to have the engine meet it's desired air/fuel target.
The MAF Trim table should only be tuned if the engine is not meeting the desired air/fuel target under relatively steady state conditions (i.e. without any acceleration enrichment or overrun fuel cut). If a different air/fuel ratio is desired at a specific load or RPM then the AFR Table is the correct table to adjust instead.

## MAF Transfer Function Approximation

Ideally, connect the MAF to a calibrated air flow bench and collect the transfer function voltage vs Kg/h data that way. Most users however are unlikely to have access to this but luckily the function can be approximated using the data logging features on the car and the following steps:

### Preliminary Approximation

This runs the engine on the MAP sensor, and compares the airflow the ECU calculates with the MAF voltage. You need a working MAP sensor and a drivable speed density tune.

1. Under **Base Engine > Base engine**, set **Fuel strategy** to **Speed Density**.
2. Turn off [DFCO](/Fuel/Fuel-Settings/DFCO) and [closed loop fuel correction](/Fuel/Fuel-Settings/Closed-Loop-Fuel).
3. Connect the MAF sensor.
4. Under **Sensors > MAF sensor**, set **MAF ADC input** to the pin the sensor is wired to. It will likely be labelled MAF.
5. Start a log, on the laptop or the SD card.
6. Drive at a range of engine loads.
7. Open the log in MegaLogViewer, and go to the **Scatter Plots** tab.
8. Plot **Raw: MAF** on the X axis, **Air: Flow estimate** on the Y axis and **Hits** on the Z axis. Older logs call the first channel **rawMaf**, as in the picture below.
9. Copy the curve to **Sensors > MAF transfer function**. It only needs to be roughly right, as the next section refines it.

![Scatter plot of MAF voltage against estimated airflow](MAF/MAFcalibrationcurve.png)

### Refined Approximation

This runs the engine on the MAF, and corrects the curve using the wideband.

:::warning
The preliminary curve can be wrong enough to run the engine lean. Start at light load, watch lambda, and only add load once the readings there are close to target. Lift off if lambda goes well above target, especially in boost. Keep your normal target lambda table: don't set it to 1.0 everywhere, as that's too lean for high load.
:::

1. Check that the load axes of your target lambda and ignition tables suit load in %. MAF mode uses that instead of MAP in kPa, and the wrong row can give too much ignition advance. See the setup steps in [MAF Air Charge](/Fuel/Fuel-Algorithms/MAF#setup).
2. Set every cell of **Fuel > MAF Trim** to 100.
3. Under **Base Engine > Base engine**, set **Fuel strategy** to **MAF Air Charge**. Leave DFCO and closed loop fuel correction off.
4. Warm the engine up fully, so warm-up fuel doesn't affect the results.
5. Start a log, and drive with smooth throttle inputs. Work up gradually from light load.
6. Open the log in MegaLogViewer.
7. Under **Calculated Fields > Custom Fields**, select **Add Custom Field**. Name it **Target_MAF** and enter `[MAF]*[Lambda 1]/[Fuel: target lambda]`. This is the airflow the MAF should have read, worked out from the measured lambda.
8. Make a scatter plot with **Raw: MAF** on the X axis, **Target_MAF** on the Y axis and **Hits** on the Z axis.
9. Copy the middle of the plotted band to **Sensors > MAF transfer function**.
10. Take another careful drive, and check that lambda follows its target.

Keep the **MAF Trim** table close to 100. Only change it to correct small errors that are left in specific areas.

## Intake manifold filter

The MAF measures the air going past the throttle, not the air going into the cylinders. The two differ whenever the intake manifold between them is filling or emptying:

- When you open the throttle, the MAF sees the air filling the manifold as well as the air the engine draws, so it briefly reads high.
- When you close it, the MAF reading drops at once, but the engine carries on drawing down the air still in the manifold for a few tenths of a second.
- Just after a start, the manifold is full of air at atmospheric pressure but the throttle is almost closed, so the MAF reads far less than the engine is taking in until the manifold has pumped down.

**MAF filter parameter**, under **Sensors > MAF sensor**, models this. The ECU converts the MAF reading to airmass per cylinder, then filters it with a time constant of **MAF filter parameter** ÷ RPM, in seconds. For example, 300 at 3000 RPM gives 0.1 s. Each intake stroke takes a share of the air stored in the manifold, which is why the time constant shrinks as RPM rises. 0 turns the filter off.

Fuel is calculated from the filtered airmass. The fuel load comes from it too: the Y axis of the MAF Trim table, and of the AFR and ignition tables and anything else that uses fuel load as its axis. The filter starts again each time the engine starts turning, from the first reading while cranking, when the manifold is still at atmospheric pressure.

### What the value means

The value is a property of your intake, not a response setting to tune by feel. Approximately:

> MAF filter parameter = 120 × manifold volume ÷ (VE × engine displacement)

The manifold volume is everything between the throttle and the intake valves (plenum and runners), in the same units as the displacement, and VE is a fraction. For example, a 3 litre manifold on a 2 litre engine with a VE of 0.8 gives 120 × 3 ÷ (0.8 × 2) = 225.

Because VE is in the formula, the right value is higher wherever VE is lower: at RPM where the engine breathes less well, and at cam positions that reduce VE on an engine with variable cam timing. It's a single number, so use the value from the conditions you drive in most.

### Measuring it

If the engine also has a MAP sensor, measure the value from how quickly manifold pressure falls when you close the throttle. With the throttle shut, the air coming in is small and steady, so MAP decays towards its closed-throttle value with the same time constant the filter uses.

1. Warm the engine up. Log **Instant MAP** and **RPM** at the fastest log rate. Don't use **MAP** for this, as it's averaged over each engine cycle and lags on fast changes.
2. In a gear where RPM won't fall much, hold a steady part throttle with MAP well above idle, then lift off sharply. Repeat a few times, at a few different RPM.
3. For each lift-off, find the time MAP takes to cover 63% of its fall, from the value before you lifted to the value it settles at.
4. Multiply that time in seconds by the average RPM over it. For example, 63% of the fall in 0.12 s at 2500 RPM gives 300. (This is the same as 60 × the number of crank revolutions it took.)

Without a MAP sensor, estimate the value from the formula above, then check the symptoms below.

:::note
Don't set this by watching lambda on tip-in. A value that's too low lets the MAF's tip-in overshoot through to the fuel, which adds fuel on tip-in and can hide the lean tip-in that fuel film on the port walls causes. Set this from the measurement first, then tune transient fuel with [Wall Wetting](/Fuel/Acceleration/Wall-Wetting).
:::

The value also sets how much fuel goes in for the first second or so after the engine catches, so set it before you tune [After-Start Enrichment](/Cranking-Control/Cranking-Fuel/After-Start-Enrichment) and wall wetting, and recheck both if you change it.

| Symptom | Likely cause |
| --- | --- |
| Lean for about half a second every time you lift off, rich on tip-in | Value too low: the airmass follows the MAF instead of the manifold |
| Lean for the first second after a start, then fine | Value too low |
| Rich for the first second after a start, and lean on tip-in | Value too high |

To check it, log **MAF** (the unfiltered sensor reading) with **Air: Cylinder airmass** (the filtered airmass, after the MAF Trim table). On a lift-off, **Air: Cylinder airmass** should fall smoothly over a few tenths of a second, about as fast as **Instant MAP** does, rather than dropping straight away with **MAF**.

## MAF maximum load

**Sensors > MAF maximum load** is a curve, against RPM, of the most cylinder filling the MAF airmass is allowed to show. It's in % of a cylinder filled with air at barometric pressure (101.3 kPa without a baro sensor) and intake air temperature. MAF ÷ RPM can read more than a cylinder can hold, for example for an instant on a sharp tip-in, or when RPM falls quickly as a start dies. Each reading is limited before it's filtered and before the MAF Trim table, and the **Air: MAF airmass limited** log channel shows when it's limiting.

Set it a little above the most your engine really fills at each RPM, or leave it at a high value so it never limits. A boosted engine needs values above its highest pressure ratio, for example over 200% at 1 bar of boost.

## Related

- [MAF Air Charge](/Fuel/Fuel-Algorithms/MAF)
- [Wall Wetting](/Fuel/Acceleration/Wall-Wetting)
- [After-Start Enrichment](/Cranking-Control/Cranking-Fuel/After-Start-Enrichment)
