# Flex Fuel

With a [flex fuel sensor](/Sensors-And-Gauges/Fuel-Sensors/Flex-Fuel-Sensor) fitted, FOME adjusts the fuelling for the ethanol content of the fuel, so you can run any blend from petrol to E100 on one tune. Most of the correction is automatic. Blend tables handle what's left, and let you add timing or boost for ethanol.

Set up the sensor first. The fuel settings are under **Fuel > Injection configuration**, in the **Fuel characteristics** section. The blend tables are under **Fuel > VE blend tables** and **Ignition > Ignition blend tables**.

## How it works

### Stoichiometric ratio

Ethanol needs much more fuel for the same air: about 50% more by mass on E85 than on petrol. FOME handles this by changing the stoichiometric ratio with ethanol content. **Stoichiometric ratio** is the value at 0% ethanol, **E100 stoichiometric ratio** is the value at 100%, and the ECU interpolates in a straight line between them. With 14.7 and 9.0, E85 works out at about 9.9.

The target lambda doesn't change with ethanol content. The ECU multiplies it by the stoichiometric ratio to get the target AFR, then works out the fuel mass from that.

### VE blends

The stoichiometric ratio corrects for chemistry only. The engine may still need a few percent more or less fuel on ethanol, for example because it cools the intake charge more, or because the injectors flow it differently (FOME uses the same injector flow for every blend). A VE blend corrects for this.

Each blend has two parts:

- A **blend table**, 8x8 against RPM and load, holding the correction at full ethanol, in %.
- A **bias curve**, which sets how much of the table to apply at each ethanol content.

The two are multiplied together, and the result scales VE. A table value of 10 with a bias of 50% gives 5%, which multiplies VE by 1.05. It doesn't add 5 to the VE value. VE blends apply to the idle VE table too, if you use one. With a MAF fuel strategy they multiply the [MAF trim](/Fuel/Fuel-Algorithms/MAF#ve-blend-tables) instead, if **Apply to table** is **MAF (trim table)**.

### Ignition blends

Ignition blends work the same way, but the result is added to the timing in degrees. A table value of 10 with a bias of 50% adds 5°. Negative values retard.

The [idle ignition table](/Idle-Control/Idle-Ignition-Table), if used, replaces the blended timing at idle, so ignition blends have no effect there.

### Cranking and priming

Ethanol needs much more fuel for a cold start. **Use Flex Fuel cranking table** adds a second cranking fuel curve for E85, described in [Cranking Fuel](/Cranking-Control/Cranking-Fuel). It matters most with **Fuel Source For Cranking** set to **Fixed**. That base fuel mass isn't adjusted for ethanol, so the E85 curve has to cover the whole difference.

The [priming pulse](/Cranking-Control/Cranking-Fuel/Priming-Pulse) isn't adjusted for ethanol either.

### Other uses

**Ethanol (Flex) %** can also be a [boost control](/Air-Path/Boost-Control) blend parameter, or an axis for the [boost cut](/Limits-And-Protections/Boost-Cut) and rev limit tables.

## Settings

### Fuel characteristics

| Setting | Units | Description |
| --- | --- | --- |
| Stoichiometric ratio | :1 | Ratio for fuel with no ethanol, 14.7 for petrol. With a flex sensor, don't enter the value for E10 here, because the ECU already corrects for the 10% |
| E100 stoichiometric ratio | :1 | Ratio for pure ethanol, 9.0. Use this value even if you never go past E85 |
| Failed flex sensor ethanol content | % | Ethanol content to assume when the sensor isn't working and there is no saved reading (see [If it fails](/Sensors-And-Gauges/Fuel-Sensors/Flex-Fuel-Sensor#if-it-fails)) |

The last two are only available once a flex fuel sensor input is set.

### Blend bias

There are four VE blends and four ignition blends. Each has a bias page (**VE blend 1 bias**, **Ignition blend 1 bias**) and a table page (**VE blend table 1**, **Ignition blend table 1**). The table page is only available once **Blend parameter** is set.

| Setting | Units | Description |
| --- | --- | --- |
| Apply to table | - | VE blends only. Which fuel model the blend applies to: **Speed density (MAP)**, **Alpha-N** or **MAF (trim table)**. It must match the one you run, or the blend does nothing |
| Blend parameter | - | Set to **Ethanol (Flex) %**. **Zero** turns the blend off |
| Y axis override (set Zero for no override) | - | Leave at **Zero** to use the same load axis as the main table |
| Bias curve | % | Share of the blend table to apply, at up to eight ethanol contents. Beyond the ends, the end values are used |

## Setup

Work in lambda, not AFR. Stoichiometric is always lambda 1.0, whatever the fuel, while the AFR for the same mixture changes with every blend.

1. Set **Stoichiometric ratio** to 14.7 and **E100 stoichiometric ratio** to 9.0.
2. Tune the main VE and ignition tables on petrol, or the lowest blend you'll use. Note the ethanol content on the gauge.
3. In **VE blend 1 bias**, check **Apply to table**, set **Blend parameter** to **Ethanol (Flex) %**, and make a straight line: 0% bias at the ethanol content from step 2, and 100% bias at the highest you'll run.
4. In **VE blend table 1**, set the RPM and load axes to cover the same range as the main VE table, and set every cell to 0.
5. Fill up with your highest ethanol blend, and drive gently until the reading settles. If it isn't what you expected, move the 100% point of the bias curve to the actual reading.
6. Log lambda against **Fuel: target lambda**, starting at light load. If lambda tracks the target, the VE blend isn't needed. If it runs 5% lean everywhere (1.05 with a target of 1.0), add about 5 to every cell. If the error is only in some areas, change only those cells. Leave the main VE table alone, and don't run VE autotune on it, or you'll undo your petrol tune.
7. Set up **Ignition blend 1 bias** with the same bias curve, and set **Ignition blend table 1** to the timing to add at full ethanol. Start with 2 to 4° in the high load cells, then work up in small steps on a dyno, ideally with knock detection. Heavily boosted engines can end up with 10° or more, but don't start there.
8. Run some blends in between. The real relationship isn't quite linear, so adjust the bias curve where lambda drifts off target. Check for knock as the ethanol content drops, and lower the ignition bias at that blend if you find any.
9. If cold starts get worse with ethanol, set up the E85 [cranking curve](/Cranking-Control/Cranking-Fuel).

:::warning

Always tune the main ignition table for petrol and use the blend to add timing for ethanol, never the other way round. If the flex sensor fails, the blends turn off and the engine runs on the main tables alone. With the tables the other way round, that could mean ethanol timing on petrol.

:::

:::warning

Ethanol needs a lot more from the injectors and fuel pump. If the mixture only goes lean at high load, check fuel pressure and injector duty cycle before adding fuel in the blend table. Adding VE hides a pump or injector that has run out of flow, and doesn't fix it. [Injector Duty Cut](/Limits-And-Protections/Injector-Duty-Cut) protects against the injectors running out.

:::

## Checking it works

| Channel | What to expect |
| --- | --- |
| Flex Ethanol % | Ethanol content from the sensor |
| Fuel: Stoich ratio | Falls from 14.7 towards 9.0 as ethanol content rises. This is the value the ECU is using, so if the sensor has failed it shows the saved ethanol content's ratio |
| veBlendBias 1, veBlendOutput 1 | Bias, and the resulting VE change in % |
| ignBlendBias 1, ignBlendOutput 1 | Bias, and the resulting timing change in degrees |

The numbers on the blend channels match the blend number. Lambda should stay on target, and closed loop fuel correction should stay about the same, on every blend.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Lambda is off by about the same amount on every blend | The main VE table or injector settings, not flex fuel |
| Right on petrol, steadily further off as ethanol rises | **E100 stoichiometric ratio** wrong, or the VE blend needs tuning |
| Right at both ends, off in the middle | Bias curve needs adjusting between them |
| Right at light load on ethanol, lean at high load | Fuel pump or injectors out of flow |
| **veBlendOutput 1** stays at 0 | **Blend parameter** is **Zero**, **Apply to table** doesn't match your fuel strategy, the table is all 0, or the flex sensor has failed |
| **Air/Fuel Ratio** reads far lower on ethanol but the engine runs well | Normal. It's scaled for the fuel in use. Use lambda instead |
| Lambda off target and timing back to the petrol values, on ethanol | Flex sensor has failed, so the blends are off |

## Related

- [Flex Fuel Sensor](/Sensors-And-Gauges/Fuel-Sensors/Flex-Fuel-Sensor)
- [Injector Configuration](/Fuel/Injectors/Injector-configuration)
- [Cranking Fuel](/Cranking-Control/Cranking-Fuel)
- [Multi-Dimensional Mapping](/Fundamentals-Of-Tuning/Multi-Dimensional-Mapping)
- [AFR](/Fundamentals-Of-Tuning/AFR)
- [Knock](/Fundamentals-Of-Tuning/Knock)
