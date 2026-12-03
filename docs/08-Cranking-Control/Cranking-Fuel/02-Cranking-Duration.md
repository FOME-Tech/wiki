# Cranking Fuel Duration Multiplier

The cranking duration multiplier adds extra fuel for the first few engine cycles of cranking. The first intake strokes draw fuel into dry, cold ports and cylinders, and some of it goes into wetting them rather than burning. Extra fuel at the start helps the engine catch sooner, and tapering it off stops the engine flooding if it keeps cranking.

The curve is under **Cranking > Fuel duration multiplier**, titled "Cranking Duration Multiplier".

## How it works

While the engine is cranking, the base cranking fuel is multiplied by the value of this curve at the current engine cycle count, along with the CLT and TPS multipliers (see [Cranking Fuel](/Cranking-Control/Cranking-Fuel)).

The count is 1 at the first trigger sync after the engine starts turning, and goes up by one every engine cycle: two crank revolutions on a four-stroke engine. It goes back to zero whenever the engine stops, so every attempt to start begins at cycle 1 again. Between points the value is interpolated, and after the last point the last value is used for as long as cranking goes on.

With **Start fuel on first motion** on, the first cycle's fuel is injected as soon as the engine starts to turn, before trigger sync. The normal cranking injections then use the value one cycle further on: cycle 2's value during cycle 1, and so on.

The same engine cycle count sets the [cranking idle air](/Cranking-Control/Cranking-IAC) taper, but that taper isn't shifted by **Start fuel on first motion**.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Engine Cycle | counter | Engine cycles since cranking began, counting from 1 |
| Multiplier | ratio | Cranking fuel multiplier at each cycle |

The curve has eight points. Keep the cycle numbers in ascending order.

## Setup

1. Set the cycle points to 1, 2, 3 and so on, so each point is one engine cycle.
2. Start with around 2 for cycle 1, a little above 1 for cycle 2, and 1 from cycle 3 onwards.
3. Tune **Base fuel mass** and the CLT multiplier first. Then adjust this curve if the engine is slow to fire on the first cycles, or floods when it cranks for a long time.
4. If you turn on **Start fuel on first motion**, check the starts again: the first cycle's value now goes in as the first motion pulse.

## Checking it works

Log a start and watch **Fuel: cranking duration mult**. It should start at the cycle 1 value (or cycle 2 with **Start fuel on first motion**) and step down to your final value as cranking goes on. **Fuel: Cranking cycle mass** shows the resulting fuel.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Fires on the second or third attempt, but not the first | Too little fuel on the first cycles. Fuel left from the earlier attempts is making up the difference |
| Long cranks get harder to start as they go on, plugs wet | Final value too high. Bring the later cycles down to 1 or below |
| Multiplier doesn't change during cranking | Cycle points not set to 1, 2, 3..., or every point set to the same value |

## Related

- [Cranking Fuel](/Cranking-Control/Cranking-Fuel)
- [Cranking Fuel CLT Multiplier](/Cranking-Control/Cranking-Fuel/Cranking-Fuel-CLT)
- [Cranking Idle Air Control](/Cranking-Control/Cranking-IAC)
