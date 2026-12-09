# Wall Wetting

With port injection, part of every injection lands on the port walls and the back of the intake valve instead of going straight into the cylinder. That fuel film then evaporates into later intake strokes. In steady running the film doesn't change, so as much fuel leaves it as lands on it. When the load changes, the film grows or shrinks, and the cylinders get less or more fuel than was injected: lean on a tip-in, rich after a lift-off. Wall wetting compensation models the film and corrects each injection for it. See [Acceleration Compensation](/Fundamentals-Of-Tuning/Acceleration-Compensation) for the background, and [TPS Based](/Fuel/Acceleration/TPS-Based) for the simpler alternative.

Settings are in the **Wall Wetting (alpha version)** panel of **Fuel > Acceleration enrichment**, plus **Fuel > Wall wetting AE > Evap time** and **Impact fraction** when the model type is **Advanced (tables)**.

## How it works

The model describes the film with two numbers:

- **Beta**, the impact fraction: the share of each injection that lands on the wall, from 0 to 1.
- **Tau**, the evaporation time constant, in seconds: how quickly the film evaporates. A larger tau means the film holds on to its fuel for longer.

For each injection, the ECU works out how much fuel will come off the film and how much of this injection will stick to it, and injects whatever gets the desired fuel into the cylinder. It then updates its estimate of the film. In steady running this changes nothing. When the desired fuel rises, it injects extra to build the film up. When it falls, it injects less, because the film is giving fuel back. It never injects less than zero.

- The model is off while cranking, below 100 RPM, and whenever tau is below 0.01 s or beta below 0.01. A 0 in either turns it off.
- The film estimate is emptied when the engine stops. So when the engine starts running, the model adds extra fuel to the first injections to build the film, on top of [After-Start Enrichment](/Cranking-Control/Cranking-Fuel/After-Start-Enrichment). Then, as manifold pressure falls after the start, it gives some of that back.
- At very low RPM, beta is limited so that the model stays stable.

### Basic and advanced models

**Wall fueling model type** chooses where tau and beta come from:

- **Basic (constants)**: tau is **evaporation time constant / tau**, and beta is **added to wall coef / beta**, whatever the conditions.
- **Advanced (tables)**: tau is the **Evap time vs. CLT** value multiplied by the **Evap time vs. MAP** multiplier, and beta is the **Impact fraction vs. CLT** value multiplied by the **Impact fraction vs. MAP** multiplier, limited to 0 to 1. The MAP multipliers are only used if a MAP sensor is set up.

A cold engine has more fuel on the walls, and it evaporates more slowly, so both CLT curves normally rise as temperature falls. Fuel evaporates more readily at low manifold pressure, so both MAP multipliers are normally lower at low MAP, rising to around 1 at high load.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Wall fueling model type | - | **Basic (constants)** or **Advanced (tables)** |
| evaporation time constant / tau | Seconds | Tau, in the basic model |
| added to wall coef / beta | Fraction | Beta, in the basic model. 0 turns wall wetting off |
| Evap time vs. CLT | seconds vs C | Tau by coolant temperature, in the advanced model |
| Evap time vs. MAP | mult vs kPa | Multiplier on tau by MAP |
| Impact fraction vs. CLT | fraction vs C | Beta by coolant temperature, in the advanced model |
| Impact fraction vs. MAP | mult vs kPa | Multiplier on beta by MAP |

The two CLT curves share their temperature points, and the two MAP curves share their pressure points.

## Setup

1. Get the steady-state fuelling right first, so lambda is on target at steady speed and load.
2. If you're on MAF fuelling, set **MAF filter parameter** from a measurement first (see [Intake manifold filter](/Sensors-And-Gauges/General-Sensors/MAF#intake-manifold-filter)). A wrong value causes its own tip-in and lift-off errors, which you'd otherwise end up tuning into the wall model.
3. Turn [TPS based acceleration enrichment](/Fuel/Acceleration/TPS-Based) off, or make it small, while you tune, so that only the wall model is correcting.
4. With the engine fully warm, choose **Basic (constants)** and start with modest values, for example a tau of a few tenths of a second and a beta of 0.2 to 0.3.
5. Log **Lambda 1**, **Fuel: target lambda**, **MAP**, **RPM**, **TPS**, **Fuel: Wall amount** and **Fuel: Wall correction** at the fastest log rate. In gear at a steady RPM, make tip-ins and lift-offs, holding the new throttle for a few seconds each time. Repeat each one a few times.
6. Read lambda allowing for the sensor's delay: a wideband shows the result of an injection a few tenths of a second later. Adjust one value at a time, using the table below.
7. When it's right warm, switch to **Advanced (tables)**. Set the CLT curves to your warm values at operating temperature, rising towards cold, and set the MAP multipliers to 1. Tune the colder points from tip-ins while the engine warms up, as the weather allows.
8. Bring back TPS based enrichment only if very fast throttle snaps still need it.

| Lambda during the transient | Change |
| --- | --- |
| Lean on tip-in and rich after lift-off | Raise beta |
| Rich on tip-in and lean after lift-off | Lower beta |
| Right at first, then a lean tail after tip-in, or a rich tail after lift-off | Raise tau |
| Right at first, then a rich tail after tip-in, or a lean tail after lift-off | Lower tau |

## Checking it works

- **Fuel: Wall amount** is the modelled film, in mg, for one cylinder. The **AE: wall amount** gauge shows the same. It should rise with load and settle when the load is steady.
- **Fuel: Wall correction** is the fuel the model added (positive) or removed (negative) on that cylinder's latest injection, in mg. It should sit at 0 in steady running, jump positive on a tip-in and negative on a lift-off, and die away over about tau.

With the model right, lambda stays close to target through tip-ins and lift-offs, without a lean spike followed by a rich one, or the other way round.

## If it fails

- **Coolant sensor failed:** the advanced model uses its 90 °C values.
- **MAP sensor failed:** the advanced model's MAP multipliers are read at 60 kPa.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Lean stumble or stall a second or so after a lift-off or a blip, with **Fuel: Wall correction** strongly negative for a long time | Tau too long, or beta too high, at that temperature |
| Very rich for the first moments after a start, once wall wetting is on | The model starts with an empty film and adds fuel to build it. Reduce the first columns of after-start enrichment |
| Lean a second or two after a start, as the start flare dies away | The model is giving fuel back as manifold pressure falls. Check after-start enrichment for that time |
| **Fuel: Wall correction** always 0 | Tau or beta below 0.01 at the current conditions, or the engine is cranking |

## Related

- [Acceleration Compensation](/Fundamentals-Of-Tuning/Acceleration-Compensation)
- [TPS Based](/Fuel/Acceleration/TPS-Based)
- [After-Start Enrichment](/Cranking-Control/Cranking-Fuel/After-Start-Enrichment)
- [Mass Air Flow Meter](/Sensors-And-Gauges/General-Sensors/MAF)
