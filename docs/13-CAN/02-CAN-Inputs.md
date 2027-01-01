# CAN Inputs

FOME can take some of its inputs from CAN instead of from wires: vehicle and wheel speed from an ABS module, acceleration and yaw rate, switch states, and exhaust gas temperatures. Settings are under **Sensors > Vehicle speed sensor**, **Controller > CAN Virtual Input Pins** and **Controller > CAN Bus**.

All of them need **CAN read enabled**, set up as described in [CAN Bus and Dash Protocols](/CAN/Dash-Protocols#setup). They listen on both CAN buses.

For widebands over CAN, see [Wideband](/Sensors-And-Gauges/Fuel-Sensors/Wideband) and [Wideband Module](/Hardware/Aux-Hardware/Wideband-Module). For any other device, a [Lua script](/Lua/Lua-Scripting#can-bus) can receive and decode its messages.

## CAN vehicle speed

Settings are under **Sensors > Vehicle speed sensor**, in **CAN Vehicle Speed**.

| Setting | Units | Description |
| --- | --- | --- |
| Enable CAN VSS | - | Take vehicle speed from the ABS module |
| Convert wheel to vehicle speed | - | **Disable** uses the module's own vehicle speed. **Average fronts**, **Average rears** or **Average all 4** calculate it from wheel speeds |
| CAN VSS type | - | Which module to decode |
| CAN VSS scaling | ratio | Multiplies vehicle and wheel speeds |

What each type provides:

| CAN VSS type | Vehicle speed | Wheel speeds | Brake pedal | Accelerations and yaw |
| --- | --- | --- | --- | --- |
| BMW_e46 | Yes (rear wheel average) | No | No | No |
| W202 | Yes | No | No | No |
| BMW E8x/E9x MK60e5 | Yes | Yes | Yes | Yes |
| MX-5 NC | No | Yes | No | No |
| AUMOVIO MK 100 UHP | Yes | Yes | Yes | Yes |

:::note

With **MX-5 NC**, choose one of the average options, or there is no vehicle speed. With **BMW_e46** or **W202**, leave **Convert wheel to vehicle speed** on **Disable**, for the same reason.

:::

The brake pedal state from the ABS module is used when no **Brake pedal switch** input is configured.

### Setting up CAN speed

1. If a wired speed sensor was configured, set its **Input** to **NONE** and burn. Do this first, because the wired settings are hidden once CAN VSS is on.
2. Turn on **Enable CAN VSS** and pick **CAN VSS type**.
3. Set **Convert wheel to vehicle speed**. Averaging the undriven wheels keeps wheelspin out of the reading.
4. Set **CAN VSS scaling** to 1. Burn.
5. Drive at a steady speed, compare with GPS, and adjust the scaling by the ratio of GPS speed to indicated speed.

:::warning

If the wired speed sensor **Input** is still set when CAN VSS is on, two sensors supply vehicle speed and the ECU raises a critical error.

:::

## IMU

Longitudinal, lateral and vertical acceleration and yaw rate can come from a standalone sensor or from a supported ABS module. Settings are under **Controller > CAN Bus**.

| Setting | Units | Description |
| --- | --- | --- |
| inertia measurement unit | - | **None**, or **MM5.10** for the Bosch MM5.10 sensor. Ignore the **INVALID** entries |

- **Standalone sensor:** select **MM5.10**.
- **From the ABS module:** leave this on **None**, turn on **Enable CAN VSS** and select **BMW E8x/E9x MK60e5** or **AUMOVIO MK 100 UHP**. On the BMW module, longitudinal acceleration is only sent by cars whose stability control provides it, and vertical acceleration isn't read.

Lateral and longitudinal acceleration can be used as [General Purpose PWM](/Outputs/GPPWM) axes.

## CAN Virtual Input Pins

Eight virtual switch inputs, each following one bit of a CAN message. Use them for something like a clutch switch or a steering wheel button that is already on the bus. Proteus and Atlas offer them as **CAN 1** to **CAN 8** in switch input lists, such as **Brake pedal switch**.

Settings are under **Controller > CAN Virtual Input Pins**. The columns are the settings and the rows are **CAN input 1** to **CAN input 8**.

| Setting | Units | Description |
| --- | --- | --- |
| CAN ID | - | ID of the message, in decimal |
| Byte | - | Byte of the message, 0 to 7 |
| Bit | - | Bit in that byte, 0 (least significant) to 7 |
| Timeout (sec) | s | How long without the message before the default is used |
| Default value | - | 0 (off) or 1 (on) |

### Setting up a virtual input

1. Find the message and bit, from a DBC file for the car or by watching the bus in the FOME console with **Verbose Can** on (**Verbose Can2** for the secondary bus).
2. Enter **CAN ID** (converted to decimal), **Byte** and **Bit**.
3. Set **Timeout (sec)** to several times the message's repeat interval, for example 0.5 s for a message sent every 100 ms.
4. Set **Default value** to the safe state for whatever the input controls.
5. Select the matching **CAN 1** to **CAN 8** as the input of the feature that needs it, and burn.

:::warning

A **Timeout (sec)** of 0 doesn't disable the timeout. The input then reads **Default value** all the time.

:::

## EcuMaster EGT to CAN

An EcuMaster EGT to CAN module supplies EGT 1 to EGT 8. Turn on **Enable EcuMaster EGT to CAN** under **Controller > CAN Bus** and enter the module's first CAN ID, in decimal, in **EcuMaster EGT to CAN base address**. The module's messages must use little endian (Intel) byte order.

The module claims all eight EGT channels, so don't use it together with **Enable MAX31855 EGT** (under **Sensors > EGT**). Two sources for one channel is a critical error.

## Checking it works

- **CAN: Rx** should be counting.
- Speed shows as **Vehicle Speed**, and wheel speeds as **Wheel speed: LF**, **RF**, **LR** and **RR**.
- The IMU shows as **Accel: Lateral**, **Accel: Longitudinal**, **Accel: Vertical** and **Gyro: Yaw rate**.
- Test a virtual input through the feature using it, for example the **Brake down** indicator.

## If it fails

Values from CAN expire if their messages stop: vehicle speed, wheel speeds, the ABS brake state and EGT after 0.5 s, and accelerations and yaw rate after 0.25 s. Messages that the ABS module itself marks as invalid are ignored for most signals.

Once vehicle speed is lost, features see 0 kph. For example, fuel cut on deceleration stops if it has speed limits set, and idle control can treat a moving car as stopped. Fan shut-off above a set speed no longer applies, so the fans run as they would at a standstill.

A virtual input returns to its **Default value** after its timeout.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Nothing from CAN, **CAN: Rx** not counting | **CAN read enabled** off or not burned, wrong **Bitrate** or wiring |
| Critical error about duplicate sensor registration | Wired speed sensor **Input** still set. Turn **Enable CAN VSS** off to show the **Input** setting, set it to **NONE**, then turn **Enable CAN VSS** on again and burn. Power cycle the ECU to clear the error |
| CAN received but no speed | Wrong **CAN VSS type**, or the wrong **Convert wheel to vehicle speed** choice for that type |
| Speed consistently high or low | **CAN VSS scaling** |
| Virtual input stuck | **Timeout (sec)** is 0 or shorter than the message interval, or wrong **CAN ID**, **Byte** or **Bit** |

## Related

- [CAN Bus and Dash Protocols](/CAN/Dash-Protocols)
- [Vehicle Speed Sensor](/Sensors-And-Gauges/General-Sensors/VSS)
- [Gear Detection](/Sensors-And-Gauges/General-Sensors/Gear-Detection)
- [Brake](/Sensors-And-Gauges/Driver-Controls-And-Feedback/Brake)
