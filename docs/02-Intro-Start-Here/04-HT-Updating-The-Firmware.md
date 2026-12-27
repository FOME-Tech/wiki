# Updating the firmware

Update the ECU with the **FOME console**, a program included in every firmware release. It restarts the ECU into its bootloader (the small program that installs firmware), writes the new firmware and starts it. TunerStudio then puts your tune back on the ECU.

If the console doesn't detect the ECU, or an update stopped part way, see [Flashing Software Notes](/Tools/Flashing-Software-Notes).

## Before you start

- **Save your tune.** Connect TunerStudio to the ECU and save, so that your project has the latest tune. This matters most if you last tuned from another computer. Then use **File > Save Tune As** to keep a separate backup.
- **Read the changelog.** It's `CHANGELOG.md` in the [firmware folder on GitHub](https://github.com/FOME-Tech/fome-fw/tree/master/firmware). Look for **Breaking Changes** in every release since the one on your ECU. They list the settings you may need to check or set again.
- **Download the bundle for your board** from the [releases page](https://github.com/FOME-Tech/fome-fw/releases). The file name includes the board, for example `fome_bundle_proteus_f7.zip`. If a board comes with different processors, as Proteus does, each has its own bundle.
- **Extract the whole zip.** Don't run the console from inside the zip or move it on its own, because it needs the other files. Don't rename the extracted folder, because the console uses the name to check that the firmware matches your ECU.
- **Install Java 21 or newer** if you don't have it. On Windows, the console sends you to the download page if it can't find it.

## Update the ECU

:::warning

Stop the engine before you update. The ECU stops controlling it as soon as the update starts.

:::

1. Close TunerStudio. Only one program can use the ECU's USB connection at a time.
2. Connect the ECU by USB. The automatic update doesn't work over Wi-Fi.
3. Open the `console` folder from the bundle.
4. Run `fome_console.exe`. On macOS or Linux, run `java -jar fome_console.jar` in that folder.
5. Wait for the ECU to appear in the port list as **FOME ECU w/ BL**.
6. Check that **Auto OpenBLT Update**, the default, is selected next to the **Update Firmware** button.
7. Click **Update Firmware**.
8. If the console warns that you have the wrong firmware, click **Cancel**. Then download the bundle for the board named in the warning.
9. Leave the ECU connected and powered until the window turns green and says **Update completed successfully!**

The ECU then restarts by itself. If it doesn't reconnect after a few seconds, switch off its power, unplug USB, and power it up again.

Windows 10 and 11 don't need any drivers for this.

If the list shows **FOME ECU** without **w/ BL**, the ECU doesn't have the bootloader yet. This is usual for firmware older than release 2312. See [ECUs without the bootloader](/Tools/Flashing-Software-Notes#ecus-without-the-bootloader).

## Reconnect TunerStudio

After an update, the ECU has default settings, but your TunerStudio project still has your tune. TunerStudio converts your tune to the new firmware's format and writes it back to the ECU.

:::warning
When TunerStudio compares the ECU with your project, keep the settings from your project. If you choose the ECU's settings, the defaults replace the tune in your project.
:::

1. Close the FOME console.
2. Open your project in TunerStudio and connect.
3. When TunerStudio reports a signature mismatch, click **Update ECU Definition**. The project still has the old firmware's definition.

   ![TunerStudio signature mismatch window](Updating-FW/ecudef.png)

4. If TunerStudio can't find the definition itself, load the `.ini` file from the top folder of the bundle.
5. When TunerStudio shows the differences between the ECU and your project, choose the settings from your project.
6. Burn the tune.
7. Check the settings listed under **Breaking Changes**.
8. Check that the sensors read correctly before you start the engine.

If you chose the ECU's settings by mistake, or you're using a new project, load your backup with **File > Load Tune (msq)**. Then continue from step 6.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| **No ports found!** | USB cable is charge-only or loose, the ECU has no power, or the firmware isn't running. If another cable and USB port don't help, see [Flashing Software Notes](/Tools/Flashing-Software-Notes) |
| ECU is listed as **Unknown** | Another program, usually TunerStudio, is using the port. Close it, then unplug the ECU and plug it back in |
| ECU is listed as **Unknown** on Linux | Your user can't open serial ports. Add it to the `dialout` group (the name can vary by distribution), then log out and back in |
| **Couldn't find the OpenBLT bootloader after rebooting the ECU** | The computer was slow to detect the bootloader. If the ECU now shows as **OpenBLT Bootloader**, use **Manual OpenBLT Update**. If not, power cycle it and try again |
| Update stopped part way | The bootloader is still there. Follow [Finish an interrupted update](/Tools/Flashing-Software-Notes#finish-an-interrupted-update) |

When an update fails, the window turns red and the console copies its text to your clipboard. If you ask for help, paste that text into your message.

## Related

- [Flashing Software Notes](/Tools/Flashing-Software-Notes)
- [First setup of a board](/Intro-Start-Here/HT-Set-Up)
