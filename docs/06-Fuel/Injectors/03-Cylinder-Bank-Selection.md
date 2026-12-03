# Cylinder Bank Selection

Cylinder bank selection tells the ECU which lambda sensor sees each cylinder's exhaust, so that [closed loop fuel correction](/Fuel/Fuel-Settings/Closed-Loop-Fuel) can trim each group of cylinders from its own sensor. You need it on engines with more than one lambda sensor, typically a V engine with a wideband in each bank's exhaust. With a single sensor, put every cylinder in bank 1.

Settings are under **Fuel > Cylinder bank selection**.

## How it works

Closed loop fuel correction keeps up to four separate trims, one per lambda sensor: bank 1 is corrected from **Lambda 1**, bank 2 from **Lambda 2**, and so on. Each cylinder's fuel is multiplied by the trim of the bank you assign it to. Nothing else uses this setting.

The bank only selects a closed loop trim. It has nothing to do with the **Fuel trim cyl** tables, which are always per cylinder: **Fuel trim cyl 3** trims cylinder 3, whatever bank it is in. See [Individual Cylinder Trim](/Fuel/Fuel-Settings/Cylinder-Fuel-Trim).

A bank with no working sensor gets no closed loop correction. If you put cylinders in bank 2 but there is no **Lambda 2**, the bank 2 trim stays at 0% and those cylinders run on the VE table alone. They do not follow bank 1's trim.

Analog wideband inputs provide **Lambda 1** and **Lambda 2**. CAN widebands provide up to four. To get a second sensor:

- **Analog**: set **Input channel 2** under **Sensors > Wideband O2 sensor**. Both inputs use the same calibration.
- **CAN**: give each controller its own index, and map it to **Lambda 1** to **Lambda 4** in the **CAN wideband remapping** panel of the same dialog.

:::note
Banks are only fully separate with sequential injection. In batch mode each injector is also fired by its twin cylinder's pulse, and in simultaneous mode by every cylinder's pulse. Each pulse carries the trim of the cylinder that fired it, so when those cylinders are in different banks, the bank trims are blended. See [Injector Configuration](/Fuel/Injectors/Injector-configuration) for the injection **Mode**.
:::

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Cylinder 1 to Cylinder 12 | - | Closed loop fuel correction bank for that cylinder, 1 to 4. Only fields up to the configured cylinder count are shown |

The fields use the engine's cylinder numbers, not positions in the firing order. Bank numbers only need to match your lambda sensor numbers. They don't have to follow the manufacturer's bank 1 and bank 2 naming.

Some engine presets assign alternate cylinders to banks 1 and 2. Check this dialog after loading a preset, especially if you only have one sensor.

## Setup

1. Set up each wideband and check that **Lambda 1** and **Lambda 2** both read sensibly.
2. Find out which cylinders feed each sensor. On most V engines that is every cylinder on one side.
3. Assign the cylinders that feed the **Lambda 1** sensor to bank 1, and those that feed the **Lambda 2** sensor to bank 2.
4. Burn, then set up [closed loop fuel correction](/Fuel/Fuel-Settings/Closed-Loop-Fuel) if you haven't already.

## Checking it works

Log **Lambda 1**, **Lambda 2**, **Fuel: Trim bank 1** and **Fuel: Trim bank 2**. The dashboard gauges for the trims are **Fuel: fuel trim** and **Fuel: fuel trim 2**.

To confirm the mapping, hold a steady cruise or idle with closed loop correction on, then add about +10% to the **Fuel trim cyl** tables for every cylinder in bank 2. **Lambda 2** should go rich and **Fuel: Trim bank 2** should start pulling fuel, while **Lambda 1** and bank 1's trim barely move. If the other sensor reacts instead, the sensors or the bank assignment are swapped. Remove the test trims afterwards.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| **Fuel: Trim bank 2** stays at 0% while bank 1 corrects | No valid **Lambda 2** sensor |
| The two bank trims run to opposite limits | Sensors swapped: each sensor is in the other bank's exhaust, so each trim corrects the wrong cylinders |
| Banks read differently and the trims don't pull them together | Batch or simultaneous injection blending the bank trims, or cylinders assigned to the wrong bank |
| One sensor, and correction only seems to fix part of the error | Some cylinders are in a bank other than 1, so they get no correction |

## Related

- [Closed Loop Fuel Correction](/Fuel/Fuel-Settings/Closed-Loop-Fuel)
- [Individual Cylinder Trim](/Fuel/Fuel-Settings/Cylinder-Fuel-Trim)
- [Injector Configuration](/Fuel/Injectors/Injector-configuration)
- [Wideband](/Sensors-And-Gauges/Fuel-Sensors/Wideband)
