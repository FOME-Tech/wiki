# Table Load Axis Overrides

The VE, target AFR and ignition tables normally share one load value, which comes from the fuel strategy. These settings let you put a different input on the load axis of one of them, for example throttle position for VE or MAP for ignition. Most engines don't need this. It's mainly for individual throttle bodies, big cams, and boosted engines running Alpha-N.

The settings are spread over three dialogs: **Fuel > Injection configuration**, **Ignition > Ignition settings** and **Idle > Idle settings**.

## How it works

The fuel strategy provides the default load, logged as **Fuel: Load**:

| Fuel strategy | Default load |
| --- | --- |
| Speed Density | MAP, in kPa |
| MAF Air Charge | Cylinder filling worked out from the MAF, in % |
| Alpha-N | TPS, in % |

An override only changes which row of the table is read. It doesn't change how airmass is calculated:

- **Speed density with VE on TPS** still multiplies by MAP and corrects for charge temperature. The VE table is just looked up by throttle position, so you still need a usable MAP signal.
- **Alpha-N with VE on MAP** still assumes atmospheric pressure in the manifold, so the VE values have to include the whole effect of manifold pressure.

Each override also affects other tables that share its load value:

| Setting | Tables it changes |
| --- | --- |
| Override VE table load axis | VE table. Also the idle VE table and VE blend tables, unless they have their own override. No effect with the MAF strategy, which doesn't use the VE table, and no effect on blends applied to the MAF trim |
| Override AFR table load axis | Target lambda/AFR table and the [staged injection](/Fuel/Injectors/Injector-configuration#staged-injection) table |
| Override ignition table load axis | Ignition advance, trailing spark, ignition IAT correction, ignition cylinder trims, knock gain and maximum knock retard. Also ignition blend tables, unless they have their own override. **Ign: Load** shows the value in use |
| Override Idle VE table load axis | Idle VE table only |

Everything else that uses fuel load, such as cylinder fuel trims, injection phase, closed loop fuel regions and lambda protection, stays on **Fuel: Load**.

## Settings

| Setting | Where | Options |
| --- | --- | --- |
| Override VE table load axis | **Fuel > Injection configuration** | None, MAP, TPS |
| Override AFR table load axis | **Fuel > Injection configuration** | None, MAP, TPS, Acc Pedal, Cyl Filling % |
| Override ignition table load axis | **Ignition > Ignition settings** | None, MAP, TPS, Acc Pedal, Cyl Filling % |
| Override Idle VE table load axis | **Idle > Idle settings**, shown when **Use idle VE table** is on | None, MAP, TPS |

| Option | Load axis becomes |
| --- | --- |
| None | The default load. For the idle VE table, whatever the main VE table uses |
| MAP | Manifold pressure, in kPa |
| TPS | Throttle position, in %. With an electronic throttle this is the throttle plate, not the pedal |
| Acc Pedal | Accelerator pedal position, in % |
| Cyl Filling % | Airmass per cylinder as a percentage of a cylinder filled at 101.3 kPa and 20 °C. Logged as **Air: Normalized cyl filling** |

### Blend tables, boost and VVT

Each VE and ignition blend table has its own **Y axis override (set Zero for no override)**, with a longer list of inputs. **Zero** means the blend uses the same load as the table it adjusts, including any override above. For a blend applied to **MAF (trim table)**, that is the MAF Trim load axis (cylinder filling in %), and the VE override doesn't apply. [Boost control](/Air-Path/Boost-Control) blends and [VVT](/Air-Path/VVT) targets have similar settings.

## When to use it

| Situation | Consider |
| --- | --- |
| Individual throttle bodies or big cams on speed density, where MAP barely changes over much of the throttle range | VE on TPS |
| Alpha-N on a boosted engine | AFR target and ignition on MAP, so mixture and timing follow boost. Fuel still needs to follow boost too, see [Alpha-N](/Fuel/Fuel-Algorithms/AlphaN) |
| Alpha-N with an unsteady idle, because TPS doesn't change when the idle valve or A/C does | Idle VE on MAP |
| Mixture or timing should follow how much air is really in the cylinder, for example with large VVT movement | AFR target or ignition on Cyl Filling % |

With speed density, leave the overrides on **None** rather than **MAP**. MAP is already the default load, and only **None** falls back to the MAP estimate table if the sensor fails.

## Setup

:::warning
Changing an override doesn't convert the table. The old axis numbers stay, but now mean something else: a row for 100 kPa becomes a row for 100% throttle. Never run the engine between changing the override and rescaling the table.
:::

1. Save a copy of your tune, and do the next steps with the engine off.
2. Change the override.
3. Change the load axis of the table to suit the new input, for example 0 to 100 for TPS. Do the same for every other table listed for that setting above.
4. Refill the cells for the new axis, then retune.

## Checking it works

Open the table and check that the cursor moves with the input you chose. In logs, **veTableYAxis**, **idleVeTableYAxis**, **afrTableYAxis** and **Ign: Load** show the load value each table is using.

## If it fails

If the sensor on an overridden axis fails, or isn't fitted, the ECU reads the table at a fixed load:

| Override | MAP failed | TPS failed | Pedal failed |
| --- | --- | --- | --- |
| AFR table | 200 kPa | 100% | 100% |
| Ignition table | 200 kPa | 100% | 100% |
| VE and idle VE tables | 0 kPa | 0% | - |

For the AFR and ignition tables this picks a high load row, which is normally rich and retarded. The VE tables do the opposite and read the lowest row, which usually holds the lowest VE, so the engine is likely to run lean or stall. Blend tables with their own Y axis override are also read at 0.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Runs badly right after changing an override | Table axis not rescaled, or another table sharing the override was missed |
| AFR or ignition cursor stuck at 100% or 200 kPa | The chosen sensor is missing or has failed, for example **Acc Pedal** with a cable throttle |
| VE cursor stuck at 0 | As above, for MAP or TPS |
| VE override does nothing | MAF strategy, which doesn't use the VE table |
| Staged injection comes in at the wrong point | Its load axis follows the AFR override |

## Related

- [Target Lambda and AFR Tables](/Fuel/Fuel-Settings/AFR-setting)
- [Speed Density](/Fuel/Fuel-Algorithms/SD)
- [Alpha-N](/Fuel/Fuel-Algorithms/AlphaN)
- [Idle VE Table](/Idle-Control/Idle-VE-Table)
- [Ignition Advance Table](/Ignition/Ignition-Settings/Ignition-Advance-Table)
