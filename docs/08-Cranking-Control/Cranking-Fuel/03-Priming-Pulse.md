# Priming Pulse

The priming pulse "primes" the intake before the engine starts, by firing one pulse of fuel from every injector when the ignition is switched on. This wets the port walls, so that once cranking starts the fuel drawn in by the first intake strokes isn't lost to wetting them. For cars with long intake runners and injectors far from the valves, this is more important to tune, so there is no delay in fuelling when cranking begins. For cars like Miatas, with injectors spraying almost directly onto the back of the intake valves, it isn't strictly necessary.

Settings are under **Cranking > Priming pulse**.

## How it works

When the ignition is switched on with the engine stopped, FOME waits for **Priming delay**, plus a fixed 0.1 s for the sensors to start up, then opens every injector at once for a single pulse. The fuel mass for each injector comes from the **Priming pulse fuel mass** curve at the current coolant temperature, and the injector model turns it into a pulse width using the injector flow and dead time (see [Injector Configuration](/Fuel/Injectors/Injector-configuration)). A value of 0 means no priming pulse at that temperature.

The pulse is skipped if any of these is true:

- Injection is off (**Enabled** under **Fuel > Injection configuration**).
- The engine is already turning when the ignition comes on.
- **Enable flood clear** is on and the accelerator pedal (or the TPS, if there's no pedal sensor) reads above 90% when the ignition comes on (see [Cranking Fuel](/Cranking-Control/Cranking-Fuel#flood-clear)).
- The ignition is switched off again before the delay is up.
- The coolant sensor has failed.

### Repeated key cycles

Switching the ignition on and off without starting would otherwise prime every time and flood the engine. So FOME only primes the first time the ignition comes on after the engine last turned. The next ten times are skipped, and the eleventh primes again. As soon as the engine turns, the count resets.

The count survives the ECU restarting. If the ECU loses power completely between key cycles, it may forget the count and prime every time.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Priming delay | sec | Time after the ignition comes on before the pulse, to let the fuel pump build pressure |
| Coolant (curve) | C | Temperature points |
| Prime Pulse (curve) | mg | Fuel mass per injector at each temperature |

## Setup

1. Set **Priming delay** long enough for the fuel pump to build pressure, and shorter than the fuel pump's **Prime duration** (see [Fuel Pump Relay](/Outputs/Fuel-Pump-Relay)), so the pump is still running when the pulse fires.
2. Start with a modest amount at cold temperatures, tapering to 0 at operating temperature, and add fuel at the cold end only if cold starts need it.
3. Tune it together with cranking fuel: compare starts with the pulse and without it (set the curve to 0) at the same temperature.
4. If you use **Start fuel on first motion**, that pulse adds to this one, so you may need less priming fuel.

## Checking it works

There's no log channel for the priming pulse. On most engines you can hear the injectors click once, shortly after the fuel pump starts at key-on. If you don't, check the conditions above, including the repeated key cycle rule: start the engine, or turn it over briefly, to reset the count.

## If it fails

If the coolant sensor has failed, the priming pulse is skipped. The engine may take a little longer to start.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| No priming pulse | Injection is off, curve value 0 at this temperature, coolant sensor failed, or the key has been cycled without starting |
| Slow to start the first time after sitting, fine after | Too little priming fuel at that temperature |
| Wet plugs or a fuel smell after several key cycles | Too much priming fuel. Every eleventh key cycle still primes |
| Priming pulse seems to have no effect | Fuel pressure not built yet: **Priming delay** too short |

## Related

- [Cranking Fuel](/Cranking-Control/Cranking-Fuel)
- [Fuel Pump Relay](/Outputs/Fuel-Pump-Relay)
- [Injector Configuration](/Fuel/Injectors/Injector-configuration)
