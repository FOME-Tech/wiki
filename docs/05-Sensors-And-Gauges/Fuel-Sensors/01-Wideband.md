# Wideband O2 Sensor

A wideband oxygen sensor measures the air-fuel mixture in the exhaust, as lambda, over a much wider range than a narrowband sensor. You need one to tune the fuel tables and to use [closed loop fuel correction](/Fuel/Fuel-Settings/Closed-Loop-Fuel) or [lambda protection](/Limits-And-Protections/Lambda-Protection). The sensor (commonly a Bosch LSU 4.9) is always driven by a wideband controller, which sends the reading to the ECU as a voltage or over CAN.

Settings are under **Sensors > Wideband O2 sensor**.

## How it works

The sensor heats itself to a working temperature of roughly 780 °C. The controller runs the heater, and pumps oxygen into or out of a small cavity in the sensor to hold its sensing cell (the Nernst cell) at 0.45 V. The current needed to do that gives lambda.

**Wideband controller type** selects how the ECU gets the reading:

| Type | Use for | Channels |
| --- | --- | --- |
| Analog | Any controller with a voltage output | **Lambda 1** and **Lambda 2** |
| FOME Internal (CAN) | A controller running the [FOME wideband firmware](https://github.com/mck1117/wideband), either built in to the ECU (some have more than one) or a [separate module](/Hardware/Aux-Hardware/Wideband-Module) | **Lambda 1** to **Lambda 4** |
| AEM X-Series (CAN) | AEM X-Series controllers over CAN | **Lambda 1** to **Lambda 4** |

The CAN types need both **CAN read enabled** and **CAN write enabled**. TunerStudio greys out the type selector without them, and the ECU raises a critical error if they are turned off while a CAN type is selected.

The ECU tells FOME controllers when to heat: while the engine is running, not while it is stopped or cranking. No reading before start-up is therefore normal. Other controllers manage their own heaters.

### Which features use which channel

- [Lambda protection](/Limits-And-Protections/Lambda-Protection) and TunerStudio VE Analyze use **Lambda 1** only.
- [Closed loop fuel correction](/Fuel/Fuel-Settings/Closed-Loop-Fuel) uses **Lambda 1** for bank 1 and **Lambda 2** for bank 2.
- **Lambda 3** and **Lambda 4** are for display and logging.

## Settings

### Analog

| Setting | Units | Description |
| --- | --- | --- |
| Input channel 1 | - | Analog input wired to the controller for **Lambda 1** |
| Input channel 2 | - | Analog input for a second controller, **Lambda 2** |
| Heater output | - | On/off output that is on while the engine is running |
| Common O2 Controllers | - | Presets that fill in the four calibration values below |
| Low voltage / Low AFR | V / AFR | First point of the controller's output scale |
| High voltage / High AFR | V / AFR | Second point of the controller's output scale |
| Correction | AFR | Offset added to the reading. Positive reads leaner |

The calibration values appear once **Input channel 1** is set, and apply to both inputs.

All AFR values here are on the gasoline scale (lambda x 14.7), whatever fuel you burn. A controller outputting lambda 1.00 must read as 14.7, even on E85.

Some boards preselect **Input channel 1**.

### FOME Internal (CAN)

| Setting | Description |
| --- | --- |
| Set Index 0 / Set Index 1 | Gives every connected controller this index |
| Force O2 sensor heating | Heat the sensor without waiting for the engine to run |
| Lambda 1 bus to Lambda 4 bus | CAN bus the channel's controller is on: 1 is primary, 2 is secondary |
| index | Which controller on that bus feeds the channel |
| Update | Writes the wideband firmware that came with your ECU firmware to that channel's controller |

:::warning
**Force O2 sensor heating** shortens sensor life. Condensation in a cold exhaust can crack a hot sensing element.
:::

### AEM X-Series (CAN)

Only the **bus** and **index** fields apply. Index 0 listens on CAN ID 0x180, index 1 on 0x181, and so on. Set the controller's ID to match.

## Setup

Install the sensor in the exhaust as the sensor and controller makers direct. A leak upstream of it lets in air and reads falsely lean.

### Analog controller

1. Set **Wideband controller type** to **Analog**.
2. Wire the controller's output to an analog input and select it in **Input channel 1**.
3. Pick your controller in **Common O2 Controllers**, or enter two points from its manual.
4. Burn, then compare the ECU's reading with the controller's own gauge. If they differ by a steady amount, adjust **Correction**. A poor shared ground is a common cause.

### CAN controller

1. In the CAN settings, enable CAN read and write. Set the bitrate of the bus the controller is on to match the controller (500 kbps for FOME controllers).
2. Select the controller type, burn, and power cycle the ECU.
3. Set each channel's **bus** and **index** to match its controller.

To use two FOME controllers, give them different indexes: connect only one, press **Set Index 0** or **Set Index 1**, then repeat with the other.

:::warning
The **Set Index** buttons change every controller that is connected. If no controller answers, the ECU raises a critical error, so check that the controller is powered first. Set indexes and update firmware with the engine stopped.
:::

:::note
Power cycle the ECU after changing **Wideband controller type**. Changing from a CAN type to **Analog** can raise a critical error until you do.
:::

## Checking it works

- With a CAN type, the **WBO 1 Alive** to **WBO 4 Alive** indicators light while messages are arriving. Alive doesn't mean the reading is valid.
- Watch the **Lambda 1** gauge, and **Air/Fuel Ratio** for AFR on your fuel's scale. A reading of 0 means there is no valid reading.
- In analog mode, **Raw: AFR** is the input voltage for **Lambda 1**.
- A warm, well-tuned engine at idle and cruise should read close to the [target](/Fuel/Fuel-Settings/AFR-setting). During [deceleration fuel cut](/Fuel/Fuel-Settings/DFCO) the reading should go very lean, or to 0.

FOME controllers also log these for each channel (shown for channel 1):

| Channel | What to expect |
| --- | --- |
| WBO 1: Status code | 0 preheat, 1 warming up, 2 running, 3 failed to heat, 4 overheat, 5 underheat |
| WBO 1: Temperature | Around 780 °C once running with an LSU 4.9 |
| WBO 1: Nernst Voltage | Close to 0.45 V |
| WBO 1: ESR | Sensor resistance, which the controller uses to judge temperature |
| WBO 1: Heater duty / Pump duty | Drive levels for the heater and pump |
| WBO 1: Time since comms | Seconds since the last message |

A FOME controller only reports a valid reading once the sensor is at temperature, the Nernst voltage is within 0.1 V of 0.45 V and lambda is above 0.6.

## If it fails

A CAN reading becomes invalid while the sensor warms up, when the controller reports it isn't valid, or when messages stop arriving. An analog reading is only rejected if it works out below 0 or above 5 lambda, so an unplugged, unpowered or still warming controller can look like a real reading.

A built-in or module FOME controller reads up to about 2.0 lambda. Leaner than that, it may either go off scale or stay at 2.0, so don't count on the number.

While a reading is invalid:

- The gauges, logs and CAN outputs show 0.
- Closed loop correction for that bank pauses and holds its trim.
- Lambda protection doesn't act (**Lambda 1** only), so the engine is unprotected.
- Fuelling otherwise carries on from your tables.

A FOME controller fault (status 3 to 5) switches the sensor heater off and logs P2900 for **Lambda 1**, or P2901 for the other channels. It tries again after the engine has stopped (unless **Force O2 sensor heating** is on), or after a power cycle.

A FOME controller with incompatible firmware raises P2902, a critical error that stops the engine. Use **Update** to bring it up to date. See [Fault Codes](/Limits-And-Protections/Fault-Codes).

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Reads 0, **Alive** indicator off | Controller unpowered, CAN wiring or termination, wrong **bus**, **index**, type or bitrate |
| Reads 0 with **Alive** on | Engine not running, sensor still warming, controller fault, or mixture outside the measurable range |
| No reading until well after start | Controller powered from the fuel pump supply or similar, so it starts late. Otherwise normal warm-up |
| Status 3, failed to heat | Heater wiring, controller power supply or a dead sensor |
| Status 4, overheat (more than 100 °C above target) | Exhaust too hot at the sensor. Check the mounting position, then mixture and ignition timing |
| Status 5, underheat (more than 100 °C below target) | Heater or sensor wiring, or the sensor is being cooled |
| High Nernst voltage, reading 0 or very rich | Engine running very rich |
| Low Nernst voltage under normal running | Engine running very lean. Add fuel before loading it further |
| Reads rich during fuel cut | Leaking injector, or oil getting into the exhaust (engine or turbo) |
| Analog reading differs from the controller's gauge | Wrong preset or calibration, or ground offset |
| Critical error on **Set Index** | No controller answered |

## Related

- [Wideband module hardware](/Hardware/Aux-Hardware/Wideband-Module)
- [Target Lambda and AFR Tables](/Fuel/Fuel-Settings/AFR-setting)
- [Closed Loop Fuel Correction](/Fuel/Fuel-Settings/Closed-Loop-Fuel)
- [Lambda Protection](/Limits-And-Protections/Lambda-Protection)
- [Air Fuel Ratio](/Fundamentals-Of-Tuning/AFR)
