# Lambda Protection

Lambda protection cuts fuel when the engine runs leaner than it should under load, before the lean mixture can damage it. It catches things like a failing fuel pump, a blocked injector or a lean spot in the fuel map. It needs a working [wideband](/Sensors-And-Gauges/Fuel-Sensors/Wideband).

Settings are under **Base Engine > Limits and protection > Lambda protection**.

## How it works

The ECU compares the first lambda sensor (**Lambda 1**) with the target lambda plus an allowance from the **Lambda Difference Table**. When the reading is at or above that sum, the engine is too lean. For example, with a target of 0.85 and a table value of 0.10, lambda is too lean from 0.95.

Once lambda has been too lean for longer than the delay, all injection stops. One reading that isn't too lean starts the delay again.

Only lean readings count. A mixture that is too rich never trips it. Only the first lambda sensor is checked, so on an engine with a sensor per bank, the second bank isn't protected.

### When it checks

All of these must be true, or lambda is treated as good:

- Load is at or above **Check above load**, TPS is above **and above TPS**, and RPM is at or above **and above RPM**.
- [Deceleration fuel cut](/Fuel/Fuel-Settings/DFCO) hasn't been active within **Inhibit closed loop fuel after cut**, in the DFCO settings.
- No other fuel or spark cut has been active in the last 2 seconds, for example the rev limiter. Bouncing off the rev limiter therefore pauses the protection.
- The lambda sensor is giving a valid reading.

### Getting fuel back

After a cut, fuel stays off until load, TPS and RPM are all at or below the three **Then cut fuel until** values at the same moment. The driver has to lift off and let RPM fall. Checking starts again 2 seconds after the cut ends.

### Load

Load is the same value the fuel tables use, shown as **Fuel: Load**. It depends on the **Fuel strategy**:

| Fuel strategy | Load is |
| --- | --- |
| [Speed Density](/Fuel/Fuel-Algorithms/SD) | MAP in kPa |
| [Alpha-N](/Fuel/Fuel-Algorithms/AlphaN) | TPS in % |
| [MAF Air Charge](/Fuel/Fuel-Algorithms/MAF) | Cylinder filling in %, where 100 is a full cylinder at standard conditions |
| Lua | Whatever your script returns |

**Override AFR table load axis** doesn't change the load used here.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Enable lambda protection | - | Turns the protection on |
| Check above load | % | Only check at or above this load. With speed density, read it as kPa |
| and above TPS | % | Only check above this throttle position |
| and above RPM | RPM | Only check at or above this RPM |
| and after delay | s | How long lambda must be too lean before fuel is cut. Don't set it to 0: fuel is then cut whatever the lambda, even with the protection turned off |
| Load less than | % | Load must be at or below this for fuel to return. With speed density, read it as kPa |
| and TPS less than | % | Throttle position must be at or below this for fuel to return |
| and RPM less than | RPM | RPM must be at or below this for fuel to return |
| Lambda Difference Table | lambda | How far above the target lambda may go, by RPM and load. 0.10 allows 0.10 lambda leaner than the target |

### Load less than

Be careful with a low value here. Intake pressure rises again as an engine without fuel slows down. With speed density, load goes to about 100 when the engine stops, and with a MAF it reads 100.

If the engine stalls during a cut, stopping it doesn't clear the cut. It then won't restart until load falls below **Load less than** while cranking, or the ECU is restarted.

With speed density or a MAF, a value of 110 avoids this. Fuel then comes back based on TPS and RPM alone, and the driver still has to lift. With Alpha-N, load is TPS, so a low value is fine.

## Setup

1. Make sure the wideband reads correctly, and that the target lambda table is right for the fuel and the engine.
2. Fill in the axes and values of the **Lambda Difference Table** before you turn the protection on. With zeros in the table, anything leaner than the target counts as too lean. 0.10 is a reasonable start, with less in the cells where the engine makes the most power.
3. Set the **Check above** values so that only real load is checked, for example 60 kPa, 50% TPS and 2500 RPM with speed density.
4. Set **and after delay** to about 0.5 second. The exhaust takes time to reach the sensor, and opening the throttle quickly can give a short lean spike.
5. Set the restore values well below the check values, for example 20% TPS and 2000 RPM. Choose **Load less than** as described above. RPM must be above idle.
6. Turn on **Enable lambda protection**.

:::warning
This is a last line of defence. It needs the delay to pass before it cuts, and a lean engine at high boost can be damaged in that time. It doesn't replace a correct fuel map or enough fuel system capacity.
:::

## Checking it works

Log **Lambda 1**, **Fuel: target lambda**, **Fuel: Load** and **Fuel: Cut Code**, along with the protection's own channels:

| Channel | Meaning |
| --- | --- |
| lambdaCurrentlyGood | 1 when lambda is fine or isn't being checked, 0 when it is too lean |
| lambdaTimeSinceGood | Seconds since lambda was last good. It cuts when this passes the delay |
| lambdaMonitorCut | 1 while the protection is cutting fuel |

During a cut, **Fuel: Cut Code** reads 17 and TunerStudio shows **Fuel cut: Lambda Prot**.

In normal hard driving, **lambdaTimeSinceGood** should stay well below the delay. If it gets close, look for a lean spot or allow a little more in the table.

## If it fails

| Failure | What the ECU does |
| --- | --- |
| Lambda sensor failed, missing, or still warming up | Treated as good, so it never cuts. Each invalid reading also starts the delay again |
| TPS failed | Reads 0%, so nothing is checked and it never cuts |

A cut that has already started isn't cancelled by a failed lambda sensor. It still waits for the restore values.

With an analog wideband, the ECU takes whatever voltage the controller sends as a real reading. If the controller sends a rich or mid-scale voltage during a fault, there is no protection.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Never cuts, even when clearly lean | The check values are above where you drive, the lambda sensor isn't valid, or a rev limiter or other cut was active in the last 2 seconds |
| Cuts as soon as you go to full load | **Lambda Difference Table** left at 0 or too small, or the engine really is lean |
| Cuts just after you open the throttle | Delay too short, or not enough [acceleration enrichment](/Fuel/Acceleration/TPS-Based) |
| Cuts after a misfire | A misfire leaves oxygen in the exhaust, which the sensor reads as lean. Fix the misfire |
| Fuel doesn't come back after lifting off | One of the restore values isn't met. With speed density this is usually **Load less than** |
| Engine stalled during a cut and won't restart, code 17 | **Load less than** is below the load while cranking. Restart the ECU, then raise it |

## Related

- [Wideband](/Sensors-And-Gauges/Fuel-Sensors/Wideband)
- [Target Lambda](/Fuel/Fuel-Settings/AFR-setting)
- [Closed Loop Fuel Correction](/Fuel/Fuel-Settings/Closed-Loop-Fuel)
- [Injector Duty Cycle Cut](/Limits-And-Protections/Injector-Duty-Cut)
- [Clear Reason Codes](/Limits-And-Protections/Clear-Reason-Codes)
