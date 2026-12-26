# Fault Codes

FOME reports problems as OBD-II style fault codes (DTCs). Most of them are standard `P0xxx`/`P2xxx` codes with their usual meanings, so a code you see here means roughly what it would mean on a factory ECU.

## Reading a code

There are three places a fault shows up, and they don't all show the same thing (see [What shows where](#what-shows-where)).

### In TunerStudio

The **Last error** gauge shows the most recent warning. **Error#1** to **Error#8** show the first eight different codes since the ECU powered up, so a ninth is only seen in **Last error**. **They are shown as a plain decimal number, not as a `P` code.** To convert, read the decimal number as hexadecimal — those digits are the P-code:

| TunerStudio shows | Read as hex | Fault code |
| :--- | :--- | :--- |
| 263 | 0x107 | P0107 |
| 279 | 0x117 | P0117 |
| 822 | 0x336 | P0336 |
| 8501 | 0x2135 | P2135 |

The tables below list both forms, so you can just look up the number you see.

The FOME console also prints a plain-English line when the fault happens, for example `WARNING: Sensor fault: Clt input too low`. That's usually faster to read than the code.

### On the check engine light

If **MIL/Check Engine output** is assigned, it blinks stored codes out as **hexadecimal** digits, with a gap between digits and 5 seconds between codes. Each digit is blinked `n+1` times, so `0` is one blink and `7` is eight blinks. The leading zero is skipped: P0107 blinks as 2, 1, 8.

The light also comes on for 3 seconds at power-up. With no codes stored, it stays on while the engine isn't running and goes off once it is.

### Over CAN

FOME answers OBD-II service `0x03` (read stored DTCs) on the CAN bus, so a generic scan tool will read the codes normally. Pending and permanent DTCs (services `0x07` and `0x0A`) are not supported.

### What shows where

Most codes reach all three. The exceptions:

| Codes | Where you see them |
| :--- | :--- |
| P0090, P0612, P0704, P2226, P2227, P2900, P2901 | Console and TunerStudio only. Not stored, so not on the MIL or a scan tool |
| P0327, P0332, P0336, P0341, P0346, P0366, P0386 | MIL and scan tool only. No console message or TunerStudio gauge |
| P0340, P0345, P0365, P0385 | If the cam has no signal at all, MIL and scan tool only. If it pulses but never gives a valid position, all three |
| P0642, P0652 on Proteus | MIL and scan tool only |

## When codes are set

Sensor, injector, ignition, trigger, cam and knock checks only start once the ECU has been powered for a second, and the ignition has been on and the battery at 7 V or more for 5 seconds.

A code from these checks is stored once the fault has lasted about a second. A sensor's console message and TunerStudio gauge appear straight away, so a brief glitch can show there without storing a code.

## Clearing codes

Codes live in RAM only, so **power cycling the ECU clears them**. Nothing is written to flash, and codes do not survive a reboot.

Stored codes latch until reboot, even if the sensor starts reading correctly again. The exception is the 5V supply codes, which clear when the supply recovers.

## Choosing what a code does

Several codes have a configurable severity, set in TunerStudio next to the relevant sensor's settings (look for a "DTC Pxxxx severity" field, or **Dead sensor severity** for knock):

- **Warning only**: the fault is reported and the code is stored, so the MIL blinks it.
- **Ignore**: the code is suppressed entirely. No console message, no TunerStudio code, nothing stored and nothing on the MIL.

*Ignore* only silences the report. The ECU still treats the sensor as failed. Use it for codes that are noise on your setup, for example the cam sensor codes on an engine where the cam signal is intentionally marginal.

Codes without a severity setting are always reported.

## Sensor circuit codes

Only sensors with an input assigned are checked. "Low" and "High" mean the reading is outside the range that could be real, which is almost always wiring, not calibration. For temperature sensors that also includes a calculated temperature below -50 °C or above 250 °C.

"Timeout" means readings stopped arriving from a sensor that had been working. A sensor that has never produced a reading since power-up sets no code. This matters mostly for [flex sensors](/Sensors-And-Gauges/Fuel-Sensors/Flex-Fuel-Sensor).

| Code | Dec | Meaning | What to check |
| :--- | :--- | :--- | :--- |
| P0101 | 257 | MAF signal timeout | Readings stopped arriving |
| P0102 | 258 | MAF input below `mafMinVoltage` | Short to ground, open signal wire, or **Minimum MAF voltage** set too high for your sensor |
| P0103 | 259 | MAF input above `mafMaxVoltage` | Short to 5V, open ground on the MAF, or **Maximum MAF voltage** set too low |
| P0106 | 262 | MAP signal timeout | Readings stopped arriving |
| P0107 | 263 | MAP below the configured minimum | Short to ground, broken signal wire, or MAP **Low value threshold** set too high for your sensor |
| P0108 | 264 | MAP above the configured maximum | Short to 5V, missing sensor ground, or MAP **High value threshold** set too low for a boosted engine |
| P0110 | 272 | IAT signal timeout | Readings stopped arriving |
| P0112 | 274 | IAT input below 0.05V | Sensor shorted to ground, or a short in the harness |
| P0113 | 275 | IAT input above 4.9V | Open circuit — unplugged sensor, broken wire, or missing bias resistor |
| P0115 | 277 | CLT signal timeout | Readings stopped arriving |
| P0117 | 279 | CLT input below 0.05V | Sensor or harness shorted to ground |
| P0118 | 280 | CLT input above 4.9V | Open circuit — unplugged sensor or broken wire |
| P0120 | 288 | TPS1 primary timeout | Readings stopped arriving |
| P0122 | 290 | TPS1 primary below **TPS minimum valid value** | Open or shorted signal wire, or closed-throttle calibration is wrong |
| P0123 | 291 | TPS1 primary above **TPS maximum valid value** | Short to 5V, or wide-open calibration is wrong |
| P0176 | 374 | Flex sensor signal stopped for 30 seconds | Sensor unplugged, broken wire, or a failed sensor. A sensor that was already dead at power-up sets no code |
| P0178 | 376 | Flex frequency too low (\<45 Hz) | Marginal signal, noise, or a failing sensor |
| P0179 | 377 | Flex frequency too high (>155 Hz) | Failing sensor, or methanol contamination in the fuel |
| P0196 | 406 | Oil temperature signal timeout | Readings stopped arriving |
| P0197 | 407 | Oil temp input below 0.05V | Sensor or harness shorted to ground |
| P0198 | 408 | Oil temp input above 4.9V | Open circuit — unplugged sensor or broken wire |
| P0220 | 544 | TPS1 secondary timeout | Readings stopped arriving |
| P0222 | 546 | TPS1 secondary too low | Open or shorted wire on the second TPS channel |
| P0223 | 547 | TPS1 secondary too high | Short to 5V on the second TPS channel |
| P0225 | 549 | TPS2 primary timeout | See P0120, for the second throttle body |
| P0227 | 551 | TPS2 primary too low | See P0122 |
| P0228 | 552 | TPS2 primary too high | See P0123 |
| P0521 | 1313 | Oil pressure signal timeout | Readings stopped arriving |
| P0522 | 1314 | Oil pressure below sensor range | Short to ground or broken signal wire |
| P0523 | 1315 | Oil pressure above sensor range | Short to 5V, or the sensor's configured pressure range is too small |
| P2120 | 8480 | TPS2 secondary timeout | See P0220, for the second throttle body |
| P2122 | 8482 | TPS2 secondary too low | See P0222 |
| P2123 | 8483 | TPS2 secondary too high | See P0223 |
| P2125 | 8485 | Pedal primary timeout | Readings stopped arriving |
| P2127 | 8487 | Pedal primary too low | Open or shorted pedal signal wire, or bad closed-pedal calibration |
| P2128 | 8488 | Pedal primary too high | Short to 5V, or bad full-travel calibration |
| P2130 | 8496 | Pedal secondary timeout | Readings stopped arriving |
| P2132 | 8498 | Pedal secondary too low | Open or shorted wire on the second pedal channel |
| P2133 | 8499 | Pedal secondary too high | Short to 5V on the second pedal channel |

### Redundancy correlation codes

Redundant sensor pairs (TPS and pedal) are cross-checked against each other. If the two channels disagree by more than 5%, the combined sensor is invalidated:

| Code | Dec | Meaning |
| :--- | :--- | :--- |
| P2135 | 8501 | TPS1 primary and secondary disagree |
| P2136 | 8502 | TPS2 primary and secondary disagree |
| P2137 | 8503 | Pedal primary and secondary disagree |

A correlation fault almost always means one of the two channels has drifted, is noisy, or was calibrated against the wrong end of its travel. Log both raw channels and compare them across the whole range of travel — they should track each other everywhere, not just at idle.

:::warning
On an electronic throttle car, a throttle correlation fault switches that throttle's motor off, and a pedal correlation fault makes the pedal read 0 %. Fix it before driving.
:::

## Actuator codes

| Code | Dec | Meaning | What to check |
| :--- | :--- | :--- | :--- |
| P0244 | 580 | Electric wastegate jammed: its position stayed further from target than **Jam detection error max** for **Jam detection timeout period**. The wastegate motor is switched off until reboot | Wastegate linkage binding or seized, wastegate position sensor calibration, motor wiring, or wastegate PID gains far too low |
| P2119 | 8473 | Electronic throttle jammed: its position stayed further from target than **Jam detection error max** for **Jam detection timeout period**. Both throttle motors are switched off and fuel is cut above 1500 RPM until reboot | Something blocking the throttle plate, TPS calibration, motor wiring, or a target the throttle can't reach. See [Electronic Throttle](/Air-Path/ETB/ETB-Setup) |

## Trigger and cam codes

| Code | Dec | Meaning | What to check |
| :--- | :--- | :--- | :--- |
| P0336 | 822 | More than 50 crank trigger decode errors in one run | Noise on the crank signal, wrong trigger wheel selected, bad sensor gap, or a damaged reluctor |
| P0340 | 832 | Bank 1 intake cam: no signal or valid position | Cam sensor unplugged, wrong input pin, or no signal reaching the ECU while the crank signal is fine |
| P0341 | 833 | Bank 1 intake cam: more than 50 decode errors | Noisy or intermittent cam signal, or the wrong VVT mode selected |
| P0345 | 837 | Bank 2 intake cam: no signal or valid position | As P0340 |
| P0346 | 838 | Bank 2 intake cam: more than 50 decode errors | As P0341 |
| P0365 | 869 | Bank 1 exhaust cam: no signal or valid position | As P0340 |
| P0366 | 870 | Bank 1 exhaust cam: more than 50 decode errors | As P0341 |
| P0385 | 901 | Bank 2 exhaust cam: no signal or valid position | As P0340 |
| P0386 | 902 | Bank 2 exhaust cam: more than 50 decode errors | As P0341 |

Crank and cam codes aren't checked while the engine is stopped, or while it's running below the **Cranking RPM limit**, so a stalling engine doesn't set a code on the way down. Cam codes are only checked for cam inputs that have a pin assigned, once the crank trigger has synced more than 20 times.

## Knock sensor codes

| Code | Dec | Meaning |
| :--- | :--- | :--- |
| P0327 | 807 | Knock sensor 1 signal too low |
| P0332 | 818 | Knock sensor 2 signal too low |

Set when, with software knock enabled and the engine running, a knock input's level stays below **Dead sensor threshold** for longer than **Dead sensor timeout**. This includes a sensor that never read above the threshold at all. A healthy sensor reads roughly -50 to -20 dBv, and a disconnected one sits near the noise floor, below -80 dBv. Check the sensor connector, the shield ground, and the sensor's mounting torque. Setting **Dead sensor timeout** to 0 disables the check. See [Knock Sensing](/Ignition/Knock-Control).

## Injector and ignition circuit codes

| Code | Dec | Meaning |
| :--- | :--- | :--- |
| P0201–P0212 | 513–530 | Injector circuit 1–12 fault |
| P0351–P0362 | 849–866 | Ignition circuit 1–12 fault |

These require a board with smart driver chips capable of reporting output diagnostics — boards without them never set these codes. The TunerStudio console message includes the specific fault the driver reported (open load, short to ground, short to battery, over temperature). Check the injector or coil connector and the wiring to it first.

## Power supply and system codes

| Code | Dec | Meaning | What to check |
| :--- | :--- | :--- | :--- |
| P0612 | 1554 | Main relay fault | The main relay voltage sense input reads more than 3V below battery voltage, 0.5 s after the relay was commanded on. Check the relay, its fuse, and the wiring to the ECU's main relay feed |
| P0642 | 1602 | 5V sensor supply below 4.75V | A sensor is overloading or shorting the 5V rail. Unplug sensors one at a time to find it. On boards that measure the supply voltage, sensor checking pauses while it's out of range |
| P0643 | 1603 | 5V sensor supply above 5.25V | ECU internal regulator problem, or something back-feeding the 5V rail |
| P0652 | 1618 | Second 5V sensor supply low | As P0642, for boards with a second sensor supply (Proteus) |
| P2900 | 10496 | Wideband controller 1 fault | The controller is reporting a fault of its own. The console message names it — usually sensor heater, sensor open, or overheating |
| P2901 | 10497 | Wideband controller 2 fault | As P2900. Controllers 3 and 4 also report this code |

P2900 and P2901 are FOME-specific codes, not standard OBD codes.

## Other warnings

These don't stop the engine.

| Code | Dec | Meaning |
| :--- | :--- | :--- |
| P0090 | 144 | Injector compensation is set to use a fuel pressure sensor, but no sensor is configured |
| P0704 | 1796 | Clutch up and down switches are both on |
| P2226 | 8742 | With **Use fixed baro corr from MAP** on: the engine was turning at power-up, or MAP wasn't between 60 and 110 kPa, so MAP wasn't used as barometric pressure |
| P2227 | 8743 | The barometric correction table gave an invalid value, so no correction was applied |

## Configuration errors

These are *fatal*: the ECU refuses to run the engine and TunerStudio shows a critical error banner with a message explaining the problem. Most mean the tune or setup is wrong, not that hardware failed. Fix what the message names and reboot.

| Code | Dec | Meaning |
| :--- | :--- | :--- |
| P0111 | 273 | Thermistor calibration points are not in ascending temperature order |
| P0121 | 289 | Throttle/pedal configuration problem — open and closed calibration voltages too close together, a redundant pair that isn't actually redundant, both channels of a "redundant" pair wired to one sensor, or a failed ETB auto-calibrate (the throttle didn't move during calibration) |
| P0606 | 1542 | General ECU fault. Used for internal assertion failures and for prompting a power cycle after applying a preset. The console message says what happened |
| P2158 | 8536 | An invalid CAN DBC was selected for CAN vehicle speed input |
| P2902 | 10498 | A wideband controller's firmware doesn't match this FOME build. Update the controller. FOME-specific code |

## Internal codes (6000 and above)

Codes numbered 6000 and up are FOME internal diagnostics, not OBD codes. They're rarely actionable: they indicate either a firmware bug or a configuration so far out of range that the firmware couldn't cope.

If you see one, the TunerStudio console message next to it is the useful part. Report the code together with that message and your tune on the [Discord](https://discord.gg/GXPEbcM) `#firmware` channel.
