# Rescuing an ECU

Use this page if a firmware update failed or stopped part way, or if the FOME console can't find the ECU. For normal updates, follow [Updating the firmware](/Intro-Start-Here/HT-Updating-The-Firmware).

Try these in order:

1. If the FOME console lists the ECU as **OpenBLT Bootloader**, [finish the update](#finish-an-interrupted-update).
2. If the console doesn't detect the ECU at all, [use DFU mode](#dfu-mode).

:::warning

Check that the bundle matches your board. In bootloader or DFU mode, the console can't tell which board is connected, so it can't warn you about the wrong firmware.

:::

After either one, [reconnect TunerStudio](/Intro-Start-Here/HT-Updating-The-Firmware#reconnect-tunerstudio) to put your tune back.

## Finish an interrupted update

If an update stops part way, the ECU stays in its bootloader and its status LEDs flash together. The update doesn't change the bootloader, so you can try again.

1. Unplug the ECU and plug it back in.
2. Open the FOME console.
3. Select the port marked **OpenBLT Bootloader**.
4. Select **Manual OpenBLT Update** and click **Update Firmware**.

On Atlas, you can also update from the SD card:

1. Copy `fome_update.srec` from the bundle to the top folder of the SD card.
2. Insert the card and power up the ECU.

The ECU deletes the file once the update succeeds.

## DFU mode

DFU (device firmware update) mode is built into the processor. It works even if the ECU's memory is blank or corrupt.

### Enter DFU mode

1. Disconnect the ECU from USB and power.
2. Find the board's DFU or boot button. Some boards have a pair of pins or pads to short together instead.
3. Hold the button, or short the pins, while you plug in USB.
4. Let go.

If the firmware still runs, you don't need the button. Instead, use **Switch to DFU Mode** in the console, or **Reset to DFU** in TunerStudio's [bench test commands](/Tools/Bench-Test).

To leave DFU mode, power cycle the ECU.

### Flash from the console (Windows)

1. Open the FOME console. It should say **DFU device detected**.
2. If the board has an STM32F7 processor, select **Full Chip Erase** and click **Erase Chip**. This also erases the tune. Without it, the update can fail with **Data mismatch found at address**.
3. Select **Manual DFU Update** and click **Update Firmware**.
4. When the window turns green, power cycle the ECU.

### Windows DFU driver

Unlike the normal update, DFU mode needs a driver. If the console doesn't detect the ECU or reports `ConfigManagerErrorCode=28`, install the driver:

1. Run `silent_st_drivers2.exe` from the bundle's `drivers` folder to extract the driver files.
2. With the ECU in DFU mode, open Device Manager and find **STM32 BOOTLOADER**. It may be under **Other devices**.
3. Right-click it and select **Update driver**.
4. Select **Browse my computer for drivers**, and choose the extracted `silent_st_drivers` folder.
5. Unplug the ECU and [enter DFU mode](#enter-dfu-mode) again.
6. Try the update again.

If Device Manager shows **STM32 BOOTLOADER** without an error, but the console still can't use it, use STM32CubeProgrammer instead.

### STM32CubeProgrammer

[STM32CubeProgrammer](https://www.st.com/en/development-tools/stm32cubeprog.html) is ST's own tool, for Windows, macOS and Linux.

1. With the ECU in DFU mode, select **USB** as the connection type.
2. Refresh the port list until the device appears, then click **Connect**.
3. If the board has an STM32F7 processor, do a full chip erase.
4. Open `fome.bin` from the bundle.
5. Check that the start address is `0x08000000`.
6. Click **Download** and wait for it to finish.
7. Disconnect, then power cycle the ECU.

### dfu-util

[dfu-util](https://dfu-util.sourceforge.net/) is a command line tool, useful on macOS and Linux. On Linux, you may need to run it with `sudo`.

If the board has an STM32F7 processor, erase the chip first:

```sh
dfu-util -d 0483:df11 -a 0 -s :mass-erase:force
```

Then write the firmware from the bundle folder:

```sh
dfu-util -d 0483:df11 -a 0 -s 0x08000000:leave -D fome.bin
```

`:leave` should start the new firmware, but it doesn't always work. If the ECU doesn't reconnect, power cycle it.

## ECUs without the bootloader

Firmware older than release 2312 usually doesn't include the bootloader that the normal update uses. These ECUs need one DFU update, which installs the bootloader. After that, use the normal update.

1. Save your tune.
2. On Windows, select **Auto DFU Update** in the console and click **Update Firmware**. If it reports a driver error, [install the DFU driver](#windows-dfu-driver).
3. On macOS or Linux, use **Switch to DFU Mode** in the console. Then flash with [dfu-util](#dfu-util) or [STM32CubeProgrammer](#stm32cubeprogrammer).

## Related

- [Updating the firmware](/Intro-Start-Here/HT-Updating-The-Firmware)
- [Bench Test & Commands](/Tools/Bench-Test)
