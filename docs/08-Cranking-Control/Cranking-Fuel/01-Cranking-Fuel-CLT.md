# Cranking Fuel CLT Multiplier

The cranking fuel CLT multiplier adds fuel when the engine is cold and takes it away when the engine is warm. A cold engine can't vaporise fuel as well as a warm one, because the ports and cylinder walls are at ambient temperature, so much of the fuel stays liquid and doesn't burn. As the engine warms up, more of the fuel vaporises and mixes with the air, and less is needed.

The curve is under **Cranking > Fuel CLT multiplier**, titled "Cranking Coolant Temperature Multiplier". With flex fuel, a second curve is under **Cranking > Fuel CLT multiplier (Flex Fuel E85)**.

## How it works

While the engine is cranking, the base cranking fuel is multiplied by the value of this curve at the current coolant temperature, along with the duration and TPS multipliers (see [Cranking Fuel](/Cranking-Control/Cranking-Fuel)). Between points the value is interpolated, and beyond the ends of the curve the end values are used.

This curve is only used while cranking. Once the engine is running, the [CLT Multiplier](/Fuel/Fuel-Settings/CLT-Multiplier) for warm-up takes over.

### Flex fuel

Ethanol vaporises much less readily than petrol when cold, so it needs a much larger multiplier. With **Use Flex Fuel cranking table** on (under **Cranking > Cranking settings > Advanced**, shown when a flex fuel sensor input is set), FOME blends between the two curves by ethanol content: the normal curve at 0% ethanol, the E85 curve at 85% and above, and in proportion between. If the flex sensor isn't reading, FOME uses its last good reading, or **Failed flex sensor ethanol content** if it has none stored (see [Flex Fuel](/Fuel/Fuel-Settings/Flex-Fuel)).

The two curves share the same temperature points, so changing a temperature on one changes it on the other.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Coolant | C | Temperature points |
| Multiplier | ratio | Cranking fuel multiplier at each temperature |

## Setup

1. Start with around 1 at normal operating temperature, rising as temperature falls. Two to three times the warm value at -20 °C is a typical shape for petrol.
2. Tune **Base fuel mass** on the [Cranking Fuel](/Cranking-Control/Cranking-Fuel) page for a warm start first, so the warm end of this curve stays near 1.
3. Tune the colder points as the weather lets you. A start after the engine has sat overnight is the only real test of a cold point.
4. With flex fuel, tune the normal curve on petrol (or your lowest ethanol blend) and the E85 curve on E85.

## Checking it works

Log a start and watch **Fuel: cranking CLT mult** against **CLT**. It should match the curve at the coolant temperature during cranking. **Fuel: Cranking cycle mass** shows the resulting fuel.

## If it fails

If the coolant sensor has failed, the multiplier uses the curve's value at 20 °C. A cold engine may then be hard to start.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Starts well warm, but slow to catch cold | Multiplier too low at cold temperatures |
| Cold starts with wet plugs or a fuel smell, or that need flood clear | Multiplier too high at cold temperatures |
| Flex fuel starts get worse as ethanol content rises | E85 curve too low |
| E85 curve isn't in the menu | **Use Flex Fuel cranking table** is off, or no flex sensor input is set |

## Related

- [Cranking Fuel](/Cranking-Control/Cranking-Fuel)
- [Cranking Fuel Duration Multiplier](/Cranking-Control/Cranking-Fuel/Cranking-Duration)
- [CLT Multiplier](/Fuel/Fuel-Settings/CLT-Multiplier)
- [Flex Fuel](/Fuel/Fuel-Settings/Flex-Fuel)
- [Coolant Temperature](/Sensors-And-Gauges/Temperature-Sensors/CLT)
