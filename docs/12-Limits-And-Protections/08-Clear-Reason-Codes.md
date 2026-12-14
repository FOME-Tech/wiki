# Fuel and Ignition Cut Codes

When the ECU stops injecting fuel or stops firing the coils, it records why as a cut code. These aren't necessarily faults: a rev limiter or turning the key off cuts too. The code tells you which feature did it.

## Where to see them

- The **Fuel: Cut Code** and **Ign: Cut Code** log channels hold the code number, 0 when nothing is cut.
- In TunerStudio, the **Injection OK** and **Ignition OK** indicators turn yellow during a cut and show the reason as text, for example **Fuel cut: boost cut**.

Fuel and spark are tracked separately, so the two codes can differ. Many protections cut fuel only.

## Codes

| Code | Shown as | Cuts | Cause |
| ---: | --- | --- | --- |
| 0 | None | - | Nothing is cut |
| 1 | fatal error | Fuel and spark | A fatal error. It stays cut until the ECU restarts. TunerStudio shows the cause, see [Fault Codes](/Limits-And-Protections/Fault-Codes) |
| 2 | setting disabled | Fuel or spark | **Enabled** is off under **Fuel > Injection configuration** (fuel) or **Ignition > Ignition settings** (spark) |
| 3 | RPM limit | Fuel, spark or both | Above the [RPM limit](/Limits-And-Protections/RPM-Limit). The limit is the lowest of the fixed limit, the RPM limit table and the [CLT-based limit](/Limits-And-Protections/RPM-Limit#clt-based-limit), whichever are enabled. **Cut fuel on RPM limit** and **Cut spark on RPM limit** choose what's cut |
| 4 | fault RPM limit | Fuel | Above a limit set by a fault. A jammed [electronic throttle](/Air-Path/ETB/ETB-Setup) sets it to 1500 RPM until the ECU restarts |
| 5 | boost cut | Fuel | MAP above the [boost cut](/Limits-And-Protections/Boost-Cut) pressure, fixed or from the table |
| 6 | oil pressure | Fuel | [Oil pressure protection](/Limits-And-Protections/Min-Oil-Pressure): no oil pressure within 5 seconds of starting, or pressure below the minimum for longer than the timeout |
| 7 | stop requested | Fuel | The engine was asked to stop: the start/stop button pressed while running, the **Stop Engine** bench test button, or the Lua `stopEngine()` function. Fuel stays cut for 5 seconds |
| 8 | ETB problem | - | Not used for fuel or spark. An electronic throttle problem shows as code 4 |
| 9 | launch control | Fuel or spark | Launch control is holding RPM |
| 10 | max injector duty | Fuel | Injector duty went over the instant limit, or over the sustained limit for longer than its timeout. Fuel comes back once duty would be under 20%, so the driver has to lift. See [Injector Duty Cut](/Limits-And-Protections/Injector-Duty-Cut) |
| 11 | flood clear | Fuel | [Flood clear](/Cranking-Control/Cranking-Fuel#flood-clear) is enabled and the pedal (or the TPS, without a pedal sensor) is above 90% while the engine isn't running |
| 12 | engine sync | Fuel and spark | Waiting for cam sync. Engines that can't fire without knowing engine phase wait for it: symmetrical crank wheels such as the Miata NB and Nissan VQ/MR, V-twins phased by MAP, and any setup with **Require cam/VVT sync for ignition** on |
| 13 | kickstart | - | Not used |
| 14 | ign off | Fuel and spark | The ignition switch is off. Not applied while the ECU is generating its own trigger signal for bench testing |
| 15 | Lua | Spark | A Lua script called `setIgnDisabled(true)`. See [Lua Scripting](/Lua/Lua-Scripting) |
| 16 | ACR | Fuel | Harley automatic compression release is active |
| 17 | Lambda Prot | Fuel | [Lambda protection](/Limits-And-Protections/Lambda-Protection): lambda was leaner than allowed for the current conditions |

## When several cuts apply

Only one code is shown at a time. A fatal error always wins. Otherwise the code is the first of the active cuts, in this order:

- **Fuel:** setting disabled, ign off, ACR, RPM limit, fault RPM limit, Lambda Prot, boost cut, engine sync, oil pressure, stop requested, max injector duty, flood clear, launch control.
- **Spark:** setting disabled, ign off, Lua, RPM limit, engine sync, launch control.

For example, a boost cut that happens while the rev limiter is cutting fuel shows as RPM limit. Clear the cause that's shown, then check the code again.

## Related

- [Fault Codes](/Limits-And-Protections/Fault-Codes)
- [RPM Limit](/Limits-And-Protections/RPM-Limit)
- [Boost Cut](/Limits-And-Protections/Boost-Cut)
- [Data Logging](/Tools/Data-Logging)
