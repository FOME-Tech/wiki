# Cranking Fuel

While the engine is cranking, FOME doesn't use the running fuel calculation. Airflow at cranking speed is low and unsteady, and a cold engine needs far more fuel than the airflow suggests, because much of it doesn't vaporise. Instead, FOME injects a base fuel mass multiplied by three curves: coolant temperature, how long the engine has been cranking, and throttle position. Get this right and the engine catches within a revolution or two.

Settings are under **Cranking > Cranking settings**, in the **Fuel** panel, plus the **Fuel CLT multiplier**, **Fuel duration multiplier** and **Fuel TPS multiplier** curves in the **Cranking** menu. The fuel before the first crank is the [Priming Pulse](/Cranking-Control/Cranking-Fuel/Priming-Pulse), and the extra fuel just after the start is [After-Start Enrichment](/Cranking-Control/Cranking-Fuel/After-Start-Enrichment).

## How it works

The engine counts as cranking from the moment the ECU has an RPM reading until RPM reaches the **Cranking RPM limit** (see [Cranking RPM Limit](/Cranking-Control/Cranking-RPM-Limit)). Once it's above the limit it stays in running mode, even if RPM dips below the limit again, until the engine stops.

While cranking, the fuel for each cylinder for each engine cycle is:

> Cranking fuel = base fuel × CLT multiplier × duration multiplier × TPS multiplier

- **Base fuel** is **Base fuel mass** when **Fuel Source For Cranking** is set to **Fixed**. When it's set to **Fuel Map**, it's the base fuel from the normal running calculation (the airmass from your fuel algorithm, divided by the target AFR), without any of the running corrections.
- **CLT multiplier** comes from the **Fuel CLT multiplier** curve. See [Cranking Fuel CLT Multiplier](/Cranking-Control/Cranking-Fuel/Cranking-Fuel-CLT).
- **Duration multiplier** comes from the **Fuel duration multiplier** curve, against the number of engine cycles since cranking began. See [Cranking Fuel Duration Multiplier](/Cranking-Control/Cranking-Fuel/Cranking-Duration).
- **TPS multiplier** comes from the **Fuel TPS multiplier** curve (see below).

None of the running corrections apply while cranking: not the warm-up CLT multiplier, IAT or barometric correction, and not after-start enrichment. Wall wetting compensation is off as well. The result is a fuel mass, which the injector model turns into a pulse width using the injector flow and dead time, the same as running fuel (see [Injector Configuration](/Fuel/Injectors/Injector-configuration)).

### Injection mode

**Injection mode** sets how the cranking fuel is delivered. With one injector per cylinder, each cylinder gets the same total fuel per engine cycle whichever mode you choose. Only the number and timing of the pulses change.

- **Simultaneous** fires every injector together, once for each cylinder's injection event, with each pulse carrying a share of the fuel. Fuel goes into every port several times per cycle, so it doesn't matter which cylinder is next to fire. This is the usual choice.
- **Batch** fires each injector twice per engine cycle, together with the injector of the cylinder 360° away in the firing order.
- **Sequential** fires each injector once per engine cycle, timed for its own cylinder, so it needs to know the engine phase. If your trigger gets phase from a cam sensor, FOME injects in batch mode until the cam has synced, then switches to sequential.
- **Single Point** is for throttle body injection, where one injector feeds every cylinder. Only injector 1 fires.

### Start fuel on first motion

Normally, no cranking fuel goes in until the trigger has synchronised and the next injection angle comes round, which can be more than a revolution after the engine starts to turn. Intake strokes in that time draw in no fuel.

With **Start fuel on first motion** on, FOME injects the first cranking cycle's fuel on every injector at once, on the third trigger tooth after the engine starts moving from a standstill. That fuel is already waiting in the ports for those first intake strokes. The amount is the cranking fuel for cycle 1, including the CLT, TPS and first duration multipliers. Once the trigger has synced, the normal cranking injections carry on from the second value of the duration multiplier, since the first cycle's fuel has already gone in.

With **Fuel Source For Cranking** set to **Fuel Map**, there's no airmass reading yet with the engine not turning, so this pulse assumes a cylinder full of air at barometric pressure and intake air temperature.

It fires at most once per start, with these safeguards against injecting on trigger noise:

- It only arms after the engine has stood still. Teeth arriving less than 0.2 ms apart are treated as noise, and restart the count.
- After a pulse, there's no other until the engine has reached RPM, or the ignition has been switched off and on again. A start that dies before reaching RPM, or a weak battery that keeps stalling the starter at compression, therefore gets only one pulse.
- It doesn't fire during flood clear, or while anything else is cutting fuel.

If your trigger synchronises and gives an RPM reading within the first two teeth (a single-tooth trigger, for example), the engine is already cranking by the third tooth, so the pulse never fires and the option makes no difference.

### Cranking TPS multiplier

The **Fuel TPS multiplier** curve multiplies the cranking fuel by throttle position. It reads the accelerator pedal if a pedal sensor is configured, otherwise the TPS. You can use it to take fuel away when the driver opens the throttle to help a difficult start. Leave it flat at 1 if you don't need it.

### Flood clear

With **Enable flood clear** on, no fuel is injected while the engine isn't running and the pedal (or the TPS, if there's no pedal sensor) is above 90%. To clear a flooded engine, hold the pedal to the floor and crank. This also blocks the first motion pulse. The [Priming Pulse](/Cranking-Control/Cranking-Fuel/Priming-Pulse) is skipped too if the pedal is already held down when the ignition is switched on.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Injection mode | - | How cranking fuel is injected: **Simultaneous**, **Sequential**, **Batch** or **Single Point** |
| Start fuel on first motion | - | Inject the first cranking cycle's fuel on all injectors as soon as the engine starts to turn |
| Fuel Source For Cranking | - | **Fixed** uses **Base fuel mass**. **Fuel Map** uses the running base fuel |
| Base fuel mass | mg | Base cranking fuel per cylinder per engine cycle. Only shown in **Fixed** mode |
| Enable flood clear | - | In the **Advanced** panel. Cut all fuel while not running with the pedal above 90% |
| Enable faster engine spin-up | - | In the **Advanced** panel. Start fuel and spark from an RPM estimate shortly after trigger sync, instead of waiting for a full engine cycle. Normally left on |
| Use Flex Fuel cranking table | - | In the **Advanced** panel. Blend in a second CLT multiplier curve by ethanol content. Only shown with a flex fuel sensor input set |
| Fuel CLT multiplier (curve) | ratio vs C | Multiplier by coolant temperature |
| Fuel duration multiplier (curve) | ratio vs engine cycles | Multiplier by number of engine cycles since cranking began |
| Fuel TPS multiplier (curve) | ratio vs % | Multiplier by pedal or throttle position |

The other panels in **Cranking settings** are covered on [Cranking RPM Limit](/Cranking-Control/Cranking-RPM-Limit), [Cranking Ignition](/Cranking-Control/Adv-Cranking) and [Cranking Idle Air Control](/Cranking-Control/Cranking-IAC).

### Fuel Source For Cranking

**Fixed** is recommended for most engines. It keeps cranking fuel separate from the running fuel table, so changes to the VE table don't upset your starts.

### Base fuel mass

This is the fuel each cylinder gets per engine cycle before the multipliers, however many pulses it's split into. A rule of thumb is 60 mg per litre of cylinder displacement. For example, a 2 litre four cylinder engine has 0.5 litres per cylinder, so 60 mg × 0.5 = 30 mg. Tune from there with the base value and the multipliers.

## Setup

1. Set **Injection mode** to **Simultaneous** to start with.
2. Set **Fuel Source For Cranking** to **Fixed** and **Base fuel mass** from the rule of thumb above.
3. Check the **Fuel CLT multiplier** curve rises as temperature falls, down to around 1 at operating temperature.
4. Set the **Fuel duration multiplier** to add extra fuel for the first one or two cycles, then 1 after that.
5. Leave the **Fuel TPS multiplier** flat at 1, and turn on **Enable flood clear**.
6. Crank the engine with a log running. Adjust **Base fuel mass** until a warm engine starts quickly, then use the CLT multiplier to tune cold starts as the weather allows.
7. Optionally, turn on **Start fuel on first motion** for a quicker catch. Its fuel comes on top of the priming pulse, so check that cold starts don't become too rich.

:::tip
Tune cranking fuel and [After-Start Enrichment](/Cranking-Control/Cranking-Fuel/After-Start-Enrichment) together. An engine that fires and then dies as it passes the cranking RPM limit usually needs more after-start enrichment, not more cranking fuel.
:::

## Checking it works

Log a start and watch these channels:

- **Fuel: Cranking cycle mass**: the cranking fuel per cylinder per engine cycle, in mg. The **Fuel: cranking** gauge shows the same value.
- **Fuel: cranking CLT mult**, **Fuel: cranking duration mult** and **Fuel: cranking TPS mult**: the three multipliers, so you can see which one is responsible for a change.
- **Fuel: First motion pulse**: set when the first cranking cycle was injected on first motion.

A good start fires within a second or so of cranking and climbs through the cranking RPM limit without stumbling. A wideband reads lean while the engine is cranking without firing, as it's only seeing air, so don't tune cranking fuel from lambda.

## If it fails

Cranking fuel carries on if a sensor fails:

| Sensor | Effect on cranking fuel |
| --- | --- |
| Coolant temperature | The CLT multiplier uses its 20 °C value |
| Pedal or TPS | The TPS multiplier is 1 (no correction) |
| Barometric pressure or IAT | Only used by the first motion pulse in **Fuel Map** mode, which assumes 101.3 kPa or 20 °C instead |

A failed coolant sensor also skips the priming pulse, and makes after-start enrichment use its 0 °C row. See those pages.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Cranks for a long time before the first fire | Too little cranking fuel, or too much if the plugs come out wet. Try **Start fuel on first motion** |
| Fires, then dies as RPM reaches the cranking RPM limit | Not enough after-start enrichment, or **Cranking RPM limit** set too low |
| Starts only with the pedal partly pressed | Too much cranking fuel, or too little cranking idle air. Opening the throttle adds air |
| No fuel at all while cranking with the pedal down | Flood clear is working as designed |
| **Fuel: Cranking cycle mass** is 0 | **Base fuel mass** is 0, or one of the multipliers is 0 at the current conditions |
| Starts well warm, badly cold (or the reverse) | CLT multiplier curve shape |

## Related

- [Cranking Fuel CLT Multiplier](/Cranking-Control/Cranking-Fuel/Cranking-Fuel-CLT)
- [Cranking Fuel Duration Multiplier](/Cranking-Control/Cranking-Fuel/Cranking-Duration)
- [Priming Pulse](/Cranking-Control/Cranking-Fuel/Priming-Pulse)
- [After-Start Enrichment](/Cranking-Control/Cranking-Fuel/After-Start-Enrichment)
- [Cranking RPM Limit](/Cranking-Control/Cranking-RPM-Limit)
- [Cranking Ignition](/Cranking-Control/Adv-Cranking)
- [Cranking Idle Air Control](/Cranking-Control/Cranking-IAC)
- [Injector Configuration](/Fuel/Injectors/Injector-configuration)
- [Clear Reason Codes](/Limits-And-Protections/Clear-Reason-Codes)
