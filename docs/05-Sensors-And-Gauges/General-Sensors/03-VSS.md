# Vehicle Speed Sensor

FOME reads road speed either from a pulse sensor wired to the ECU or from the car's CAN bus. You need it for gear detection, for DFCO, idle, fan and launch settings that depend on road speed, and for a speedometer output.

Settings are under **Sensors > Vehicle speed sensor**, in the **Speed sensor** and **CAN Vehicle Speed** panels. Use one source only.

## How it works

### Wired sensor

The sensor gives a pulse train and the ECU counts its falling edges. It measures the pulse frequency over **Averaging window** and converts it to speed using the number of pulses per kilometre: **Wheel revolutions per kilometer** x **Speed sensor gear ratio** x **Speed sensor tooth count**.

If pulses are further apart than the window, the ECU measures from the previous pulse instead. When the next pulse is late, the reading starts to fall, and after 2 seconds without one it reads 0. A stopped car therefore reads 0, which is a normal reading and not a fault.

### CAN

The ECU takes the speed from the messages of the selected ABS or chassis module, either the module's vehicle speed or an average of its wheel speeds, and multiplies it by **CAN VSS scaling**. [CAN Inputs](/CAN/CAN-Inputs) covers the CAN setup.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Input | - | Digital input the wired sensor is connected to. Leave unset if there is none |
| Averaging window | ms | Time the pulse frequency is averaged over |
| Wheel revolutions per kilometer | revs/km | Turns per km of the wheels the sensor reads. Shared with gear detection |
| Speed sensor gear ratio | ratio | Turns of the sensor's shaft per turn of the wheels |
| Speed sensor tooth count | count | Pulses per turn of the sensor's shaft |
| Enable CAN VSS | - | Take vehicle speed from CAN |
| Convert wheel to vehicle speed | - | Which wheel speeds to average into vehicle speed, or **Disable** to use the module's own vehicle speed |
| CAN VSS type | - | Which module's messages to decode |
| CAN VSS scaling | ratio | Multiplies the vehicle and wheel speeds read from CAN |

The CAN settings are greyed out until CAN reading is enabled. The **Speed sensor** panel is hidden while **Enable CAN VSS** is on. The **Gear Detection** panel on the same screen is covered in [Gear Detection](/Sensors-And-Gauges/General-Sensors/Gear-Detection).

### Averaging window

Longer is smoother but slower to respond. Raise it if the reading is jumpy. It has little effect at very low speed, where pulses are already further apart than the window.

### Speed sensor gear ratio

This depends on where the sensor is. On the transmission output it is the final drive ratio. On a wheel or hub it is 1.

### CAN VSS type

Not every module provides both kinds of speed. Set **Convert wheel to vehicle speed** to match, or there is no reading.

| CAN VSS type | Module's vehicle speed (**Disable**) | Wheel speed averaging |
| --- | --- | --- |
| BMW_e46 | Yes (average of the rear wheels) | No |
| W202 | Yes | No |
| BMW E8x/E9x MK60e5 | Yes | Yes |
| MX-5 NC | No | Yes |
| AUMOVIO MK 100 UHP | Yes | Yes |

The types with wheel speed averaging also give the individual wheel speeds.

## Setup

### Wiring a sensor

1. Choose the pin in **Input**. The signal must be a clean digital pulse train. A VR sensor needs an input with VR signal conditioning.
2. Set **Wheel revolutions per kilometer** from your tyre size. It is roughly 1,000,000 divided by the rolling circumference in millimetres.
3. Set **Speed sensor gear ratio** and **Speed sensor tooth count**.
4. Burn, then drive and compare with GPS. Get the wheel revolutions and final drive ratio right first, then use **Speed sensor gear ratio** as the fine adjustment.

### Using CAN

1. Set up [CAN](/CAN/) with reading enabled.
2. Clear **Input** in the **Speed sensor** panel.
3. Turn on **Enable CAN VSS**, then set **CAN VSS type** and **Convert wheel to vehicle speed**.
4. Set **CAN VSS scaling** to 1, then adjust it against GPS if needed.

:::warning

Don't configure both sources. With **Enable CAN VSS** on and a wired **Input** still set, the ECU stops with a duplicate sensor error. Clear **Input** before turning CAN on, because its panel is hidden afterwards.

:::

## Checking it works

- **Vehicle Speed** (gauge and log channel) is in kph, in whole numbers, and can't show more than 255.
- **Wheel speed: LF**, **RF**, **LR** and **RR** show the individual CAN wheel speeds.

It should read 0 at a standstill, rise smoothly, and agree with GPS at a steady speed.

## If it fails

There is no fault code. A wired sensor that is unplugged or dead reads 0, the same as a stopped car. A CAN speed becomes invalid if no usable message arrives for 500 ms. In both cases:

| Feature | Effect |
| --- | --- |
| Launch control in **Always Active(Disabled By Speed)** mode | Treats the car as below **Speed Threshold**, so the launch limit can apply while driving |
| [DFCO](/Fuel/Fuel-Settings/DFCO) with vehicle speed limits set | Never activates |
| Idle control with **Max vehicle speed** set | Can treat a coasting car as idling |
| [Gear detection](/Sensors-And-Gauges/General-Sensors/Gear-Detection) | Reports gear 0 |
| Fan **Disable above speed** | The fan is not turned off for speed |
| Speedometer output, CAN dash and OBD speed | Stop or show 0 |
| General purpose PWM axis **Vehicle Speed KPH** | Reads 0. **Duty if error** is not used |
| Lua | An invalid CAN speed reads as nil, a silent wired sensor as 0 |

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Always 0, wired | No pin set, sensor unplugged, or no clean pulses reaching the input |
| Always 0, CAN | Wrong **CAN VSS type**, a **Convert wheel to vehicle speed** choice the module doesn't support, or no messages arriving |
| Off by the same percentage everywhere | Wrong wheel revolutions, gear ratio, tooth count or CAN scaling |
| Jumps upwards or reads too high | Electrical noise adding edges |
| Jumpy | **Averaging window** too short |
| Reads 0 at a crawl | Less than one pulse every 2 seconds |
| Duplicate sensor registration error | Both CAN VSS and a wired **Input** are configured |

## Related

- [Gear Detection](/Sensors-And-Gauges/General-Sensors/Gear-Detection)
- [CAN](/CAN/)
- [DFCO](/Fuel/Fuel-Settings/DFCO)
