# Target Lambda and AFR Tables

The target table sets the mixture the engine should run at each RPM and load. The ECU uses it to turn the calculated airmass into a fuel mass, so every fuel strategy needs it. For what lambda and AFR mean, and why each part of the table wants a different mixture, see [Air Fuel Ratio](/Fundamentals-Of-Tuning/AFR).

The table is under **Fuel > Target lambda**, and again under **Fuel > Target Gas-Scale AFR**. They are two views of the same table, so use whichever scale you prefer.

## How it works

Fuel is worked out from the airmass, the target lambda and your fuel's stoichiometric ratio:

`fuel mass = airmass ÷ (target lambda × stoichiometric ratio)`

The target is part of the fuel calculation, not just something for closed loop correction to aim at. With a correct VE table, moving a cell from 0.90 to 0.85 adds about 6% fuel and the measured lambda follows, without touching VE.

### Lambda or gas-scale AFR

**Target Gas-Scale AFR** shows the same values multiplied by 14.7, whatever fuel you run. Editing either view changes the other. A cell of 1.00 lambda always shows as 14.7, even on E85, and it always means stoichiometric.

The **Fuel: target AFR** gauge is different. It uses the real stoichiometric ratio, so on E85 it reads about 9.9 when the table says 14.7. Compare lambda with lambda to avoid confusion, especially with [flex fuel](/Fuel/Fuel-Settings/Flex-Fuel).

### What else uses the target

| Feature | How it uses the target |
| --- | --- |
| [Closed loop fuel correction](/Fuel/Fuel-Settings/Closed-Loop-Fuel) | Trims fuel until the measured lambda matches the target |
| [Lambda protection](/Limits-And-Protections/Lambda-Protection) | Its lean limit is the target plus the value from its own difference table, so changing the target moves the limit too |
| TunerStudio VE Analyze | Set up to compare **Lambda 1** with this table when it suggests VE changes |
| [Cranking fuel](/Cranking-Control/Cranking-Fuel) | Only uses the target when **Fuel Source For Cranking** is **Fuel Map** |

Warm-up, after-start and acceleration enrichment are added on top of the target, so expect the engine to run richer than the table while they are active.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| RPM axis | RPM | 16 points. Must be in ascending order, or the ECU raises a configuration error |
| Load axis | load | 16 points, also ascending. MAP in kPa with speed density, TPS in % with Alpha-N, cylinder filling in % with MAF |
| Target | lambda or AFR | Target mixture. Stored in steps of 0.1 on the AFR scale (about 0.007 lambda), so a value you type may be rounded slightly |
| Stoichiometric ratio | :1 | In **Fuel > Injection configuration**. Must match your fuel, or every target comes out wrong by the same percentage |

Between points the ECU interpolates. Outside the axes it uses the nearest edge of the table.

**Override AFR table load axis** can put something else on the load axis. See [Table Load Axis Overrides](/Fuel/Fuel-Settings/Override-Table-Axis).

## Setup

1. Set **Stoichiometric ratio** for your fuel.
2. Set the RPM and load axes to cover everything the engine will see, including peak boost.
3. Fill in the targets. These are cautious starting points for gasoline:

   | Operating area | Lambda | Gas-scale AFR |
   | --- | --- | --- |
   | Idle and cruise | 1.00 | 14.7 |
   | Full throttle, naturally aspirated | 0.90 | 13.2 |
   | Around 100 kPa on a boosted engine | 0.95 | 14.0 |
   | 200 kPa | 0.78 to 0.82 | 11.5 to 12.1 |
   | 300 kPa | 0.76 to 0.80 | 11.2 to 11.8 |

4. Interpolate between those areas so there are no steps. Fill areas the engine never reaches with the nearest sensible value.
5. Tune the VE table (or MAF) until measured lambda matches the target.
6. Then refine the targets, for example up to 1.05 at cruise for economy.

:::warning
Don't run lean targets at high load. Look up what has worked on similar engines, and treat the numbers above as a place to start, not a finished tune.
:::

:::tip
With TPS on the load axis, remember that at low RPM a part-open throttle already gives nearly full load. Richen the lower TPS rows at low RPM as well, not just the top row.
:::

Don't adjust the target to fix a mixture error. If measured lambda is off target, the airmass or injector settings are wrong. Changing the target to compensate hides that, and gives closed loop correction and lambda protection the wrong number to work from.

## Checking it works

Compare **Fuel: target lambda** with **Lambda 1** at a steady speed, with the engine warm. Other useful channels:

- **Fuel: target AFR** and **Air/Fuel Ratio**: the target and the measured mixture, both on your fuel's real AFR scale.
- **Fuel: Stoich ratio**: the stoichiometric ratio in use.
- **afrTableYAxis**: the load value used to look up the table.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| **Fuel: target AFR** doesn't match the gas-scale table | Normal when the fuel's stoichiometric ratio isn't 14.7. Compare lambda instead |
| Measured lambda off by the same percentage everywhere | **Stoichiometric ratio** or injector flow wrong |
| Richer than target after a cold start | Warm-up and after-start enrichment. Normal |
| Table cursor stuck on one load row | The load axis override is set to a sensor that is missing or has failed |

## Related

- [Air Fuel Ratio](/Fundamentals-Of-Tuning/AFR)
- [Closed Loop Fuel Correction](/Fuel/Fuel-Settings/Closed-Loop-Fuel)
- [Table Load Axis Overrides](/Fuel/Fuel-Settings/Override-Table-Axis)
- [Flex Fuel](/Fuel/Fuel-Settings/Flex-Fuel)
- [Injector Configuration](/Fuel/Injectors/Injector-configuration)
