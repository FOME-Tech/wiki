# Alpha-N

Alpha-N calculates the air in each cylinder from throttle position and engine speed alone. Use it where manifold pressure is a poor measure of load, mostly on naturally aspirated engines with individual throttle bodies (ITBs) or long-duration cams, or where there's no MAP sensor.

Choose it with **Fuel strategy** under **Base Engine > Base engine**. The main table is **Fuel > VE**, and the air temperature option is in **Fuel > Injection configuration**.

## When to use it

With a single throttle and a mild cam, MAP rises steadily with load, and [Speed Density](/Fuel/Fuel-Algorithms/SD) is the better choice. With ITBs or a lot of cam overlap, MAP can jump to nearly atmospheric at a fairly small throttle opening. Above that, the airflow keeps rising but MAP hardly changes, so a table based on MAP has only a few usable rows. Throttle position still gives a clear load signal there.

The catch is that the ECU only knows about air it can predict from throttle position. It can't see:

- air that bypasses the throttle, such as from an idle valve, or a vacuum leak
- boost
- altitude and air temperature, unless you turn on the corrections [below](#air-temperature-and-altitude)

The first one makes idle and light load the hardest part to get right. Adding a MAP correction there helps a lot, see [Combining alpha-N with MAP](#combining-alpha-n-with-map).

:::warning
Plain alpha-N isn't suitable for a boosted engine. The fuel is the same at a given throttle position and RPM, whatever the boost.
:::

## How it works

For each cylinder, the ECU works out:

```text
cylinder airmass (g) = VE × cylinder displacement (L) × 101.325 (kPa) ÷ (0.287 × air temperature (K))
```

The target lambda then turns airmass into fuel, as it does for speed density. The differences from speed density are:

- VE is looked up by RPM and throttle position. With two throttle bodies, only the first one's sensor is used.
- The pressure is always 101.325 kPa (a standard atmosphere), not the manifold or barometric pressure.
- The air temperature is always 20 °C, unless **Alpha-N uses IAT density correction** is on. The charge temperature estimate isn't used.

VE here is therefore the cylinder filling compared to a cylinder full of air at atmospheric pressure. It falls to a low value at closed throttle, where a speed density VE table doesn't, so you can't carry a VE table over from speed density.

Throttle position is also the fuel load and ignition load. It's the load axis of the target lambda, ignition and other load-based tables, unless you [override the axis](/Fuel/Fuel-Settings/Override-Table-Axis).

### Air temperature and altitude

Alpha-N corrects for neither on its own. Each has one correction you should use:

| Effect | Use | Leave alone |
| --- | --- | --- |
| Air temperature | **Alpha-N uses IAT density correction**, which uses the measured IAT in place of 20 °C | The [IAT multiplier](/Fuel/Fuel-Settings/IAT_Multiplier). It's applied as well, so keep it at 1.00 except for trimming a leftover error |
| Barometric pressure | The [barometric pressure correction](/Fuel/Fuel-Settings/Barometric-Pressure-Compensation) table, which needs a [baro reading](/Sensors-And-Gauges/Pressure-Sensors/Barometric) | - |

Turn the IAT correction on before tuning the VE table, because it changes the fuelling at any temperature other than 20 °C. At 40 °C it takes out about 6%.

Without a baro correction, a car tuned at sea level runs over 20% rich at 2000 m. A sensible starting point for the table is the barometric pressure of each row divided by the barometric pressure the VE table was tuned at, at every RPM. For a car tuned at 100 kPa, that's 0.80 in the 80 kPa row.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Fuel strategy | - | Set to **Alpha-N** |
| Alpha-N uses IAT density correction | - | Use the measured IAT for air density, not a fixed 20 °C. Only available with alpha-N |
| VE (table) | % | Cylinder filling against RPM and throttle position |

TunerStudio labels the VE table's load axis in kPa whichever strategy is chosen. With alpha-N, the numbers are throttle position in %.

## Setup

1. Calibrate the [TPS](/Sensors-And-Gauges/General-Sensors/TPS) first. The whole tune depends on it, so recalibrating it later, or adjusting the throttle stop, can shift the tune at small openings.
2. Set **Fuel strategy** to **Alpha-N**, and turn on **Alpha-N uses IAT density correction** if you have an IAT sensor.
3. Change the load axis of **every** load-based table to throttle position, from 0 to 100%: VE, target lambda, ignition advance and any others you use.
4. Put most of the rows at small openings, where a small movement makes a big change in airflow. In the example below, 7 of the 16 rows are at 20% or less.
5. Fill in the VE table (see the tip below), and tune it against a wideband in steady running, as described for [speed density](/Fuel/Fuel-Algorithms/SD#setup).
6. Set **Fuel Source For Cranking** to **Fixed**. With **Fuel Map**, cranking fuel comes from the VE table at the current throttle position. The closed-throttle value is far too low for a cranking engine, whose manifold is still full of air, and touching the throttle changes the fuel. See [Cranking Fuel](/Cranking-Control/Cranking-Fuel).

![Target lambda and VE tables set up for alpha-N, with closely spaced rows at small throttle openings](AlphaN/VETABLEAFR.png)

:::warning
Don't run the engine on an ignition table that's still laid out for MAP. 30% throttle at low RPM is nearly full load, but would read the 30 kPa row, which normally has far more advance than the engine can take.
:::

:::tip
If the engine already runs on speed density or MAF, log a drive first. The **Air: Normalized cyl filling** channel is the same number as the alpha-N VE value before any IAT correction, so its average against **RPM** and **TPS** gives you a starting VE table.
:::

## Combining alpha-N with MAP

If you have a MAP sensor, you can use it to correct the fuel at idle and light load, where throttle position says little, and leave the rest to alpha-N. This picks up load changes with the throttle closed, such as cooling fans, air conditioning, the alternator and overrun.

**For idle only**, turn on the [idle VE table](/Idle-Control/Idle-VE-Table) and set **Override Idle VE table load axis** to **MAP**.

**For the rest of the light load range**, use a VE blend table. It's a table of percentage corrections to VE: +5 multiplies VE by 1.05. A bias curve sets how much of it is used, from 0 to 100%. There are four, and this sets up the first:

1. Open **Fuel > VE blend tables > VE blend 1 bias**.
2. Set **Apply to table** to **Alpha-N**. Otherwise the blend does nothing.
3. Set **Blend parameter** to **TPS**. Make the bias curve 100% at closed throttle, falling to 0% at the opening where MAP stops being useful, for example 20 to 30%. If you want the correction at any throttle opening, use 100% at every point.
4. Set **Y axis override** to **MAP**.
5. Open **VE blend table 1** and set every cell to 0, so it makes no change yet. Set the load axis to the range of MAP you see at light load.
6. Tune the main VE table with the accessories off.
7. Turn on the air conditioning, fans and lights, and let the clutch out gently with the throttle closed. MAP rises. Add fuel in the blend cells it moves into until lambda is back on target. Then do the same on overrun, where MAP falls, with [DFCO](/Fuel/Fuel-Settings/DFCO) off.

The veBlendBias 1, veBlendYAxis 1 and veBlendOutput 1 log channels show the bias, the load value used and the correction in %.

## Checking it works

- **Fuel: Load** should equal **TPS**, from 0% with the throttle closed to 100% fully open.
- **Fuel: VE** should follow the VE table smoothly as you open the throttle.
- **Fuel: Barometric pressure mult** should change with altitude if you've set up the baro correction, and **Fuel: IAT correction** should stay at 1.00.

## If it fails

**TPS.** Alpha-N has nothing else to work from, so if the throttle position sensor fails, the ECU calculates no air and injects no fuel:

- **Running:** all injection stops at once and the engine dies. If the signal comes back while the engine is still turning, so does the fuel. An intermittent sensor or connector feels like the ignition being switched off and on.
- **Restarting with Fuel Source For Cranking on Fixed:** cranking fuel doesn't need the TPS, so the engine can fire. It then dies as it passes the cranking RPM limit.
- **Restarting with Fuel Source For Cranking on Fuel Map:** the engine gets no cranking fuel beyond the priming pulse and the [first motion](/Cranking-Control/Cranking-Fuel#start-fuel-on-first-motion) pulse, if they're on. It cranks but won't run.

This doesn't count as a fuel cut, so **Fuel: Cut Code** stays at 0. Look for a TPS [fault code](/Limits-And-Protections/Fault-Codes), and **Air: Cylinder airmass** at 0 with the engine turning.

**Other sensors.** The engine keeps running:

| Failed sensor | What alpha-N does |
| --- | --- |
| IAT | Uses 20 °C, even with **Alpha-N uses IAT density correction** on |
| Baro | Reads the baro correction table at 101.325 kPa |
| MAP | No effect on plain alpha-N. A blend table with its Y axis set to **MAP**, or an idle VE table overridden to **MAP**, is read at 0 kPa, so it uses its lowest row |

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Engine cuts out, or fires then dies, with a TPS fault code | TPS failed (see above) |
| Goes lean at idle when the fans or air conditioning come on | Idle control lets in more air that the TPS can't see. Add a MAP correction |
| Good in one season, rich or lean in another | **Alpha-N uses IAT density correction** is off |
| Rich at altitude | No baro reading, or the correction table is all 1.00 |
| Over-corrects for air temperature | IAT multiplier used as well as the density correction |
| Mixture at small openings changed after working on the throttle | TPS calibration or throttle stop has moved |
| Blend table has no effect | **Apply to table** isn't **Alpha-N**, or the bias is 0% |

## Related

- [How to pick a fuel method](/Intro-Start-Here/Which-Fuel-Method-For-Me)
- [Speed Density](/Fuel/Fuel-Algorithms/SD)
- [Throttle Position Sensor](/Sensors-And-Gauges/General-Sensors/TPS)
- [Barometric Pressure Compensation](/Fuel/Fuel-Settings/Barometric-Pressure-Compensation)
- [Table Load Axis Overrides](/Fuel/Fuel-Settings/Override-Table-Axis)
- [Idle Specific VE Table](/Idle-Control/Idle-VE-Table)
