# Tips and Tricks

## Settings Apply When You Burn

Settings take effect as soon as you burn. You don't need to power cycle the ECU after changing them. A few settings only take effect after a restart, mostly the pins and hardware setup for H-bridges (electronic throttle and some idle steppers), SPI buses and onboard chips. TunerStudio prompts you to power cycle after the burn when a change needs one.

If TunerStudio shows **Reboot required**, a problem in the tune stopped the ECU from starting fully. Fix the problem, burn, then power cycle the ECU.

## Always Have a Main Relay

The main relay is an essential component of the FOME ECU system. It is responsible for delivering power to the ECU when the key is turned on. Without the main relay, the ECU would not receive any power and would not be able to function properly.

### Why Use a Main Relay?

Using a main relay has several benefits. First, it helps to protect the ECU from power surges and voltage spikes that can occur when the engine is starting. Second, it allows for a more secure and stable connection between the ECU and the power source, which can help to prevent electrical interference and noise.

It's important to note that the wiring of the main relay may vary depending on the specific ECU and vehicle configuration. Always refer to the manufacturer's instructions and wiring diagrams when installing the main relay to ensure proper installation and operation.

## Tune Sensors While Powered From +12V

Not all boards, perhaps most even, do not provide a fully re-buffed +5 volt supply when powered by e.g. only USB.  Therefor, losses from the host supply will leave the +5 volt rail available to sensors drooping in comparison to when powered by a running engine (+12 volt available).  Tuning in this manner will likely cause a significant difference in readings compared to a fully powered ECU.

## Why Do I Have XYZ Error?

Check error code and compare to this list (grab list out of firmware)

## Table Axis

Make sure these are always numerically ascending (i.e. 1, 2, 3; not 1, 1, 3; not 1, 3, 2).

If you have these going from a large number to a smaller, stuff is not going to work.
