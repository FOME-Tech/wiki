# How to first setup a board for use

This page takes you from a new ECU to a TunerStudio project with a sensible starting tune. Then go on to [Performing a Safe First Start](/Intro-Start-Here/HT-First-Start-Safely).

If you're fitting a plug-and-play ECU to a Miata, follow the [Miata MX5 Quick Start Guide](/Vehicle-Specific/Mazda-MX5-Miata/Miata-MX5-Quick-Start) instead.

## 1. Update the firmware

Start on the latest release, so that you have the current features and bug fixes. If your ECU came with rusEFI firmware, load FOME onto it first. See [Updating the firmware](/Intro-Start-Here/HT-Updating-The-Firmware).

If the seller supplied a tune for your car, save a copy of it on your computer before you update.

## 2. Install TunerStudio

TunerStudio (TS) is the program you use to set up and tune the ECU. Download the latest version from [EFI Analytics](https://www.tunerstudio.com/index.php/tuner-studio). The basic version is free, but the paid license is well worth it for the auto-tuning alone.

## 3. Create a project

1. Connect the ECU to the computer with a USB cable.
2. Open TunerStudio and create a new project.
3. Under **Firmware**, click **Detect**.
4. Select the ECU's COM port.
5. If TunerStudio doesn't find the ECU or recognise its firmware, click **Other / Browse** and pick the `.ini` file.
6. Choose lambda or AFR (air-fuel ratio) as the display unit. Lambda is easier to work with, because 1.0 is the ideal mixture for every fuel. See [AFR](/Fundamentals-Of-Tuning/AFR).
7. Pick the ECU's COM port and click **Test Port**.
8. Finish the wizard.

The `.ini` file tells TunerStudio which settings your firmware has, so it must match the firmware on the ECU. On most boards, it's on the small USB drive that appears when you plug the ECU in.

:::note
USB power is enough to connect and change settings, but not to run the engine. With the ignition off, the ECU cuts fuel and spark, and the **Injection OK** and **Ignition OK** indicators show "ign off". Sensor readings can also be wrong on USB power, so check and calibrate sensors with the ignition on.
:::

## 4. Load a starting point

A tune made for your engine gets you much closer to a running engine than the defaults. You have three options:

- **A tune from your ECU's seller.** Use this if you have one.
- **A built-in preset**, under **Controller > Popular vehicles**. The list depends on your board. See [Popular vehicles](/Base-Engine/Base-Engine-Settings#popular-vehicles).
- **A tune from another FOME user.** See [Where to Find Tunes](/Intro-Start-Here/Where-to-Find-Tunes).

:::warning
A preset button replaces the whole tune on the ECU straight away. If there's a tune on the ECU that you want to keep, save it first. Load the preset before you change any other settings.
:::

After you load a preset, the ECU reports a critical error that asks for a restart. This is normal:

1. Close TunerStudio.
2. Switch the ignition off and unplug USB.
3. Power up the ECU and reconnect.

None of these options matches your engine exactly, so check every setting in the next section.

## 5. Go through the settings

The settings are in the row of menus along the top of TunerStudio, above the gauges.

![TunerStudio main window, with the settings menus along the top and the gauges below](Set-up-images/TunerStudio.png)

Work through these in order. Settings take effect when you burn them to the ECU. A few also need an ECU restart, and TunerStudio tells you about most of those.

| Step | Where | What to set |
| --- | --- | --- |
| 1 | **Base Engine > Base engine** | [Displacement, firing order and fuel strategy](/Base-Engine/Base-Engine-Settings). See [How to pick a fuel method](/Intro-Start-Here/Which-Fuel-Method-For-Me) for the last one |
| 2 | **Base Engine > Trigger** | [Crank trigger](/Base-Engine/Trigger/Trigger-Setup) and [cam sensors](/Base-Engine/Trigger/Cam-Sync) |
| 3 | **Sensors** | [Coolant](/Sensors-And-Gauges/Temperature-Sensors/CLT) and [intake air](/Sensors-And-Gauges/Temperature-Sensors/IAT) temperature, [MAP](/Sensors-And-Gauges/Pressure-Sensors/MAP) or [MAF](/Sensors-And-Gauges/General-Sensors/MAF), [throttle position](/Sensors-And-Gauges/General-Sensors/TPS) and [wideband](/Sensors-And-Gauges/Fuel-Sensors/Wideband) |
| 4 | **Fuel > Injection configuration** | [Injector size, dead time, injection mode](/Fuel/Injectors/Injector-configuration) and the fuel's stoichiometric ratio |
| 5 | **Ignition > Ignition settings** | [Ignition mode](/Ignition/Ignition-Settings/Ignition_Mode), and [dwell](/Ignition/Ignition-Settings/Dwell) under **Ignition > Dwell** |
| 6 | **Base Engine > Outputs** | [Main relay](/Outputs/Main-Relay), [fuel pump](/Outputs/Fuel-Pump-Relay) and [tachometer](/Outputs/Tacho). [Fans](/Outputs/Fan-Control) have their own entry in the same menu |
| 7 | **Cranking > Cranking settings** | [Cranking fuel](/Cranking-Control/Cranking-Fuel) and [cranking timing](/Cranking-Control/Adv-Cranking) |
| 8 | **Idle > Idle hardware** | [Idle valve](/Idle-Control/Idle-Hardware), or **Advanced > Electronic throttle body** for [drive-by-wire](/Air-Path/ETB/ETB-Setup) |
| 9 | **Base Engine > Limits and protection** | [Rev limiter](/Limits-And-Protections/RPM-Limit), plus [boost cut](/Limits-And-Protections/Boost-Cut) on any boosted engine |

:::warning
Too much dwell burns out coils and drivers. Smart coils (with a built-in igniter) and dumb coils also need different wiring. Check which type you have before you connect them. See [Smart vs Dumb Coils](/Ignition/Ignition-Hardware/Smart-vs-Dumb-Coils).
:::

Leave these until the engine runs properly:

- Boost control, VVT and launch control, under **Advanced**.
- Closed-loop fuel, under **Fuel**.
- [CAN](/CAN), logging and other extras, under **Controller**. Don't use **Experimental/Broken** unless you know exactly what a setting is for.

Your board may not show every menu item on this page.

When you're done, burn the settings. Then save a copy of the tune to your computer.

## Next steps

- [Performing a Safe First Start](/Intro-Start-Here/HT-First-Start-Safely)
- [Bench Test](/Tools/Bench-Test)
- [Tips and Tricks](/Intro-Start-Here/Tips-and-Tricks)
