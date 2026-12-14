# Injector Configuration

The injector settings tell FOME how your injectors behave, so it can turn the fuel mass it wants into an injector pulse width, and when and how to fire them. They must be right before the rest of the fuel tune means anything. FOME base maps are set up for the original injectors for that engine, so any change of injectors, fuel pressure or regulator needs these settings changed too. Flow-tested data for your injectors is best. Failing that, use the datasheet or data from someone running the same injectors.

The main settings are under **Fuel > Injection configuration**. Related dialogs in the same menu are **Injection hardware**, **Injector small-pulse correction**, **Staged injection** and **Injection phase**.

## How it works

### From fuel mass to pulse width

For each injection, the ECU:

1. Takes the fuel mass for the cylinder from the fuel calculation (see [Speed Density](/Fuel/Fuel-Algorithms/SD)) and splits it for the injection mode: half per pulse in Batch, and one share per cylinder in Simultaneous. [Wall wetting](/Fuel/Acceleration/Wall-Wetting) correction, if enabled, is applied to this mass.
2. Divides the mass by the injector's flow rate, corrected for fuel pressure if compensation is on. This is the base pulse width.
3. Applies small-pulse correction, if a mode is selected.
4. Extends the pulse to **Minimum pulse width (pre-deadtime)** if it is shorter.
5. Adds the dead time, read from the dead time curve at the current battery voltage.

If the fuel mass is zero, as in a fuel cut, no pulse is fired at all. A pulse shorter than 0.05 ms in total is also skipped.

### Injection modes

- **Sequential** fires each injector once per engine cycle, timed for its own cylinder. The ECU must know which half of the cycle the engine is in, so you need a cam sensor or a trigger wheel driven at cam speed. If a cam input is set up, the ECU runs in batch until the cam has synced, then switches to sequential. Check your [firing order](/Base-Engine/Firing-Order): if it's wrong the engine may still run, but each cylinder gets its fuel at the wrong time.
- **Batch** fires each injector twice per cycle, with half the fuel each time. Each cylinder's event fires its own injector and the injector of the cylinder half the firing order away, 360° later on an even-fire engine. This works with injectors wired individually, with no other setting needed. If your injectors are wired in pairs to one output, assign outputs only to the cylinders in the first half of the firing order and leave the rest empty.
- **Simultaneous** fires every injector at every cylinder's event, so each injector fires once per cylinder per cycle. Each pulse carries one cylinder's fuel divided by the number of cylinders.
- **Single Point** fires only the **Injection cylinder 1** output, once per cylinder per cycle, with a whole cylinder's fuel each time. It is for throttle body injection, where one injector feeds every cylinder.

Cranking uses its own injection mode, set with the cranking fuel settings. See [Cranking Fuel](/Cranking-Control/Cranking-Fuel).

### Fuel pressure compensation

An injector's flow rate depends on the pressure across it: rail pressure minus manifold pressure. Flow goes with the square root of that pressure, so the ECU multiplies the flow by the square root of (pressure across the injector ÷ **Injector reference pressure**). For example, at half the reference pressure the injector flows about 71% of its rated flow.

**Injector flow compensation mode** sets how the ECU knows the pressure across the injector:

- **None.** No correction. Use this with a manifold-referenced regulator (one with a vacuum line), which keeps the pressure across the injector constant.
- **Fixed rail pressure.** For a regulator that holds the rail at a fixed pressure above atmosphere, typically a returnless system. The ECU works out the pressure across the injector as **Injector reference pressure** plus barometric pressure minus MAP. So the injectors flow more at idle and less under boost, and the ECU corrects for both.
- **Sensed Rail Pressure.** Uses a fuel pressure sensor, picked with **Fuel rail pressure sensor**. The sensor's **sensor type** (absolute, gauge or differential) tells the ECU how to turn its reading into pressure across the injector. See [Fuel Pressure](/Sensors-And-Gauges/Fuel-Sensors/Fuel-Pressure).

Dead time is not corrected for fuel pressure, only for battery voltage.

### Injection timing

The **Injection phase** table sets the crank angle of each injection, in degrees after that cylinder's firing TDC, against RPM and fuel load. The four strokes are roughly: power 0 to 180°, exhaust 180 to 360°, intake 360 to 540° and compression 540 to 720°. Values outside 0 to 720 wrap around, so -400 is the same as 320.

**Injection phase control mode** sets which part of the pulse lands on that angle: its end, its start or its centre. With end or centre, the ECU moves the start earlier by the pulse duration (or half of it) at the current RPM.

Once injector duty cycle reaches 90%, the start angle stops updating, so that pulses near or above 100% duty aren't missed. During a fuel cut the last start angle is kept, so the first pulse afterwards is timed correctly.

### Staging

Staged injection runs a second injector per cylinder. The **Staged injection % table** sets the share of each cylinder's fuel that goes through the secondary injectors, against RPM and the same load as the target AFR table. The rest goes through the primaries. Both open at the same time, and each pulse is worked out from its own flow rate and dead time curve.

- Staging only turns on once the table asks for more than 10%, and turns off again below 3%. This avoids tiny secondary pulses.
- The secondary share is limited to 90%.
- Staging is off in Simultaneous mode, so with **Injection mode** for cranking set to Simultaneous, all cranking fuel goes through the primaries.
- Small-pulse correction is not applied to the secondary injectors. **Minimum pulse width (pre-deadtime)** and fuel pressure compensation are.
- A secondary pulse shorter than 0.05 ms isn't fired.

## Settings

### Injection

| Setting | Units | Description |
| --- | --- | --- |
| Enabled | - | Turns fuel injection on. When off, fuel is cut and the **Injection OK** indicator shows "setting disabled" |
| Mode | - | Simultaneous, Sequential, Batch or Single Point (see above) |
| Alpha-N uses IAT density correction | - | Only available with the Alpha-N fuel algorithm. See [Alpha-N](/Fuel/Fuel-Algorithms/AlphaN) |
| Override VE table load axis | - | See [Table Load Axis Overrides](/Fuel/Fuel-Settings/Override-Table-Axis) |
| Override AFR table load axis | - | As above, for the target AFR table. Also changes the load axis of the staged injection table |
| Injection phase control mode | - | Whether the injection phase table sets the end, start or centre of the pulse |

The **Batch injection with individual wiring** heading in this dialog has no settings under it. Batch mode works with individually wired injectors as it is.

### Injector Settings

| Setting | Units | Description |
| --- | --- | --- |
| Injector flow | cc/min or g/s | Flow rate at **Injector reference pressure**. The label shows the units selected below |
| Injector flow units | - | volumetric flow (cc/min) or mass flow (g/s) |
| Fuel rail pressure sensor | - | Low or High: which fuel pressure sensor measures the pressure at the injectors. Only available once a fuel pressure sensor input is set |
| Injector flow compensation mode | - | None, Fixed rail pressure or Sensed Rail Pressure (see above) |
| Injector reference pressure | kPa | Pressure across the injector at which **Injector flow** is rated. Hidden when compensation is None. Minimum 50 kPa |

To convert volumetric flow to mass flow yourself, multiply by the fuel density and divide by 60: 400 cc/min × 0.72 g/cc ÷ 60 = 4.8 g/s. FOME uses 0.72 g/cc when it converts cc/min internally.

With **Fixed rail pressure**, **Injector reference pressure** is also the rail pressure the ECU assumes, so it must match your regulator's pressure above atmosphere. If your injector's flow is rated at a different pressure, scale the flow to your rail pressure first: flow × √(rail pressure ÷ rated pressure).

### Fuel characteristics

| Setting | Units | Description |
| --- | --- | --- |
| Stoichiometric ratio | :1 | Stoichiometric AFR of your fuel, used to turn the target lambda into a fuel mass. About 14.7 for gasoline, 14.1 for E10 and 9.9 for E85 |
| E100 stoichiometric ratio | :1 | Used with a flex fuel sensor. See [Flex Fuel](/Fuel/Fuel-Settings/Flex-Fuel) |
| Failed flex sensor ethanol content | % | Used with a flex fuel sensor. See [Flex Fuel](/Fuel/Fuel-Settings/Flex-Fuel) |

The two flex fuel settings are only available once a flex fuel sensor input is set.

### Injector dead time

The **Injector dead time** curve gives the dead time in ms against battery voltage in V. Dead time is the part of each pulse that delivers no useful fuel, mostly the time the injector takes to open. It gets longer as voltage drops, so the curve should rise towards low voltages. Outside the curve, the end values are used.

Dead time is added to every pulse. At idle it can be a large part of the pulse, so an error here shows up mostly at idle and light load. If you tune around it with the VE table instead, fuelling will shift whenever battery voltage changes.

Use your injector's datasheet or flow-test data at your fuel pressure, since FOME doesn't adjust dead time for pressure. The [Injector Testing](/Fuel/Injectors/Injector-testing) page shows how to measure it.

### Injection hardware

Under **Fuel > Injection hardware**.

| Setting | Units | Description |
| --- | --- | --- |
| Injection cylinder 1 to 12 | - | Output for each cylinder's injector. Only cylinder 1 is used in Single Point mode |
| injection Output(s) Mode | - | Output mode for all injector outputs, including stage 2. Leave it at default unless your injector drivers need something else |

FOME boards fill in their injector outputs by default. Some boards hide **injection Output(s) Mode**.

### Injector small-pulse correction

Under **Fuel > Injector small-pulse correction**. At very short pulses, an injector doesn't open fully before it closes again, so it delivers less (or sometimes more) fuel than flow rate and dead time predict. This matters when the pulse at idle is very short, for example with large injectors on a small engine. If you don't have data for your injectors, leave the mode at None and tune the VE table at idle.

| Setting | Units | Description |
| --- | --- | --- |
| Small pulse correction mode | - | None, Polynomial, Ford (dual slope) or Adder Table |
| Minimum pulse width (pre-deadtime) | ms | Shorter pulses are extended to this, before dead time is added. Applies in every mode |

The ECU applies all three correction modes to the base pulse width, before dead time is added.

- **Polynomial.** Adds an amount in ms worked out from the base pulse width t: **constant** + **x^1**·t + **x^2**·t² and so on up to **x^7**. It is only applied to base pulses no longer than **Add nonlinearity below pulse** (ms). At 0, nothing is applied.
- **Ford (dual slope).** Ford's model, for injectors with Ford transfer function data. Below **Small pulse breakpoint (FUEL_BKPT)**, in mg of fuel per pulse, the injector is modelled with **Small pulse slope (ALOSL, g/s)**. Above it, **Large pulse slope (AHISL, g/s)** is used, which is the same value as **Injector flow**. The ECU offsets the small pulse line so the two meet at the breakpoint. Set **Injector flow units** to mass flow as the dialog says, otherwise the large pulse slope is read as cc/min. Ford publishes these values for its injectors, for example in the [MU52 transfer function documentation](https://performanceparts.ford.com/parts/ics/m-9593-MU52.pdf). Convert them to g/s and mg, and use the values for the pressure you set as **Injector reference pressure**: fuel pressure compensation scales both slopes from there.
- **Adder Table.** The **Small pulsewidth adder** curve gives a time in ms to add against base pulse width in ms. It is only applied to base pulses shorter than **Enable adder below pulse** (ms), which is a pulse width, not an on/off switch. At 0, nothing is applied.

### Staged injection

Under **Fuel > Staged injection**. **Staged injection outputs** and **Staged injection % table** appear in the menu once staging is enabled.

| Setting | Units | Description |
| --- | --- | --- |
| Enable | - | Turns staged injection on |
| Secondary injector flow | cc/min or g/s | Flow rate of the secondary injectors, in the units set by **Injector flow units** |
| Secondary injector dead time | ms vs V | Dead time curve for the secondary injectors |
| Injection Stage 2 Output 1 to 12 | - | Output for each cylinder's secondary injector |
| Staged injection % table | % | Share of fuel for the secondary injectors, 0 to 90%, against RPM and load |

For example, on a turbo engine whose primaries run out of flow around 5000 RPM at full load, ramp the table up towards that point so the secondaries take over the extra fuel.

### Injection phase

Under **Fuel > Injection phase**. The table is in degrees, against RPM and fuel load (see [Injection timing](#injection-timing)). Most engines run fine on the base map's table, and tuning it is optional.

Injection that ends before the intake valve opens (before about 360°) gives the fuel time to evaporate off the back of the hot valve. Injection during the intake stroke sprays onto an open valve. At high RPM and long pulse widths, the injection takes up so much of the cycle that it will overlap the valve being closed whichever you pick. If you know your intake cam timing, aim to finish injection before the intake valve closes.

To tune it, hold a steady operating point with closed-loop fuel off, move the phase in steps of 20 to 40°, and watch AFR and how smoothly the engine runs. For well-known platforms such as the Miata, community injection phase tables are a good starting point if your engine, cams and injectors match.

## Setup

1. In **Fuel > Injection configuration**, set **Enabled** and pick **Mode**. Use Sequential if you have a cam sensor, otherwise Batch.
2. Check the injector outputs in **Fuel > Injection hardware** against your wiring.
3. Choose **Injector flow units** and enter **Injector flow**.
4. Set **Injector flow compensation mode** to match your fuel system, and **Injector reference pressure** to the pressure the flow is rated at. For Sensed Rail Pressure, set up the sensor first as described in [Fuel Pressure](/Sensors-And-Gauges/Fuel-Sensors/Fuel-Pressure).
5. Set **Stoichiometric ratio** for your fuel.
6. Enter the dead time curve from your injector data, covering at least 8 to 16 V.
7. If you have small-pulse data for your injectors, set up **Injector small-pulse correction**.
8. Click each injector in the injector test (below) to check wiring and cylinder order, then start the engine and check the channels below.

## Checking it works

### Injector test

**Fuel > Injector test** pulses each injector on its own. With the fuel pump off, you can hear each injector click to check its wiring and which cylinder it's on. With the pump on it sprays fuel, so only do that with the injectors out and in a container. See [Injector Testing](/Fuel/Injectors/Injector-testing).

### Gauges and log channels

- **Fuel: injector lag**: the current primary dead time. It should match the dead time curve at the current **VBatt**.
- **Fuel: Last inj pulse width**: the last pulse on cylinder 1, including dead time, the injection mode split and wall wetting. In Batch, the part before dead time is half what it would be in Sequential.
- **Fuel: injector duty cycle**: keep peak duty comfortably below 100%. Above 90% the injection timing stops updating. See [Injector Duty Cut](/Limits-And-Protections/Injector-Duty-Cut) for the protection.
- **Fuel: Injection mode**: the mode actually in use, including while cranking: 0 Simultaneous, 1 Sequential, 2 Batch, 3 Single Point. With Sequential selected it reads 2 until the cam syncs.
- **Fuel: Injection timing SOI**: the start of injection, in degrees after the cylinder's firing TDC.
- **fuel: Injector pressure delta** and **fuel: Injector pressure ratio**: the pressure across the injector and its ratio to the reference pressure. With Fixed rail pressure, the delta is above the reference pressure at idle and below it under boost. They only update while compensation is working, and keep their last value otherwise.
- **Fuel: Last inj pulse width stg 2** and **Fuel: injector duty cycle stage 2**: the same for the secondary injectors.

## If it fails

| Problem | What the ECU does |
| --- | --- |
| Battery voltage reading invalid | Reads the dead time curve at 12 V |
| Sensed Rail Pressure, fuel pressure sensor invalid | No pressure compensation. The injectors are treated as flowing at their rated flow |
| Sensed Rail Pressure, no fuel pressure sensor configured | As above, and raises warning P0090 (see [Fault Codes](/Limits-And-Protections/Fault-Codes)) |
| Sensed Rail Pressure with an absolute or gauge sensor, MAP invalid | No pressure compensation |
| Fixed rail pressure, MAP invalid | Assumes MAP is 101.3 kPa, so no correction for vacuum or boost |
| Fixed rail pressure or gauge sensor, barometric pressure invalid or outside 50 to 120 kPa | Assumes 101.3 kPa for the compensation |
| Calculated pressure across the injector is zero or negative | No pressure compensation |
| Sequential selected but engine phase not known yet | Runs in batch until the cam syncs |

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Fuelling off by about the same percentage everywhere | Wrong **Injector flow** or **Injector flow units** |
| Lean at idle and light load but fine at higher load | Dead time too short, or the injector needs small-pulse correction |
| AFR shifts as battery voltage changes, e.g. when big electrical loads switch on | Dead time curve shape wrong |
| Rich under boost and lean at idle | **Fixed rail pressure** selected with a manifold-referenced regulator. Use None |
| Lean under boost with a returnless system | Compensation set to None. Use **Fixed rail pressure** |
| Warning P0090 | Compensation is Sensed Rail Pressure but the chosen fuel pressure sensor isn't set up |
| Fuelling badly off after selecting Ford (dual slope) | **Injector flow units** left as volumetric flow |
| **Fuel: Injection mode** stays at 2 with Sequential selected | Cam sensor not syncing. See [Cam Sync](/Base-Engine/Trigger/Cam-Sync) |
| One cylinder dead or rich | Injector output assigned to the wrong cylinder, or a wiring fault. Check with the injector test |
| Injection timing stops changing at high load | Duty cycle above 90% |

## Related

- [Injector Testing](/Fuel/Injectors/Injector-testing)
- [Cylinder Bank Selection](/Fuel/Injectors/Cylinder-Bank-Selection)
- [Cylinder Fuel Trims](/Fuel/Fuel-Settings/Cylinder-Fuel-Trim)
- [Fuel Pressure](/Sensors-And-Gauges/Fuel-Sensors/Fuel-Pressure)
- [Injector Duty Cut](/Limits-And-Protections/Injector-Duty-Cut)
- [Cranking Fuel](/Cranking-Control/Cranking-Fuel)
- [Wall Wetting](/Fuel/Acceleration/Wall-Wetting)
- [Firing Order](/Base-Engine/Firing-Order)
