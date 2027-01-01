# Air Conditioning

FOME can switch the A/C compressor on and off through a relay. It raises the idle before the compressor engages, and turns the compressor off when the engine is too hot, too fast or needs full power. Settings are under **Base Engine > Air Conditioning**.

## How it works

The ECU reads the A/C switch in the dash, and optionally a pressure switch in the refrigerant line. It turns on **A/C Relay** only while all of these are true:

- The A/C switch is on.
- The pressure switch shows that the pressure is in range, or there's no pressure switch set up.
- The engine has been running for at least **A/C compressor after-start delay**.
- RPM is 500 or more. This limit is fixed.
- RPM, coolant temperature and throttle position are within their **Max** limits.
- The [coolant temperature sensor](/Sensors-And-Gauges/Temperature-Sensors/CLT) works.
- A Lua script hasn't turned the A/C off with [`setAcDisabled`](/Lua/Lua-Scripting#setacdisabledisdisabled).

Once they are all true, the ECU waits for **A/C compressor idle-add delay**, then engages the compressor. If any of them stops being true, the compressor disengages at once, and the delay starts again next time.

### Idle

**A/C Idle adder** and **A/C RPM adder** apply as soon as the A/C switch is on and the pressure is in range. They don't wait for the compressor, so the engine already has the extra air when the load arrives. They also stay on while one of the other conditions holds the compressor off.

### Fans

Each fan can run with the A/C, using **Enable with AC** in [Fan Settings](/Outputs/Fan-Control). The fan starts before the compressor, because it doesn't wait for the idle-add delay.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| A/C switch | - | Input the A/C switch is wired to. If the request comes from CAN instead, leave this unassigned and use [`setAcRequestState`](/Lua/Lua-Scripting#setacrequeststateisrequested) in a Lua script |
| A/C switch mode | - | **PULLUP** if the switch connects the input to ground when on. **PULLDOWN** if it connects the input to a voltage when on. **DEFAULT** is the same as **PULLDOWN**, but without the ECU's internal resistor |
| A/C Relay | - | Output that drives the compressor relay |
| A/C Relay Mode | - | Use **default** for a relay that is on when the output is on. The inverted modes swap on and off |
| A/C Pressure switch | - | Input the pressure switch is wired to. If this is unassigned, the ECU assumes the pressure is in range |
| A/C Pressure switch mode | - | Same choices as **A/C switch mode**. "On" means the pressure is in range |
| A/C compressor idle-add delay | s | How long the idle is raised before the compressor engages. 0 engages it at once |
| A/C compressor after-start delay | s | How long the compressor stays off after the engine starts |
| Max RPM | RPM | Turns the compressor off at high RPM. 0 turns this limit off |
| Max CLT | C | Turns the compressor off when the engine is hot. 0 turns this limit off |
| Max TPS | % | Turns the compressor off at wide throttle. 0 turns this limit off |
| A/C Idle adder | % | Idle position added while the A/C is requested. Same setting as **A/C adder** in [Idle Settings](/Idle-Control/Idle-Settings) |
| A/C RPM adder | RPM | Added to the idle target while the A/C is requested. Same setting as **A/C target adder** in Idle Settings |

### Max limits

Each **Max** limit has a deadband on both sides, so that the compressor doesn't switch rapidly on and off near the limit. The compressor turns off a little above the number you enter, and comes back on a little below it:

| Setting | Turns off | Comes back on | Example |
| --- | --- | --- | --- |
| Max RPM | 200 RPM above | 200 RPM below | 5000: off above 5200, on below 4800 |
| Max CLT | 5 °C above | 5 °C below | 105: off above 110 °C, on below 100 °C |
| Max TPS | 5% above | 5% below | 80: off above 85%, on below 75% |

Set **Max RPM** low enough that the turn-off point is within the compressor's safe speed. A **Max TPS** of 95 or more never turns the compressor off, because the throttle can't go far enough past it.

## Setup

:::warning
If the car has an A/C pressure switch, wire it up and use it. Running the compressor with too little refrigerant, or with the pressure too high, can destroy it.
:::

1. Set **A/C switch** and **A/C switch mode**.
2. Turn the ignition on, and operate the switch. Check that the **AC Switch on** indicator follows it. If it works backwards, change **A/C switch mode**.
3. Set **A/C Pressure switch** and its mode. With a correctly charged system, the indicator should show **AC Pressure OK**.
4. Set **A/C Relay** and **A/C Relay Mode**.
5. With the engine off, test the relay with the A/C button in [Bench Test](/Tools/Bench-Test).
6. Set the **Max** limits. 105 °C for **Max CLT** and 80% for **Max TPS** are reasonable starting points.
7. Set **A/C compressor after-start delay** to a few seconds, so that the idle can settle after a start.
8. Set **A/C compressor idle-add delay** to about 0.5 s.
9. Set **A/C RPM adder** to 100 to 300 RPM. If you know the car's factory idle speeds with the A/C off and on, use the difference.
10. Set the idle adder as described below.

### Setting the idle adder

1. Let the engine warm up fully and idle, with closed loop idle on.
2. Set **A/C Idle adder** and **A/C RPM adder** to 0.
3. Note the idle position.
4. Turn the A/C on and wait for the idle to settle.
5. Note the idle position again. Enter the difference as **A/C Idle adder**. 5 to 20% is typical.
6. Put **A/C RPM adder** back.
7. Turn the A/C off and on a few times. If RPM dips as the compressor engages, increase **A/C compressor idle-add delay** or the adder.

## Checking it works

The **AC Switch on** and **AC Relay on** indicators show the request and the compressor output. The settings dialog also has an indicator for each condition.

In a log, the **AC:** channels show what is holding the compressor off: **Engine too slow**, **Engine too fast**, **No CLT**, **Engine too hot**, **TPS too high** or **Disabled by Lua**. **AC: Enabled** means that every condition is met. **AC: Compressor on** follows after the idle-add delay. The ECU checks them in that order and stops at the first one that fails, so the channels after it may be out of date.

## If it fails

| Failure | What the ECU does |
| --- | --- |
| Coolant temperature sensor | Keeps the compressor off, even with **Max CLT** at 0 |
| Throttle position sensor | Reads the throttle as 0%, so **Max TPS** no longer turns the compressor off |

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Compressor never engages, **AC Switch on** doesn't light | Wrong **A/C switch** input or mode |
| Switch works, but the compressor never engages | Pressure out of range, wrong **A/C Pressure switch mode**, failed coolant sensor, or wrong **A/C Relay** output. Check the **AC:** channels |
| A/C runs when the switch is off | **A/C switch mode** or **A/C Relay Mode** is backwards |
| Compressor cuts in and out while driving | **Max RPM** or **Max TPS** too low, or the pressure switch is cycling |
| Compressor comes back late after hard acceleration | Normal. RPM and throttle have to fall below the limit by the deadband, then the idle-add delay runs again |
| RPM dips when the compressor engages | **A/C Idle adder** too small, or **A/C compressor idle-add delay** too short |
| RPM rises before the compressor engages | **A/C compressor idle-add delay** too long, or **A/C Idle adder** too large |
| Idle stays raised, but the compressor is off | The A/C is requested, but one of the other conditions isn't met |

## Related

- [Idle Settings](/Idle-Control/Idle-Settings)
- [Fan Settings](/Outputs/Fan-Control)
- [Bench Test & Commands](/Tools/Bench-Test)
