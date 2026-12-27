# CAN Bus and Dash Protocols

FOME can drive a factory or aftermarket dash over CAN, and can broadcast its own data for loggers, displays and other devices. This page also covers the settings that turn CAN on, which every other CAN feature needs.

Settings are under **Controller > CAN Bus**.

## How it works

There are two independent ways to send engine data:

- **CAN dash type** imitates the messages a particular dash expects. These are only sent on the primary CAN bus.
- **FOME CAN broadcast** sends a much larger set of channels in FOME's own format, on whichever bus you choose. The message layout is described on the [CAN overview page](/CAN).

You can use both at once. CAN inputs and OBD2 requests are accepted on either bus.

### Supported dashes

| CAN dash type | What is sent |
| --- | --- |
| None | Nothing |
| FIAT | RPM, coolant temperature |
| VAG | RPM, coolant temperature, an immobiliser message |
| MAZDA RX8 | RPM, vehicle speed, coolant temperature, coolant and battery warning lights |
| BMW | E46 cluster: RPM, coolant temperature |
| W202 | RPM, coolant temperature |
| BMW E90 | RPM, coolant temperature, vehicle speed, clock, and **Aux Temp 1** as oil temperature. The fuel gauge gets a fixed value, not your fuel level |
| Haltech | Haltech-format data: RPM, pressures, temperatures, throttle, lambda, speeds, EGT and more |
| VAG MQB | Ignition on, RPM |
| Nissan VQ35 | RPM, coolant temperature, accelerator pedal |
| Genesis Coupe | RPM, coolant temperature |
| AiM | AiM-format data: RPM, throttle, speed, temperatures, pressures, boost, battery, gear, fuel level, lambda. **Aux Temp 1** and **Aux Temp 2** are sent as fuel and oil temperature. Wheel speeds are sent as zero |

Some factory clusters need messages from other modules as well as the engine computer, so expect only the items listed to work.

## Settings

### CAN Bus

| Setting | Units | Description |
| --- | --- | --- |
| CAN read enabled | - | Receive messages. Needed for CAN inputs and OBD2 |
| CAN write enabled | - | Send dash data, FOME broadcast and other periodic messages |
| CAN dash type | - | Dash protocol, from the table above |
| inertia measurement unit | - | See [CAN Inputs](/CAN/CAN-Inputs#imu) |
| Enable EcuMaster EGT to CAN | - | See [CAN Inputs](/CAN/CAN-Inputs#ecumaster-egt-to-can) |
| EcuMaster EGT to CAN base address | - | First CAN ID used by that module |

### FOME CAN Data Broadcast

| Setting | Units | Description |
| --- | --- | --- |
| Enable FOME CAN broadcast | - | Turns the broadcast on |
| FOME CAN data bus | - | **none**, **first** (primary), **second** (secondary) or **both** |
| ECU base address | - | CAN ID of the first broadcast message, in decimal (512 is 0x200). The others follow it |
| Address type | - | 11 bit or 29 bit IDs |
| Data transmit period | ms | How often the set is sent |
| Enable cams frame | - | Sends the cam angle message (base + 8) |
| Enable EGT frame | - | Sends the EGT message (base + 9) |

**Data transmit period** is rounded down to 5, 10, 20, 50, 100, 200, 250, 500 or 1000 ms. Values under 10 give 5 ms.

### Primary CAN and Secondary CAN

**Secondary CAN** only appears on boards with a second bus.

| Setting | Units | Description |
| --- | --- | --- |
| Verbose Can / Verbose Can2 | - | Prints every message sent or received on this bus to the FOME console, for debugging |
| Bitrate | - | Bus speed: 50, 83.33, 100, 125, 250, 500 kbps or 1 Mbps |
| RX pin / TX pin | - | CAN pins. Proteus and Atlas set these themselves and hide them |
| Allow OpenBLT | - | Lets a message on this bus restart the ECU into the bootloader, for firmware updates over CAN |

:::warning

With **Allow OpenBLT** on, a two-byte message with ID 0x667 restarts the ECU into the bootloader, even with the engine running. Leave it off on a bus where another device could use that ID.

:::

Changes to **CAN read enabled**, **CAN write enabled**, **Bitrate** and the pins need a reboot. Burn, then power cycle the ECU when TunerStudio shows **Reboot required**. The other settings on this page don't.

## Setup

1. Turn on **CAN read enabled** and **CAN write enabled**.
2. Set **Bitrate** to match the other devices on that bus. OBD2 and most aftermarket devices use 500kbps.
3. Burn and power cycle.
4. For a dash, wire it to the primary CAN bus and pick **CAN dash type**.
5. For the broadcast, turn on **Enable FOME CAN broadcast**, choose **FOME CAN data bus** (it sends nothing while this is **none**), and set **ECU base address**, **Address type** and **Data transmit period** to suit the receiver.

## Checking it works

Watch these log channels:

- **CAN: Tx OK** should keep counting while the ECU is sending.
- **CAN: Tx err** should stay still. If it climbs, nothing is acknowledging the messages.
- **CAN: Rx** counts messages received from other devices.

## If it fails

The dash and broadcast messages keep being sent when a sensor fails or isn't fitted. Dash types generally send zero for that value, so a dead coolant sensor shows as 0 °C (or the dash's equivalent of it). On **MAZDA RX8**, a failed coolant sensor also lights the coolant warning.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Nothing on the bus at all | **CAN write enabled** is off, or no reboot since turning it on |
| **CAN: Tx err** climbing, **CAN: Rx** still | Wrong **Bitrate**, CAN H and L swapped, wrong bus, missing 120 Ω termination (FOME ECUs terminate every CAN bus internally, so check the far end; other hardware running FOME may not), or no other device powered |
| Dash does nothing, but transmit is fine | Wrong **CAN dash type**, or the dash is on the secondary bus |
| FOME broadcast missing | **FOME CAN data bus** is **none** or the wrong bus, or the receiver expects a different **ECU base address** or **Address type** |
| **Reboot required** showing | A bus setting changed. Power cycle the ECU |

## Related

- [CAN overview and message layout](/CAN)
- [CAN Inputs](/CAN/CAN-Inputs)
- [OBD2](/CAN/OBD2)
- [Wideband Module](/Hardware/Aux-Hardware/Wideband-Module)
- [CAN gauge](/Vehicle-Specific/CAN-Gauge)
