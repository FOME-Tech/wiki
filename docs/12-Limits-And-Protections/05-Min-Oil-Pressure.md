# Oil Pressure Protection

Oil pressure protection cuts fuel when oil pressure is too low, to stop the engine before the bearings are damaged. It has two independent checks: one makes sure pressure builds after a start, and the other watches it while the engine runs.

Settings are under **Base Engine > Limits and protection > Oil pressure protection**. You need an [oil pressure sensor](/Sensors-And-Gauges/Pressure-Sensors/Oil-pressure), or an oil pressure switch for the running check only.

## How it works

Both checks only work while the engine is running. The clock for them starts when RPM first reaches the cranking RPM limit. Both cut fuel only, never spark.

### After-start check

Pressure must go above **Minimum oil pressure after start** at some point in the first 5 seconds. The ECU decides once, when the 5 seconds are up. If pressure never got there, fuel is cut and stays cut until the engine has stopped, even if pressure comes up later. The next start gets a new 5 seconds.

This check always uses the oil pressure sensor, never the switch.

### Low oil pressure protection

This check runs the whole time the engine runs, once **Oil pressure protection start delay** has passed. Pressure counts as low when:

- with **Oil pressure source** set to **Sensor**, the reading isn't above the **Minimum oil pressure** curve at the current RPM
- with it set to **Switch**, the switch input is inactive.

If pressure stays low for longer than **Oil pressure protection timeout**, fuel is cut. Any good reading starts the timeout again.

This cut isn't held. Fuel comes back as soon as pressure counts as good. As the engine slows down, the curve asks for less pressure, so fuel can return at lower RPM and cut again when the engine revs up.

:::warning
Don't treat returning fuel as a sign that all is well. If this protection cuts, switch the engine off and find out why.
:::

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Minimum oil pressure after start | kPa | Pressure to reach within 5 seconds of starting. 0 turns the after-start check off |
| Enable low oil pressure protection | - | Turns the running check on |
| Oil pressure protection timeout | sec | How long pressure must be low before fuel is cut. Don't set it to 0: fuel is then cut whatever the pressure |
| Oil pressure source | - | **Sensor** uses the curve. **Switch** uses an on/off oil pressure switch. Only affects the running check |
| Oil pressure protection start delay | sec | Time after starting before the running check begins |
| Minimum oil pressure (curve) | kPa | Minimum pressure against RPM. Only with **Sensor** |
| Oil pressure switch input pin | - | Input the switch is wired to. Only with **Switch** |
| Oil pressure switch mode | - | Input pull resistor, which also sets which way round the switch works. Only with **Switch** |

### Oil pressure switch mode

| Mode | Pressure is good when the input is |
| --- | --- |
| DEFAULT | High |
| PULLUP | Low (connected to ground) |
| PULLDOWN | High |

The usual warning light switch connects to ground when there is no pressure, and opens when there is. It needs **DEFAULT** and a pull-up resistor outside the ECU pin, either on the board or in the wiring. **PULLUP** would read it the wrong way round.

## Setup

1. Set up the sensor or switch first. For a sensor, check that the reading is right at idle and at high RPM.
2. Log oil pressure over a full range of RPM with the oil hot, when pressure is lowest. Include idle.
3. With a sensor, fill in the **Minimum oil pressure** curve a reasonable amount below the lowest pressure in the log at each RPM. Fill it in before you turn the protection on. A curve at 0 doesn't switch the check off: it can still cut if the sensor reads 0 or slightly below.
4. Set **Oil pressure protection timeout** to 0.5 to 1 second, so that sensor noise and short dips from oil slosh don't cut fuel. Dips during hard cornering or braking that last longer are a real problem with the oil system.
5. Set **Oil pressure protection start delay** long enough for pressure to build after a start.
6. Set **Enable low oil pressure protection** to **true**.
7. With a sensor, set **Minimum oil pressure after start** well below the pressure the engine makes within a few seconds of starting. Hot and cold starts both need to pass.

## Checking it works

Log **Oil Pressure** and **Fuel: Cut Code**. During a cut from either check, the code reads 6 and TunerStudio shows **Fuel cut: oil pressure**.

To test the running check with a sensor, let the engine idle and raise the idle end of the curve above the actual pressure. Fuel should cut after the timeout. Put the curve back afterwards.

With a switch, TunerStudio doesn't show its state, so test it at idle: make the input read as it does with no pressure and check that the engine stops. If it stops a few seconds after every start instead, the mode is the wrong way round.

## If it fails

| Failure | What the ECU does |
| --- | --- |
| Sensor failed | The running check assumes pressure is good and never cuts. A cut in progress ends |
| Sensor failed when the 5 seconds are up | The after-start check passes, and isn't made again until the next start |
| No sensor set up | The after-start check is off. The running check never cuts with **Sensor** as the source |
| No pin chosen for the switch | Counts as no pressure, so fuel is cut soon after every start |
| Switch wiring broken | Can't be detected. An open wire in **PULLUP** mode counts as no pressure and cuts fuel. A warning light type switch with an external pull-up reads as good pressure, so there is no protection |

:::warning
A failed sensor leaves the engine without oil pressure protection. Watch for the [sensor's fault codes](/Sensors-And-Gauges/Pressure-Sensors/Oil-pressure#if-it-fails).
:::

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Engine stops about 5 seconds after starting, code 6 | Pressure didn't reach **Minimum oil pressure after start**. Check the real pressure before lowering the setting |
| Engine stops a few seconds after every start, code 6, with a switch | Wrong **Oil pressure switch mode**, or no input pin chosen |
| Engine won't keep running at all, code 6 | **Oil pressure protection timeout** is 0, or the curve is too high at idle |
| Cuts in corners or under braking | Oil surge. Check the oil level and the sump before raising the timeout |
| Cuts at idle with hot oil | Curve too high at low RPM, or worn bearings or pump |

## Related

- [Oil Pressure](/Sensors-And-Gauges/Pressure-Sensors/Oil-pressure)
- [Cranking RPM Limit](/Cranking-Control/Cranking-RPM-Limit)
- [Clear Reason Codes](/Limits-And-Protections/Clear-Reason-Codes)
- [Fault Codes](/Limits-And-Protections/Fault-Codes)
