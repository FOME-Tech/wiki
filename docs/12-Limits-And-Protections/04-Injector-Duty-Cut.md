# Injector Duty Cycle Cut

Injector duty is the share of the engine cycle that each injector spends open. Near 100% the injector can't deliver any more fuel, and the engine goes lean. This protection cuts fuel when duty is too high, instead of letting the engine run lean under load.

Settings are under **Base Engine > Limits and protection > Injector duty cycle cut**.

## How it works

Fuel is cut when either of these happens:

- Duty goes above **Instantaneous injector duty cycle limit**, even for a moment.
- Duty stays above **Sustained injector duty cycle limit** for longer than **Sustained injector duty cycle delay**. If duty drops back to the limit or below, the delay starts again.

Once it trips, fuel stays off until duty is below 20%. During the cut the ECU keeps calculating the duty it would be using, so the driver has to lift off the throttle to get fuel back. This stops the engine from surging in and out of the cut at full load. The 20% is fixed.

The check uses the duty of the primary injectors, dead time included. With staged injection, the second stage isn't checked.

Only fuel is cut, never spark. The protection is always active and has no off switch, but the limits can be set high enough that they never trip.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Instantaneous injector duty cycle limit | % | Cut as soon as duty goes above this. 50 to 200 |
| Sustained injector duty cycle limit | % | Cut when duty stays above this for the delay. 50 to 120 |
| Sustained injector duty cycle delay | sec | How long duty may stay above the sustained limit. Don't set it to 0, see below |

:::warning
With a delay of 0, fuel is cut all the time and the engine won't run.
:::

Keep the instantaneous limit above the sustained limit. Otherwise it always trips first and the delay does nothing.

## Setup

1. Set the sustained limit to 85 to 90%. Most injectors shouldn't run above that for long, as they become unpredictable when they barely have time to close.
2. Set the sustained delay to 0.5 to 1 second.
3. Set the instantaneous limit 10 to 20 points above the sustained limit. Acceleration enrichment can raise duty for a moment when the throttle opens, and a limit set too close cuts fuel until the driver lifts.
4. Log a full-load pull to the rev limiter and check that peak duty stays below the sustained limit. If it doesn't, the injectors are too small for the engine, or fuel pressure is too low. Fix that instead of raising the limits.

## Checking it works

Log **Fuel: injector duty cycle** and **Fuel: Cut Code**. During a cut, the code reads 10 and TunerStudio shows **Fuel cut: max injector duty**. The ECU also raises warning code 9013, and the FOME console prints the duty.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Cuts at high RPM and full load, and won't come back until you lift | Injectors at their limit. Check duty in the log, then injector size, fuel pressure and the VE table |
| Cuts when the throttle opens quickly | Instantaneous limit too low, or too much [acceleration enrichment](/Fuel/Acceleration/TPS-Based) |
| Code 10 all the time, engine won't start | **Sustained injector duty cycle delay** is 0 |
| Duty reads much higher than expected | Wrong injector flow or fuel pressure in the [injector configuration](/Fuel/Injectors/Injector-configuration) |

## Related

- [Injector Configuration](/Fuel/Injectors/Injector-configuration)
- [Lambda Protection](/Limits-And-Protections/Lambda-Protection)
- [Clear Reason Codes](/Limits-And-Protections/Clear-Reason-Codes)
