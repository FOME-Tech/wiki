# Data Logging

A log is a recording of everything the ECU does, and it's what you tune from. There are two ways to make one. TunerStudio records on a connected laptop, or the ECU records to its own SD card with no laptop in the car. Both contain the same channels and open in MegaLogViewer.

TunerStudio's logging is under its **Data Logging** menu. SD card settings are under **Controller > SD Card Logger**, on boards with a card slot.

| | TunerStudio | SD card |
| --- | --- | --- |
| Good for | Tuning sessions, watching live | Everyday driving, track days, intermittent faults |
| Starts | When you start it, or on a trigger | By itself, about 5 seconds after power-up without USB |
| Rate | **Communications > Data Rate** | **SD logger rate** |
| Temperatures | In the units chosen in TunerStudio | Always °C |

## TunerStudio logging

- **Start and stop:** Ctrl+L starts a log and Ctrl+K stops it.
- **Data rate:** set it under **Communications > Data Rate**. 100 reads per second suits most logs. Use a higher rate only for very fast events.
- **Logging profiles:** choose which channels to record. The default records everything. Use it if someone else will look at your log.
- **Triggered logging:** starts and stops the log on a condition. Simple conditions compare one channel with a value, such as CLT above 75. Expressions combine several, for example `[RPM] > 6000 && [TPS] > 90`.
- **Preferences:** set the file format and naming. The defaults suit most people: MLG format, named at the start of the log, with the tune saved in the log.
- **Viewing:** Alt+V opens the log in MegaLogViewer, and Alt+L opens the log folder.

To record crank and cam signals, use the **Trigger Logger** on the **Diagnostics & High Speed Loggers** tab instead. See [Trigger Troubleshooting](/Base-Engine/Trigger/Trigger-Troubleshooting).

## SD card logging

### How it works

At power-up, either the ECU or your PC takes the card, and keeps it until the next power cycle:

- **USB connected to a PC:** the PC takes the card and shows it as a removable drive. The ECU doesn't log.
- **No USB within 5 seconds:** the ECU takes the card and starts a new log. It logs until it loses power, whether or not the engine is running.

To use TunerStudio while the ECU logs to the card:

1. Power up the ECU without USB.
2. Wait about 10 seconds.
3. Plug in USB and connect TunerStudio.
4. Check that the **SD logging** indicator is on.

:::note
Because of the 5 second wait, the log misses a start straight after key-on. To record cranking, turn the ignition on and wait about 10 seconds before you start the engine.
:::

### Files

Each power-up makes a new file. If the ECU's clock is set, files go into dated folders, for example `2026/12/26/fome_261226_143000.mlg`. If it isn't, they get a number and go in the top folder of the card, for example `fome_25.mlg`.

When you connect the [FOME console](/Tools/FOME-Console), it sets the clock from your PC, and the next log uses the new time. On some boards, the clock doesn't keep time with the ignition off. If your logs go back to numbered files, the clock has lost its power.

:::warning
Don't delete `index.txt` from the card while numbered logs are still on it. This file holds the last number used. Without it, the ECU starts numbering again and overwrites the old logs.
:::

### Settings

| Setting | Units | Description |
| --- | --- | --- |
| Enable SD Card | - | Turns the card on, for both logging and USB access. Needs a power cycle |
| CS Pin, SPI | - | How the card is wired. Hidden on boards that set this for you. Needs a power cycle |
| SD logger rate | hz | Log lines per second, up to 100 on most boards and 250 on Atlas |
| SD logger mode | - | **normal** or **trigger** (see below). Needs a power cycle |

TunerStudio doesn't ask for a power cycle after you change **Enable SD Card** or **SD logger mode**, but the ECU needs one.

**SD logger rate.** 20 Hz suits general driving, and makes about 100 MB per hour. For fast events such as tip-in and gear shifts, use 50 Hz or more. 50 Hz makes about 250 MB per hour.

**SD logger mode.** Leave this on **normal**, unless you need to find a trigger problem. In **trigger** mode, the ECU records raw crank and cam edges to a `.teeth` file instead of a normal log. It only records below the RPM in **Engine Sniffer Threshold** (**Controller > FOME console**). Don't use TunerStudio's Trigger Logger at the same time, because when you stop it, the card stops recording too.

### Setup

1. Format the card as FAT32 or exFAT.
2. Turn the ECU off and insert the card.
3. Power up the ECU and connect TunerStudio.
4. Turn on **Enable SD Card**.
5. Set **SD logger mode** to **normal** and choose an **SD logger rate**, then burn.
6. Close TunerStudio, and connect the FOME console once to set the clock.
7. Unplug USB and turn the ECU off.
8. Power up the ECU without USB.

### Getting your logs

**Over USB:**

1. Turn the ECU off.
2. Plug in USB, then power up the ECU. The card appears on the PC as a removable drive.
3. Copy your logs.
4. Eject the drive and unplug USB.
5. Power cycle the ECU. If you don't, it won't log on your next drive.

You also see a small drive named **FOME EFI**. This isn't the SD card. It holds the TunerStudio `.ini` file that matches the firmware on the ECU.

**Over Wi-Fi.** If the ECU has Wi-Fi, you can download logs with a web browser. This only works while the ECU has the card, not the PC. See [Wi-Fi](/Tools/Wi-Fi#download-logs-and-the-ini).

**With a card reader.** Turn the ECU off before you remove the card.

### Checking it works

Look at the indicators in TunerStudio:

| Indicator | Meaning |
| --- | --- |
| **SD card present** | A card was found at power-up |
| **SD logging** | The ECU has started a log |
| **SD USB** | The PC has the card, so the ECU isn't logging |

The FOME console also shows the file name and data rate when logging starts, as `SD: logging to ...`.

### If it fails

| Condition | What the ECU does |
| --- | --- |
| Clock not set | Logs to numbered files in the top folder of the card |
| Can't create the dated folder | Logs to the top folder of the card |
| Write fails, or the card is full | Raises warning 6146 and stops logging until the next power cycle. The **SD logging** indicator stays lit |
| Loses power while logging | Keeps the log, but its last few seconds may be missing |

None of these affect how the engine runs.

### Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| **No SD card** | Card not seated, inserted after power-up, or **Enable SD Card** is off |
| **SD card present**, but neither **SD logging** nor **SD USB** | Still in the first 5 seconds, or the card isn't formatted as FAT32 or exFAT |
| No log from the last drive | USB was connected at power-up, or you didn't power cycle the ECU after a USB session |
| The card doesn't appear on the PC | USB was plugged in after the ECU had taken the card. Turn the ECU off, plug in USB and power up |
| Logs stop part way through a drive | Card full or failing. Free some space, or try a new card |
| New logs replaced old ones | `index.txt` was deleted. See [Files](#files) |

## Related

- [FOME Console](/Tools/FOME-Console)
- [Wi-Fi](/Tools/Wi-Fi)
- [Trigger Troubleshooting](/Base-Engine/Trigger/Trigger-Troubleshooting)
