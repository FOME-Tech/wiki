# Mass Air Flow Meter

A MAF (Mass Air Flow) sensor measures how much air is entering the engine. The engine computer (ECU) uses this information to calculate how much fuel to inject so the air-fuel mixture stays correct. Most MAFs work by sensing how much incoming air cools a heated element, which tells the ECU the mass of the air, not just its volume. The MAF sends a voltage back to the ECU (the raw MAF) which is then converted to an actual MAF value in Kg/h units using a calibration curve.

## TunerStudio Setup

By default, most ECUs will be set to run on manifold absolute pressure (MAP) not MAF. Under **Base Engine>Base Engine Settings>Fuel strategy**, change it to **MAF air charge**. Under **Sensors>MAF Sensor**, ensure that the MAF ADC input is set to the correct pin on the ECU (it will likely be labelled as MAF). 

Next in the sensors tab, open the **MAF Transfer Function** setting. This graph represents the corporation between the MAF raw voltage and the actual MAF reading. If data is available for your specific MAF, that can simply be copied across and used (cautiously checking it when driving for the first few times). If MAF data is unavailable, it can be approximated which is detailed below.

In MAF mode the VE table isn't used. Its place is taken by the **MAF Trim** table under **Fuel**. Before starting the engine for the first time, make sure it is filled with values of "100": a value of 100 means that the fuel calculation uses 100% of its measured air mass to decide on the fuel injection pulse. Tuning this table will adjust for dynamic airflow effects that happen in the inlet of an engine and will allow small (or large but hopefully not) corrections to the fuel injection which may be required to have the engine meet it's desired air/fuel target.
The MAF Trim table should only be tuned if the engine is not meeting the desired air/fuel target under relatively steady state conditions (i.e. without any acceleration enrichment or overrun fuel cut). If a different air/fuel ratio is desired at a specific load or RPM then the AFR Table is the correct table to adjust instead.

## MAF Transfer Function Approximation

Ideally, connect the MAF to a calibrated air flow bench and collect the transfer function voltage vs Kg/h data that way. Most users however are unlikely to have access to this but luckily the function can be approximated using the data logging features on the car and the following steps:

### Preliminary Approximation

1. Ensure the car is set to run on **Speed Density** in **Engine>Base Engine Settings>Fuel strategy** (**NOT MAF AIR CHARGE**) and has a drivable tune to run on the MAP sensor. This means the MAP line needs to be installed. Ideally have DFCO and closed loop fuel correction disabled. Also leave the VE table as set to run on MAP.

2. Connect the MAF sensor and ensure that the MAF ADC input is set to the correct pin on the ECU (it will likely be labelled as MAF). The MAP pin assignment is under **Sensors>MAF Sensor**.

3. Take the car out for a drive at different engine loads and ensure it is logging data either to the laptop or onboard SD card.

4. After the drive, open the data log in Mega Log Viewer and under the scatter plots tab, create a plot of **rawMaf** on the X-axis, **Air: Flow Estimate** on the Y-axis, and **Hits** on the Z-axis. This will create a **preliminary** starting curve to use for calibrating the MAF. This curve is essentially plotting the derived MAF value on the Y-axis using the actual MAP data and other sensors vs the actual MAF sensor voltage. ![image](MAF/MAFcalibrationcurve.png)

5. Copy the preliminary curve across to the **MAF transfer function** under **Sensors**. It only needs to be a rough approximation as it will be refined from here.

### Refined Approximation

Now using the preliminary curve and the actual MAF readings, the transfer function will be improved.

1. Under **Base Engine>Base Engine Settings>Fuel strategy**, change it to **MAF air charge**. Ensure that DFCO and closed loop fuelling are also off.

2. Save/export your current VE table so as not to loose it if you want to switch back to MAP in the future. Now set all values in the **MAF Trim** table to 100. In the AFR/lambda target table, set all values to 14.7/1.0 respectively.

3. While logging, take the car out for a drive being smooth with the throttle inputs and with a large range of engine loads.

4. Open the log in Mega Log Viewer and load the log. Under **Calculated Fields>Custom Fields** select **Add Custom Field**. Name it **Target_MAF** and use the equation: [MAF]*[Lambda 1]/[Fuel: target lambda]. This equation calculates the corrected MAF value using the actual MAF value and the lambda sensor.

5. Create a scatter plot with **rawMaf** (volts) on the X-axis, **Target_MAF** (Kg/h) on the Y-axis, and **Hits** on the Z-axis. The scatter plot should hopefully produce a relatively defined transfer function. Open the **MAF transfer function** and add the average points of the scatter plot transfer function to it.

6. You should now have a reasonably calibrated MAF sensor. You can now reset the target lambda tables to its previous value and take the car out for a **careful** drive. The **MAF Trim** table should stay at 100, only changing slightly if the car cannot reach the AFR targets in a specific area. There will likely be some small inaccuracies left, which the MAF Trim table can absorb.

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

- [MAF Fuelling Strategy](/Fuel/Fuel-Algorithms/MAF)
- [Wall Wetting](/Fuel/Acceleration/Wall-Wetting)
- [After-Start Enrichment](/Cranking-Control/Cranking-Fuel/After-Start-Enrichment)
