# Alternator Control

Some cars have no voltage regulator in the alternator, and rely on the ECU to control the charging voltage. The Mazda NB Miata is one example. FOME can do this job with a PWM output. If your alternator has its own regulator, as on the NA Miata, leave this feature off.

Settings are under **Base Engine > Battery and alternator**, in the **Alternator Settings** panel.

## How it works

The ECU compares the battery voltage with **Target**. A [PID controller](/Intro-Start-Here/HT-PID-ETB-And-VVT) then sets the duty of the alternator output. More duty should make the alternator charge harder.

Control only runs while RPM is above **Cranking RPM limit** (see [Cranking RPM Limit](/Cranking-Control/Cranking-RPM-Limit)). Below it, or with **Enabled** off, the duty is 0% and the PID starts again from scratch. This also keeps the alternator from loading the engine while it cranks.

The ECU only reacts to the voltage. It doesn't know in advance that a fan, the headlights or the A/C is about to switch on, so a small dip when a load comes on is normal.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Enabled | - | Turns alternator control on |
| Target | V | Battery voltage to hold |
| Control output | - | Pin wired to the alternator's control terminal |
| Control output mode | - | The inverted modes swap the on and off parts of the signal. Use one if more duty lowers the voltage |
| PWM frequency | Hz | Switching frequency of the output. Use the figure for your alternator. At 0, the output doesn't run |
| offset | % | Fixed duty added to the PID terms |
| P factor | %/V | Duty added for each volt below the target |
| I factor | %/V/s | Duty added every second for each volt below the target |
| D factor | %/(V/s) | Duty added for each V/s that the voltage falls |
| Min, Max | % | Limits on the final duty |

## Setup

:::warning
Too much voltage can damage the battery and every electronic module in the car. Have a multimeter on the battery during the whole procedure. If the voltage goes above 15 V, switch the engine off.
:::

Start from the tune for your car if there is one. It should need only small changes.

### Check the battery reading

1. Turn the ignition on, with the engine off.
2. Measure the voltage at the battery with a multimeter.
3. Compare it with the **Battery** gauge. They should agree within about 0.2 V. If they don't, check the ECU's power and ground wiring for voltage drop.

### Set the output

1. With the engine off, set **Control output**, **Control output mode** and **PWM frequency**.
2. Set **Target** to between 14.0 and 14.2 V.
3. Set **P factor**, **I factor**, **D factor** and **Min** to 0.
4. Set **offset** to 5 and **Max** to 90.
5. Set **Enabled** to true and burn.

### Find the offset

With the gains at 0, the duty stays fixed at **offset**, and nothing limits the voltage if RPM rises. Stay at idle for these steps.

1. Turn off the A/C, lights, fans and anything else that draws a lot of current.
2. Start the engine and let it idle.
3. Raise **offset** a few percent at a time. The voltage should rise. If it falls, switch the engine off and change **Control output mode** to the inverted version.
4. Stop when the battery voltage is about 0.5 V below **Target**.

### Tune the PID

To make a step in the load, switch the headlights or the blower fan on and off. Log the battery voltage and the alternator PID channels listed below.

1. Set **P factor** to 5, then raise it in steps until the voltage starts to oscillate.
2. Halve it.
3. Raise **I factor** slowly from 1, until the voltage settles on **Target** in a second or two after a load change. Keep it as low as you can (see [Windup](#windup)).
4. If the voltage still overshoots, raise **D factor** in steps of 0.1 or less. If the duty gets jittery, reduce it.
5. Raise the engine speed slowly, and watch the voltage. Then try quick revs.
6. Test with combinations of loads, including the A/C and the fans, at idle and at higher RPM.
7. Burn.

See [PID Tuning](/Intro-Start-Here/HT-PID-ETB-And-VVT) for more about what each term does.

### Windup

At idle with many loads on, the alternator may not be able to reach **Target** even at **Max**. The I term then keeps growing, and there's no setting to limit it. When RPM rises and the alternator can charge fully again, the voltage overshoots until the I term has come back down.

To test for this, idle with every load on for 30 seconds, then raise the RPM and switch the loads off. If the voltage goes more than about 0.5 V over the target, reduce **I factor**. A good **offset** helps too, because the I term then has less to do. Stopping the engine clears the I term.

## Checking it works

Log **VBatt** and these channels:

| Channel | What it shows |
| --- | --- |
| alternatorStatus_output | Duty sent to the alternator, in % |
| alternatorStatus_error | Target minus battery voltage |
| alternatorStatus_pTerm, alternatorStatus_iTerm, alternatorStatus_dTerm | Each part of the duty, before **offset** and the limits |

The same values are available as gauges in the **Alternator Control** category.

With a good tune, the voltage stays between 13 and 15 V through any load change, and returns to **Target** within a few seconds. In steady conditions the duty is steady too, and is below **Max**.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| No charging, output at 0 | **Enabled** off, or RPM below **Cranking RPM limit** |
| No charging, output at **Max** | Wrong **Control output**, wiring fault, **Control output mode** backwards, or a faulty alternator |
| Voltage far too high, output at **Min** | **Control output mode** backwards, or the control wire is shorted |
| Voltage settles below **Target** | **I factor** too low, or the output is at **Max** |
| Voltage below **Target** at idle only, output at **Max** | The alternator can't supply the load at that speed. Raise the idle speed |
| Lights flicker, voltage swings quickly | **P factor** or **D factor** too high |
| Voltage swings slowly around **Target** | **I factor** too high |
| Voltage spikes when RPM rises after a long idle | [Windup](#windup) |

## Related

- [PID Tuning](/Intro-Start-Here/HT-PID-ETB-And-VVT)
- [Cranking RPM Limit](/Cranking-Control/Cranking-RPM-Limit)
- [Air Conditioning](/Outputs/Air-Conditioning-Settings)
