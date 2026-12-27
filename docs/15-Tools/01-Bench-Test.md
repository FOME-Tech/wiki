# Bench Test & Commands

Test every input and output before the first start, and after any wiring change. The bench test buttons switch relays, valves and lights, so you can check the wiring without running the engine. For inputs, compare the TunerStudio gauges with values you know.

The buttons are under **Controller > Bench test**. Injectors and coils have their own pages: [Injector Testing](/Fuel/Injectors/Injector-testing) and [Ignition Coil Test](/Ignition/Ignition-Settings/Ignition-coil-testing).

:::warning
Most of these buttons work even with the engine running. Before you press one:

- Stop the engine and put the car in neutral or park.
- Check that nobody is working on the car.
- Keep clear of fans, belts and the starter.

:::

## Testing outputs

Before you start:

- Assign the output in its own settings dialog and burn. A button for an unassigned output does nothing.
- Give the ECU, relays and valves 12 V. USB alone powers the ECU, but not the devices it switches.
- Run one test at a time. If you press another button during a test, some tests wait for the first one to finish.

:::warning
**Starter Relay** cranks the engine for up to 6 seconds, and doesn't check for neutral or the clutch. Put the car in neutral or park first. To stop it early, press **Abort test**.
:::

| Button | What it does |
| --- | --- |
| Main Relay | Turns the main relay on for 1 second. With the ignition on it's already on, so test it with the ignition off and the ECU on USB. If the board doesn't control the main relay, the button turns the output off for 1 second instead |
| Fuel pump on | Runs the pump until you press **Fuel pump off** or the ECU restarts, even with the ignition off |
| Fuel pump off | Cancels **Fuel pump on**. It doesn't stop the pump while it primes or while the engine runs |
| Cooling Fan, Cooling Fan 2 | Runs the fan for 3 seconds. A PWM fan runs at the duty from its table, so if the table gives 0 %, it doesn't turn |
| A/C Relay | Turns the relay on for 3 seconds. Only works with the engine stopped |
| Check Engine | Blinks the [check engine light](/Outputs/Check-Engine-Light) for 16 seconds, half a second on and half a second off |
| Idle Air Valve | Drives the idle solenoid, or both solenoids if there are two, for 3 seconds. Uses the position that idle control asks for. Doesn't move a stepper. See [Idle Hardware](/Idle-Control/Idle-Hardware) |
| HPFP Valve | Pulses the valve of the high-pressure fuel pump (direct injection) for 20 ms at a time. **Iterations** and **Off time** in the **Injector test** dialog set the number of pulses and the gap between them |
| Starter Relay | Turns the starter output on for 6 seconds, or until the engine starts. Only works with the engine stopped |

**Abort test** stops the running test and turns its output off. It has no effect on the fuel pump, fan, main relay or idle valve buttons.

There are no buttons for the tachometer, boost, VVT or [GPPWM](/Outputs/GPPWM) outputs. To check the tachometer, use its [startup sweep](/Outputs/Tacho#startup-sweep).

## Testing inputs

Switch the ignition on, but don't start the engine. Then check each sensor you have fitted:

| Input | What to do | What good looks like |
| --- | --- | --- |
| Battery | Measure at the battery with a multimeter | **Battery** agrees within a few tenths of a volt |
| [Coolant](/Sensors-And-Gauges/Temperature-Sensors/CLT) and [intake air](/Sensors-And-Gauges/Temperature-Sensors/IAT) temperature | Let the engine sit overnight | **Coolant temp** and **Intake air temp** both close to the outside air temperature |
| [MAP](/Sensors-And-Gauges/Pressure-Sensors/MAP) | Nothing, engine stopped | Local air pressure: about 100 kPa at sea level, less at altitude |
| [Throttle](/Sensors-And-Gauges/General-Sensors/TPS) and [pedal](/Sensors-And-Gauges/Driver-Controls-And-Feedback/APP) | Move slowly from closed to wide open | About 0 % to 100 %, with no jumps |
| [Brake](/Sensors-And-Gauges/Driver-Controls-And-Feedback/Brake), [clutch](/Sensors-And-Gauges/Driver-Controls-And-Feedback/Clutch) and [A/C](/Outputs/Air-Conditioning-Settings) switches | Operate each one | The **Brake down**, **Clutch Up**, **Clutch down** or **AC Switch on** indicator changes |
| Crank and cam | Crank with fuel and ignition disabled | Steady RPM and no **Trigger ERR**. See [Trigger Troubleshooting](/Base-Engine/Trigger/Trigger-Troubleshooting) |

If an analog sensor reads wrong, look at its raw voltage. The gauges are in the **Sensors - Raw** category, and the log channels start with **Raw:**.

| Raw voltage | Likely cause |
| --- | --- |
| Doesn't change when the sensor does | Wrong input channel |
| Stuck near 5 V | Temperature sensor unplugged, or a signal shorted to 5 V |
| Stuck near 0 V | Signal shorted to ground. For a pressure or position sensor, also unplugged or missing its 5 V supply |
| Changes correctly, but the gauge is wrong | Calibration |

## Commands

The same dialog has some buttons that aren't tests. You rarely need them.

| Button | What it does |
| --- | --- |
| Stop Engine | Cuts fuel for 5 seconds |
| Write Config | Don't use this with the engine running, because the ECU can freeze while it writes. Saves the ECU's present settings to its memory immediately. A normal burn does this for you, and on most ECUs it waits for the engine to stop first |
| Force resync | Makes the ECU assume that it knows which stroke the engine is on, without a cam signal. Use it only for bench tests with the [ECU stimulator](/Base-Engine/Trigger/Trigger-Troubleshooting#ecu-stimulator). On a real engine, the ECU can be a full crank turn out |
| Reset ECU | Restarts the ECU. You lose any changes you haven't burned, and a running engine stops |
| Reset to DFU | Restarts into the processor's built-in recovery mode. See [Flashing Software Notes](/Tools/Flashing-Software-Notes) |
| Reset to OpenBLT | Restarts into the firmware update mode. The FOME console's [normal update](/Intro-Start-Here/HT-Updating-The-Firmware) does this for you |
| No flash Burn mode | Until the next restart, a burn applies your changes but doesn't save them. You lose them when the ECU restarts |

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Nothing happens on any button | No 12 V supply to the relays |
| One output does nothing | Output not assigned, wrong pin, blown fuse, or a wiring fault |
| Output is on when it should be off, and goes off during the test | Wrong **Output mode** (inverted) |
| Relay clicks but the device doesn't run | Fault on the switched side of the relay: fuse, relay contacts, ground or the device |
| Injector, coil, A/C or starter test does nothing, but other relays work | The ECU doesn't see the engine as stopped. Check that RPM is 0 and the ECU stimulator is off |

## Related

- [Injector Testing](/Fuel/Injectors/Injector-testing)
- [Ignition Coil Test](/Ignition/Ignition-Settings/Ignition-coil-testing)
- [Performing a Safe First Start](/Intro-Start-Here/HT-First-Start-Safely)
- [Fuel Pump Control](/Outputs/Fuel-Pump-Relay)
- [Fan Settings](/Outputs/Fan-Control)
- [Main Relay](/Outputs/Main-Relay)
- [Check Engine Light](/Outputs/Check-Engine-Light)
