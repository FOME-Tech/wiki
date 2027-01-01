# PID Tuning

A PID (proportional, integral, derivative) controller holds something at a target. FOME uses PIDs for throttle position, cam position, boost, idle speed and alternator voltage. This page explains the PID settings, and gives a tuning method that works for all of them. Each feature has its own page, with its exact settings, starting values and safety limits:

| Feature | Error is in | Output is in | Open loop part | Guide |
| --- | --- | --- | --- | --- |
| Electronic throttle | % position | % motor duty | Bias curve | [ETB PID and Autotune](/Air-Path/ETB/ETB-PID) |
| VVT | degrees of cam | % solenoid duty | Hold duty | [VVT](/Air-Path/VVT) |
| Boost | kPa | % output | Open loop table | [Boost Control](/Air-Path/Boost-Control) |
| Electric wastegate position | % position | % motor duty | None | [Boost Control](/Air-Path/Boost-Control#electric-wastegate) |
| Idle air | RPM | % idle position | Open loop idle position | [Idle Tuning](/Idle-Control/Idle-Tuning) |
| Idle timing | RPM | degrees of timing | Ignition table | [Idle Tuning](/Idle-Control/Idle-Tuning) |
| Alternator | V | % duty | **offset** only | [Alternator Control](/Air-Path/Smart-Alternator) |

## How it works

The **error** is the target minus the measured value. The PID calculates three terms from it, adds them to any fixed offset, and limits the result:

- **P (proportional)** responds in proportion to the present error. More P responds faster, but too much makes the output oscillate. P alone usually settles short of the target, because it needs some error to produce any output.
- **I (integral)** builds up for as long as there is an error, and holds its value once the error is gone. It removes the steady offset that P leaves. Too much I makes the measured value overshoot, then swing slowly around the target.
- **D (derivative)** reacts to how fast the measured value or error changes, and pushes against the movement. This reduces overshoot. It also amplifies sensor noise, so too much makes the output jittery.

For example, with a P of 2 and an error of 5, the P term is 10. With an I of 0.5, the same error adds 2.5 to the I term every second.

The gains depend on the units in the table above, so a good value for one feature means nothing for another.

## Settings

The labels vary a little between dialogs, and not every dialog has every field.

| Setting | Description |
| --- | --- |
| P, I and D gain (or factor) | Output per unit of error, per unit of error per second, and per unit per second of change |
| Offset, or **Hold duty** for VVT | Fixed amount added to the three terms, before the min and max limits |
| Min, Max | Limits on the total PID output. If there's a separate open loop part, they limit only how far the PID can move away from it |
| iTerm min, iTerm max | Limits on the I term alone |

### Windup

If the output is at its limit and still can't reach the target, the I term keeps growing. When the ECU can reach the target again, the I term has to come back down first. The result is a large, slow overshoot, called windup.

The iTerm limits keep windup small. Set them just wide enough for the correction that the I term really needs. Boost has a fixed limit of ±20 % instead. The alternator has no useful limit on the I term, so keep its I gain modest.

## Tuning method

:::warning
Do the first tests where an overshoot can't hurt anything. Test the throttle with the engine off. Test boost with a low target, and with [Boost Cut](/Limits-And-Protections/Boost-Cut) set.
:::

Before you start:

- Check that the sensor reads correctly.
- Check that more output moves things the right way. A PID that's connected backwards drives away from the target, and no gain fixes that.

Change one gain at a time. New gains take effect as soon as TunerStudio sends them, but you have to burn to keep them.

1. **Tune the open loop part first.** The closer it is by itself, the less the PID has to do.
2. **Set the limits.** Start with a narrow min and max, so that a bad gain can't do much harm. If the output keeps reaching them later, widen them.
3. **Set I and D to 0, and P to a small value.** Check that the I term reads 0 (see the note below).
4. **Raise P until the output starts to oscillate.** Use large steps, up to double each time. After each one, make a step change in the target or the load and watch the response.
5. **Halve P.**
6. **Raise I until the measured value settles on the target in a reasonable time.** If it starts to overshoot or swing slowly, reduce I.
7. **If it still overshoots, add a little D.** If the output gets noisy, reduce D. Many PIDs work well with no D at all.
8. **Test other conditions.** Try small and large steps, hot and cold, and different RPM and loads. Gains that are only just stable in one condition often oscillate in another, so leave some margin.

:::note
If you set I to 0, the I term stops changing but keeps what it has already built up. To clear it:

- **Throttle:** burn.
- **Idle air and alternator:** stop the engine.
- **VVT:** let cam control switch off, for example with the target at rest.
- **Boost:** with closed loop running, let MAP drop below **Enable closed loop above**.

:::

For the electronic throttle, [autotune](/Air-Path/ETB/ETB-PID#autotune) can find starting gains for you. For VVT, the [target bump](/Air-Path/VVT#target-bump) buttons make a clean step to tune against.

## Checking it works

Log the target, the measured value and the PID terms together. The terms are logged as **etbStatus_**, **boostStatus_**, **wastegateDcStatus_**, **idleStatus_** or **alternatorStatus_**, followed by **pTerm**, **iTerm**, **dTerm**, **output** or **error**. For VVT, they are **VVT_B1I_pidState_pTerm** and so on for each cam. For idle timing, log **Idle: Timing adjustment**.

With a good tune, the measured value follows a step quickly with little overshoot. In steady conditions the error averages about zero, and the I term is steady and well inside its limits. A large steady I term means the open loop part is wrong.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Runs away to one end | Output or sensor direction is backwards |
| Fast oscillation | P or D too high |
| Slow swinging around the target | I too high for the amount of P |
| Settles short of the target | I too low, or the output or I term is at its limit |
| Large overshoot after being off target for a while | Windup. Tighten the iTerm limits or reduce I |
| Slow to respond | P too low, or min and max too narrow |
| Output jitters while the target is steady | D too high, or a noisy sensor |
| Good in one condition, oscillates in another | Gains too close to the edge, or the open loop part is wrong there |

## Related

- [Lua `Pid`](/Lua/Lua-Scripting#pid), for your own closed loop control in a script
- [How a PID controller works](https://en.wikipedia.org/wiki/PID_controller#Fundamental_operation) (Wikipedia)
