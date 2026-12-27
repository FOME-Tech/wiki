# Boost Control

Electronic boost control (EBC) lets the ECU set the boost pressure instead of the wastegate spring alone. It can bring boost in earlier, hold it at a set pressure, or shape it across the rev range, for example to flatten the torque curve. FOME drives either a boost control solenoid or an electric wastegate actuator, in open loop (a duty table) or open loop plus a closed loop correction towards a target pressure.

Settings are under **Advanced > Boost control**. Once boost control is enabled, the same menu also has **Boost control open loop**, **Boost control PID**, **Boost control target**, the **Boost blend tables** and, for an electric wastegate, **ETB-style Wastegate Actuator**.

:::warning
Set up [Boost Cut](/Limits-And-Protections/Boost-Cut) before tuning boost. Boost control has no overboost protection of its own, and a stuck solenoid, a split hose or a wrong table can push boost to whatever the turbo makes.
:::

## How it works

Boost control runs 250 times a second. On each update:

1. **Enable conditions.** If the RPM is at or below **No boost control below RPM**, the throttle position is below **No boost control below TPS**, or MAP is below **No boost control below MAP**, boost control is inactive and the output is held at **Safe duty cycle**. This includes whenever the engine is stopped.
2. **Open loop.** The open loop table is looked up, the open loop blend tables and any Lua adjustment are added, and the result is limited to 0 to 100 %.
3. **Target** (**Open + Closed Loop** only). The target table gives an absolute pressure in kPa. The closed loop blend tables add to it (in kPa), and Lua can multiply it and add to it.
4. **Closed loop** (**Open + Closed Loop** only). A PID controller compares the target with MAP and works out a correction, limited by **Min adjustment** and **Max adjustment**. Below **Enable closed loop above**, the correction is zero and the PID is reset, so only the open loop table acts.
5. **Output.** The open loop value plus the closed loop correction. It drives the solenoid output, and is also sent to an electric wastegate as its position target.

If a sensor that step 2, 3 or 4 needs has failed, the output goes to **Safe duty cycle** instead (see [If it fails](#if-it-fails)). If **Enable** is off, the output is 0 %.

The solenoid duty can't go outside 0 to 100 %, but the open loop value plus the correction can, and **Boost: Output** shows the sum before that limit.

### Table axes

Both the open loop and the target table have selectable X and Y axes, chosen in the **Boost control** dialog. RPM and TPS are the usual choice, but any of the general purpose channels can be used, for example gear or vehicle speed. Choosing **TPS** uses the accelerator pedal position if a pedal is configured, and the throttle position sensor otherwise.

In **Open + Closed Loop** mode, the open loop table can use **Boost target** as an axis, so the duty is looked up from the pressure being asked for. In **Open Loop** mode there's no target, and a table using it as an axis goes to **Safe duty cycle**.

### Blend tables

There are two open loop and two closed loop blend tables. Each one is an 8x8 table on the same X axis as its main table, and on the same Y axis unless **Y axis override** is set. A bias curve, looked up from the **Blend parameter** channel, sets what share of the table value is added: a table value of 10 with a bias of 50 % adds 5.

- Open loop blends add duty, in %, to the open loop table.
- Closed loop blends add pressure, in kPa, to the target.

A typical use is raising the target with ethanol content, using **Ethanol (Flex) %** as the blend parameter. A blend whose **Blend parameter** is **Zero** does nothing. The way blend tables work in general is described in [Multi-Dimensional Mapping](/Fundamentals-Of-Tuning/Multi-Dimensional-Mapping).

### Actuators

- **Three-port solenoid.** The most common setup. It sits between a boost pressure source and the wastegate actuator, and its third port bleeds some of that pressure away, so the wastegate sees less than the real boost and stays shut for longer. It is cheap and easy to plumb in, and works well for most cars. With the usual plumbing, more duty means more boost.
- **Four-port solenoid.** Used with a wastegate that has two pressure chambers (top and bottom). The solenoid switches boost pressure between the two chambers.
- **Electric wastegate actuator.** A DC motor with a position sensor, driven from one of the ECU's H-bridges. See [Electric wastegate](#electric-wastegate).

## Settings

### Boost control

| Setting | Units | Description |
| --- | --- | --- |
| Enable | - | Turns boost control on. When off, the output is 0 % |
| Control Mode | - | **Open Loop** uses only the open loop table. **Open + Closed Loop** adds the PID correction towards the target table |
| Output | - | Pin for the boost solenoid. Not needed for an electric wastegate |
| Output Mode | - | Normal or inverted, push-pull or open collector |
| Frequency | Hz | Solenoid PWM frequency. Check the solenoid's datasheet. Below 1 Hz the output isn't driven |
| Safe duty cycle | % | Output while boost control is inactive or a sensor it needs has failed. Set it to give the least boost |
| No boost control below RPM | RPM | At or below this, boost control is inactive |
| No boost control below TPS | % | Below this throttle position, boost control is inactive. This is the throttle position sensor, not the pedal |
| No boost control below MAP | kPa | Below this MAP, boost control is inactive |
| Open loop table X axis channel, Open loop table Y axis channel | - | Axes of the open loop table and its blend tables |
| Closed loop table X axis channel, Closed loop table Y axis channel | - | Axes of the target table and its blend tables |

Some boards come with **Output** already set to the pin intended for a boost solenoid.

### Boost control open loop and Boost control target

**Boost control duty cycle (open loop)** is an 8x8 table of output, 0 to 100 %. **Boost control target (kPa)** is an 8x8 table of absolute pressure, in steps of 2 kPa. Both are on the axes chosen above.

### Boost control PID

| Setting | Units | Description |
| --- | --- | --- |
| Enable closed loop above | kPa | Below this MAP, there's no closed loop correction and the PID is reset |
| P Gain | - | % of output per kPa of error |
| I Gain | - | % of output per kPa of error per second |
| D Gain | - | % of output per kPa/s of MAP rise or fall |
| Min adjustment | % | Most the correction can take away from the open loop value |
| Max adjustment | % | Most the correction can add to the open loop value |

The error is target minus MAP, so it is positive when boost is below target. The P, I and D terms are added together and limited to **Min adjustment** and **Max adjustment**.

- **P** reacts to the error right now. With **P Gain** at 0.2 and boost 20 kPa below target, it adds 0.2 × 20 = 4 %.
- **I** builds up for as long as an error remains, which removes a steady offset. With **I Gain** at 0.1 and boost 10 kPa below target for 2 seconds, it adds 0.1 × 10 × 2 = 2 %, and keeps growing while the error lasts. On its own it is limited to ±20 %, whatever the adjustment limits are.
- **D** reacts to how fast MAP is changing. With **D Gain** at 0.2 and boost rising towards the target at 10 kPa/s, it takes away 0.2 × 10 = 2 %, which slows the approach. A change in target alone doesn't affect it. The exception is when the ECU has no fast MAP reading, because it then uses the change in error instead.

For example, with **Max adjustment** at 20, even a very high gain or a very large error can't take the output above the open loop value + 20 %.

### Boost blend tables

| Setting | Units | Description |
| --- | --- | --- |
| Blend parameter | - | Channel that sets the bias. **Zero** turns the blend off |
| Y axis override (set Zero for no override) | - | Channel for the blend table's Y axis, instead of the main table's Y axis |
| Bias curve | % | Share of the blend table value that is added, against the blend parameter |

The **Open loop 1 adder** and similar menu items open the blend tables themselves. They appear once a **Blend parameter** is set.

### ETB-style Wastegate Actuator

This menu item appears once an H-bridge is set to **Wastegate**. The gains and limits are only editable while boost control is enabled.

| Setting | Units | Description |
| --- | --- | --- |
| H-Bridge #1 function, H-Bridge #2 function | - | What each H-bridge drives. The same settings as on [Electronic Throttle Body](/Air-Path/ETB/ETB-Setup#h-bridge-functions) |
| P gain, I gain, D gain | - | Gains of the PID that moves the wastegate to its position target |
| PID min, PID max | % | Limits of that PID's output, in % motor duty |

### Electric wastegate

With an electric wastegate, the boost output becomes the wastegate's position target, in % of its travel as read by its position sensor. The ECU then runs a second PID, with the **ETB-style Wastegate Actuator** gains, to move the motor until the sensor agrees. There is no feed-forward or bias curve for it. The motor duty is limited by **PID min** and **PID max**, and to 90 % in either direction. Its integral term is limited by **iTermMin** and **iTermMax** from the [ETB PID](/Air-Path/ETB/ETB-PID) settings, which TunerStudio only shows when an H-bridge is set to a throttle.

The position sensor is set up under **Sensors > Wastegate and idle position sensors**. **Min (fully closed, most boost)** is the voltage that reads 0 %, and **Max (fully open, least boost)** the voltage that reads 100 %, both in mV. Set up as labelled, a higher output opens the wastegate and gives *less* boost, the opposite of a typical solenoid. Keep this in mind for the open loop table and **Safe duty cycle**, and remember that with **Enable** off the target is 0 %, which is fully closed.

The closed loop boost correction always raises the output when boost is below target. With the sensor set up as labelled, that opens the wastegate further. The sensor accepts the two voltages either way round, so you can instead enter the open voltage as **Min** and the closed voltage as **Max**, which makes a higher output mean more boost, as with a solenoid. Either way, check which way closed loop moves the wastegate before relying on it.

The wastegate is watched by the same jam detection as an electronic throttle. Unlike a throttle, it keeps running when **Disable ETB if engine is stopped** or **Disable ETB Motor** is set. See [If it fails](#if-it-fails).

## Setup

### Solenoid, open loop

Before you start, decide what you want from the boost controller. The fastest possible spool? Boost that comes on all at once, or builds progressively? As much as the tyres can take, or a flat torque curve?

1. Choose the wastegate spring for the lowest boost you want to run.
2. Disconnect the boost solenoid and connect the wastegate directly to a source of boost pressure.
3. Check that boost cut works by setting it low, around 100 kPa, then set it 10 to 20 kPa above the boost you are aiming for. See [Boost Cut](/Limits-And-Protections/Boost-Cut).
4. Do a range of pulls on spring pressure alone and note how boost behaves. In each gear, when does boost start and when does it stabilise? Once stable, does it rise, fall or stay flat? For example, a turbo Miata at sea level (100 kPa) might start making boost at 2000 RPM and stabilise at 3500 RPM, at 150 kPa (50 kPa, about 7 psi, of boost) until redline.
5. Reconnect the solenoid. Set **Enable**, **Control Mode** to **Open Loop**, **Output** and **Frequency**. Set **Safe duty cycle** to a duty that gives spring pressure, usually 0 %.
6. Set the open loop table axes, usually RPM on X and TPS on Y.
7. Set every cell in the open loop table to a low duty, around 20 %, and do several full throttle pulls in 2nd to 4th gear, noting the boost reached. Raise the duty in steps of no more than 5 % until full throttle reaches the boost you want.
8. Once it reaches target, look at how boost moves after it stabilises. If it keeps rising, reduce the duty as RPM increases. If it falls, raise the duty as RPM increases. Keep adjusting until stable boost stays within 5 to 10 kPa of target.
9. Decide the throttle position where boost control should start: 40 to 50 % is a good starting point. Set the rows below it to 0, and interpolate from the solenoid's minimum working duty at that row up to the full throttle row. **No boost control below TPS** can do the same job, holding the output at **Safe duty cycle** below the set throttle.
10. Optionally, for faster spool: rescale the RPM axis so that the lowest one or two columns are about 1000 RPM below where boost reaches target, and the next is where it reaches target. Set the columns below target to 100 % and do some pulls in different gears. Move the 100 % columns up the rev range as far as you can before boost overshoots, then back off a little as a safety margin. To make the transition smoother, interpolate the 100 % columns down to a lower duty, such as 50 %, at the lower throttle rows.

This is how the open loop table looked on one engine after this process, with full duty below target RPM for fast spool:

![Example open loop boost table](Boost-Control/olboost.png)

### Closed loop

Tune the open loop table first. Closed loop only corrects around it, and works best when the open loop value already gives close to the target.

1. Set **Control Mode** to **Open + Closed Loop**.
2. Fill in **Boost control target** with the absolute pressure you want, on the closed loop axes. Use the same axes as the open loop table unless you have a reason not to.
3. Set **Enable closed loop above** a little above atmospheric pressure, so the PID doesn't wind up while the engine is still in vacuum.
4. Start with small **Min adjustment** and **Max adjustment**, around -10 and 10, and a small **P Gain** with **I Gain** and **D Gain** at 0.
5. Do pulls and watch **Boost: Target** against MAP. Raise **P Gain** until the correction responds without boost oscillating, then add **I Gain** to remove the steady offset. Add **D Gain** only if boost overshoots on the way to target.
6. Widen the adjustment limits once you trust the tune, but keep them small enough that a fault can't add a lot of duty.

### Electric wastegate actuator

1. Wire the actuator's motor to an H-bridge and its position sensor to an analog input.
2. Under **Sensors > Wastegate and idle position sensors**, set **Input** and the **Min** and **Max** voltages (see [Electric wastegate](#electric-wastegate) for which way round). They must be at least 0.5 V apart, or the ECU raises a fatal configuration error.
3. Under **Advanced > Electronic throttle body**, set one **H-Bridge function** to **Wastegate**, and check the H-bridge pins and the jam detection settings. See [Electronic Throttle Body](/Air-Path/ETB/ETB-Setup).
4. Enable boost control. Leave **Output** empty unless you also have a solenoid.
5. Set the **ETB-style Wastegate Actuator** gains. Positive motor duty must move the wastegate towards a higher position %. If it moves the other way, swap the motor wires.
6. Set **Safe duty cycle** to the position that gives the least boost, then tune the open loop table as a table of wastegate position, as for a solenoid above.

## Checking it works

The **Boost Control** gauge category has:

| Gauge | Shows |
| --- | --- |
| **Boost: Target** | Target pressure, kPa. 0 in **Open Loop** mode |
| **Boost: Open loop** | Open loop table value, including blends and Lua |
| **Boost: Closed loop** | Closed loop correction |
| **Boost: Output** | Final output. Equals **Safe duty cycle** while boost control is inactive |
| **Boost PID pTerm**, **iTerm**, **dTerm**, **output**, **error** | The closed loop PID's terms |

In logs, these are **Boost: Target**, **Boost: Open loop**, **Boost: Closed loop**, **Boost: Output**, and **boostStatus_pTerm** and so on. **Boost: RPM too low**, **Boost: TPS too low** and **Boost: MAP too low** show which enable condition is holding the output at **Safe duty cycle**, and **Boost: Below CL thresh** shows when MAP is below **Enable closed loop above**. While boost control is inactive, **Boost: Open loop** and **Boost: Closed loop** keep their last values.

- In open loop, the same throttle and RPM should give the same boost from pull to pull, and the output should match the table cell you are in.
- In closed loop, MAP should reach **Boost: Target** and settle without oscillating. The correction should stay well inside the adjustment limits. If it sits at a limit, the open loop table is wrong in that area.
- For an electric wastegate, **Wastegate position sensor** should follow **Boost: Output** closely. The **WG PID** gauges show its positioning PID, logged as **wastegateDcStatus_pTerm** and so on.

## If it fails

| Condition | What the ECU does |
| --- | --- |
| MAP sensor failed | Output goes to **Safe duty cycle**, in both modes. Boost cut also stops working, see [MAP](/Sensors-And-Gauges/Pressure-Sensors/MAP) |
| A sensor used as an open loop table axis has failed, or in **Open + Closed Loop**, a target table axis | Output goes to **Safe duty cycle** |
| Throttle position sensor failed | Reads as 0 %, so with **No boost control below TPS** above 0, output goes to **Safe duty cycle** |
| A blend's **Blend parameter** sensor has failed | That blend adds nothing |
| Electric wastegate position sensor failed, for example reading outside **TPS minimum valid value** and **TPS maximum valid value** | The wastegate motor is switched off until the sensor reads correctly again |
| Electric wastegate jammed | Only the wastegate motor is switched off, until the ECU is restarted. The throttle keeps working. P0244 is set. See [Jam detection](/Air-Path/ETB/ETB-Setup#jam-detection) |

With the motor switched off, an electric wastegate rests wherever its spring puts it. If that is closed, boost rises to whatever the turbo makes, so boost cut is essential on an engine with an electric wastegate.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| **Boost: Output** stuck at **Safe duty cycle** | One of **Boost: RPM too low**, **TPS too low** or **MAP too low** is on, or a sensor used by the tables has failed |
| No boost above spring pressure, output looks right | Output pin or **Output Mode** wrong, solenoid wiring or plumbing, or the solenoid doesn't work at that **Frequency** |
| Boost overshoots, then settles | Open loop duty too high in the spool area, or **Max adjustment** and **I Gain** too large |
| Boost oscillates around target | **P Gain** or **D Gain** too high |
| Boost settles below or above target and stays there | **I Gain** too low, or the correction is at **Min adjustment** or **Max adjustment** |
| Closed loop does nothing | **Control Mode** is **Open Loop**, or MAP is below **Enable closed loop above** |
| Electric wastegate goes the wrong way under closed loop | Position sensor calibration direction, see [Electric wastegate](#electric-wastegate) |
| Electric wastegate stops working, P0244 | Jam detected. Check the linkage, sensor calibration and motor wiring, then restart the ECU |

## Related

- [Boost Cut](/Limits-And-Protections/Boost-Cut)
- [MAP](/Sensors-And-Gauges/Pressure-Sensors/MAP)
- [Electronic Throttle Body](/Air-Path/ETB/ETB-Setup)
- [Multi-Dimensional Mapping](/Fundamentals-Of-Tuning/Multi-Dimensional-Mapping)
- [General Purpose PWM](/Outputs/GPPWM)
- [Lua boost control hooks](/Lua/Lua-Scripting#boost-control)
- [Fault Codes](/Limits-And-Protections/Fault-Codes)
