# FOME Console

The FOME console is a PC program that comes with every firmware release. You mainly need it to update the firmware. It also shows the ECU's text messages, edits Lua scripts, and has a few diagnostic views that TunerStudio doesn't. To tune, use TunerStudio.

Use the console from the same release as the firmware on your ECU, and for the same board. Others may not connect or may not work properly.

## Starting it

1. Install Java 21 or newer, for example from [Adoptium](https://adoptium.net/download/).
2. Unzip the whole release bundle and open its `console` folder.
3. On Windows, run `fome_console.exe`. On Linux or macOS, open a terminal in that folder and run `java -jar fome_console.jar`.

If you use TunerStudio on the same PC, the console also gives it the `.ini` file for this release. TunerStudio can then recognise the new firmware.

## Connecting

1. Close TunerStudio. Only one program can use the ECU's USB port at a time.
2. Connect the ECU over USB and wait for it to appear in the list, marked **FOME ECU**.
3. Press **Connect**.

Each time it connects, the console sets the ECU's clock from your PC. The clock is used to name [SD card logs](/Tools/Data-Logging#files).

**Over Wi-Fi.** How you connect depends on the network. See [Wi-Fi](/Tools/Wi-Fi).

- If your PC joined the ECU's own network, the ECU appears in the list as `192.168.10.1:29000`.
- If the ECU joined your network, give its address when you start the console, for example `java -jar fome_console.jar 192.168.1.50:29000`.

## Updating the firmware

The **Update Firmware** button is on the start window, next to the list of update methods. Follow [Updating the firmware](/Intro-Start-Here/HT-Updating-The-Firmware).

## Messages

This tab shows the ECU's text output: warnings, critical errors, and what it does as it starts up. If something isn't working, look here first, because the messages usually say more than a fault code does.

:::warning
Don't press the ready-made command buttons to see what happens, because some of them do more than print. `stopengine` stops the engine. `sparkbench` and `fuelbench` fire a coil and an injector. `enable self_stimulation` makes the ECU act as though the engine is turning.
:::

To send a command, type it in the box and press **Go**, or press one of the command buttons on the right. Useful commands are:

| Command | What it does |
| --- | --- |
| `help` | Lists every command the ECU knows |
| `sensorinfo` | Prints sensor information |
| `triggerinfo` | Prints trigger setup and status |
| `caninfo` | Prints CAN bus status |
| `pins` | Lists what each processor pin is used for |

Some of the ready-made buttons are for commands that FOME doesn't have. They print `unknown command` and do no harm.

The console also saves the messages in a `logs` folder next to it. If you ask for help, attach the newest `.log` file.

## Bench Test

This tab has buttons to test the radiator fan, A/C relay, fuel pump, check engine light, idle valve and starter, and to reboot the ECU. Use TunerStudio's [Bench Test](/Tools/Bench-Test) instead if you can, because it tests more outputs and can stop a test early.

:::warning
Only use these buttons with the engine stopped. **Starter** cranks the engine for up to 6 seconds, and this tab has no button to stop it. Put the car in neutral and keep clear of the engine first.
:::

The **Spark #** and **Injector #** buttons don't work at present. The ECU rejects them with `Incorrect argument count`. Use TunerStudio's **Controller > Ignition coil test** and **Controller > Injector test** instead.

## Lua Scripting

This tab is an editor for the ECU's Lua script. It shows the messages too, so you can see `print` output and errors as you work.

- **Write to ECU** sends the script and restarts it, so you can try it straight away. It doesn't save the script.
- **Burn to ECU** saves the script. If you don't burn it, you lose it when the ECU loses power.
- **Reset/Reload Lua** restarts the script without sending it.
- **Format** tidies up the indentation.

The console reads the script from the ECU each time it connects. Before you disconnect, press **Write to ECU** or save a copy of your work. See [Lua Scripting](/Lua/Lua-Scripting) for the language.

## Engine Sniffer

This tab is a timing chart of what the ECU sees and does. Crank and cam signals, coil dwell and injector pulses each have their own row. Use it to check that every coil and injector fires, in the right order. To read time, crank angle and RPM, move the mouse over the chart.

The chart only updates while the engine turns slower than **RPM threshold**, at the bottom of the tab. This is the same setting as **Engine Sniffer Threshold** under **Controller > FOME console** in TunerStudio.

## Knock Spectrogram

This tab shows which frequencies the knock sensor hears after each spark. Use it to choose a knock filter frequency from measurements instead of a calculation. You need [knock sensing](/Ignition/Knock-Control) turned on, and an ECU with an STM32F7 or H7 processor, or a Proteus F4.

The top half scrolls with time. Higher frequencies are further up, and louder ones are brighter. An orange mark above the plot shows where the ECU detected knock. If the plot is all dark or all bright, adjust **Color range, dBv**. To look at one cylinder, use **Cylinder**.

The bottom half compares a run without knock to a run with knock.

:::warning
Knock can destroy an engine quickly. Do this on a dyno, with someone else watching. Use the lowest load that gives audible knock, and back off as soon as the capture is done.
:::

1. Set up [knock sensing](/Ignition/Knock-Control), with **Cylinder bore** entered.
2. Run the engine at a steady speed and load where it definitely doesn't knock.
3. Press **Capture clean** and wait for it to finish.
4. Get light knock at the same RPM and a similar load. Don't change **Cylinder**, or you compare cylinders instead of knock.
5. Press **Capture knocking**.
6. Read the lower plot. **Best** is the filter frequency that separates knock from noise most clearly. The dashed line marked **In use** is your present filter.
7. If **Best** is clearly better than **In use**, enter it as **Override knock filter frequency** in TunerStudio.
8. If you changed the frequency, set the knock threshold again, because the levels change too.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Console doesn't start | Java is missing or older than version 21 |
| **No ports found!** | ECU not powered, a charge-only USB cable, or a missing driver |
| ECU listed as **Unknown** | TunerStudio or another program is using the port. Close it, then unplug and reconnect the ECU |
| **Connect** greyed out, **Bootloader mode** shown | The ECU is waiting for a firmware update. See [Updating the firmware](/Intro-Start-Here/HT-Updating-The-Firmware) |
| Warning about the wrong console bundle | The bundle is for a different board. Download the right one |
| Engine Sniffer stays blank | Engine not turning, or RPM above **RPM threshold** |
| Knock Spectrogram says **Waiting for the knock sensor** | Engine not running, or knock sensing is off |

## Related

- [Updating the firmware](/Intro-Start-Here/HT-Updating-The-Firmware)
- [Data Logging](/Tools/Data-Logging)
- [Lua Scripting](/Lua/Lua-Scripting)
- [Knock Sensing](/Ignition/Knock-Control)
