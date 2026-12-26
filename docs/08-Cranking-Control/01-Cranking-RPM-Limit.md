# Cranking RPM Limit

The **Cranking RPM limit** is the speed at which the ECU decides the engine has started. Below it the engine is cranking, with its own fuel, ignition and idle settings, and above it the engine is running. Several other functions switch at the same speed.

The setting is at the top of **Cranking > Cranking settings**.

## How it works

The engine counts as cranking from the first RPM reading until RPM reaches the limit. From then on it counts as running until it stops, even if RPM falls back below the limit.

| | Cranking | Running |
| --- | --- | --- |
| Fuel | [Cranking Fuel](/Cranking-Control/Cranking-Fuel), in the cranking injection mode | Running fuel, with [After-Start Enrichment](/Cranking-Control/Cranking-Fuel/After-Start-Enrichment) timed from this point |
| Ignition timing and dwell | [Cranking Ignition](/Cranking-Control/Adv-Cranking) | Running tables |
| Idle air | [Cranking Idle Air Control](/Cranking-Control/Cranking-IAC) | Idle control |
| Start/stop button starter output | Stays engaged, up to **Start cranking maximum time** | Released |

In **Fixed (auto taper)** cranking timing mode, the limit also shapes the advance: the fixed angle is held up to half the limit, then blends to the running advance at the limit. Changing the limit moves both points.

### Functions that follow RPM directly

These compare the present RPM with the limit, so they switch back if a running engine drops below it:

| Function | Behaviour |
| --- | --- |
| **Starter Disable** output (under **Base Engine > Outputs**) | On below the limit, including with the engine stopped. Off at or above it. Wire the relay so that the starter can only operate while the output is on |
| [Alternator control](/Air-Path/Smart-Alternator) | Only drives the alternator above the limit |
| Trigger [fault codes](/Limits-And-Protections/Fault-Codes) | A running engine below the limit isn't checked, so a stall doesn't set a code |
| [VTwin by MAP](/Base-Engine/Trigger/Cam-Sync) phase detection | Only runs below the limit |

The RPM gauge also uses the limit as its low warning level.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Cranking RPM limit | RPM | Speed at which the engine counts as started |

## Setup

1. Set the limit above the fastest speed the starter alone turns the engine. 400 to 600 RPM suits most engines.
2. Keep it a few hundred RPM below the lowest idle speed. A start that doesn't flare much could otherwise never leave cranking, and would keep getting cranking fuel, far more than a running engine needs.
3. Log some starts, warm and cold.

A strong start passes through the limit in a fraction of a second, so the value hardly matters for it. It matters for a weak first catch: one that crosses the limit briefly and then sags is fuelled by the running calculation from then on, and may die. If your starts do that, a higher limit keeps them on cranking fuel for longer.

## Checking it works

Log a start and watch **RPM**. While the starter is turning the engine, RPM should stay below the limit. **Fuel: Post cranking mult**, if after-start enrichment is set up, peaks as RPM first passes it.

On boards with a running LED, it's lit steadily while cranking and blinks once the engine is running.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Fires, sags and dies just after crossing the limit | Not enough [after-start enrichment](/Cranking-Control/Cranking-Fuel/After-Start-Enrichment), or limit too low |
| Starts, then runs very rich and never settles | Limit above the speed the engine runs at after starting, so it's still cranking |
| Running fuel and timing while still on the starter | Limit below the starter's cranking speed |
| Starter won't operate with **Starter Disable** wired | Relay wired the wrong way round, or check **Output mode** |

## Related

- [Cranking Fuel](/Cranking-Control/Cranking-Fuel)
- [Cranking Ignition](/Cranking-Control/Adv-Cranking)
- [Cranking Idle Air Control](/Cranking-Control/Cranking-IAC)
- [How Trigger Sync Works](/Base-Engine/Trigger/How-Trigger-Sync-Works)
