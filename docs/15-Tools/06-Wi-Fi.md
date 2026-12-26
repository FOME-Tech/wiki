# Wi-Fi

ECUs with Wi-Fi hardware, such as [Atlas](/Hardware/Brain-Boards/Atlas/FOME-Atlas) with the Wi-Fi option, can connect to TunerStudio without a cable and let you download SD card logs and the TunerStudio ini from a web browser. The ECU either makes its own network or joins one of yours. Settings are under **Controller > Wi-Fi**.

:::warning

Neither the TunerStudio connection nor the download page asks for a login. Anyone on the same network can change your tune and download your logs, so set an access point password and only join networks you trust. Wi-Fi passwords are saved as part of the tune, so blank them before you share a tune file.

:::

## How it works

- **Access point (AP) mode.** With no networks configured, the ECU creates its own network. Join it from your laptop or phone. The ECU's address is `192.168.10.1`.
- **Station mode.** If you enter up to three networks, the ECU tries them in order at power-up, skipping any with a blank SSID, and joins the first that works. Your router gives the ECU its address. If none work, it falls back to AP mode.
- **Lost connection.** In station mode, if the network drops, the ECU retries it three times, then tries all the configured networks, then starts its access point. Once in AP mode it stays there until the next restart.

Only 2.4 GHz networks work: WPA/WPA2 personal, or open.

Every setting on this page is read at power-up. Burn, then power cycle the ECU, which means unplugging USB too if it's connected. TunerStudio doesn't show **Reboot required** for these settings.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| **Hostname** | text | Name the ECU gives your router in station mode. Letters, digits and hyphens. |
| **Network 1 SSID** to **Network 3 SSID** | text | Names of the networks to join, tried in order. Leave all blank to always use AP mode. |
| **Network 1 Password** to **Network 3 Password** | text | Password for that network. Blank for an open network. |
| **Access point SSID** | text | Name of the ECU's own network. If blank, it's **FOME EFI**. |
| **Access point password** | text | At least 8 characters. Blank or shorter leaves the network open. |

## Setup

### Connect to the access point

This works out of the box, with no networks configured.

1. Power the ECU and join its network, **FOME EFI** unless you've renamed it, from your laptop.
2. In TunerStudio, set the project's communication settings to a TCP/IP (Wi-Fi) connection with address `192.168.10.1` and port `29000`.
3. Set an **Access point password**, burn and power cycle. Then rejoin using the password.

Only one TunerStudio connection is served at a time. A new one replaces the old one.

### Join your own network

1. Over USB or the ECU's access point, enter **Network 1 SSID** and **Network 1 Password**. Add more networks if you like, for example home, shop and phone hotspot.
2. Burn and power cycle.
3. Find the ECU's address. The FOME console's messages show it (`WiFi STA: connected, board IP is ...`), as does your router's list of connected devices.
4. Connect TunerStudio to that address, port `29000`.

If your router registers device names, you can use the **Hostname** instead of the address. It then keeps working if the router gives the ECU a different address. Not every router does this.

### Download logs and the ini

Browse to `http://192.168.10.1/`, or in station mode `http://` followed by the ECU's address or hostname.

- Click a file to download it, or a folder to open it.
- **Download All as .ZIP** takes everything in the current folder and its subfolders, up to 64 files. Any more are left out without a message, so on a full card download one day's folder at a time.
- **Download Selected as .ZIP** only takes the first few ticked items, about four dated log files. The rest are left out without a message.
- **Download TunerStudio INI** gives the ini that matches the installed firmware, even with no SD card. If it arrives as a `.zip`, unzip it first.

The log currently being recorded may download incomplete.

## Checking it works

- In AP mode, your laptop joins the ECU's network and `http://192.168.10.1/` loads.
- In station mode, the FOME console reports the board's IP address. Allow up to about 15 seconds for each unreachable network ahead of the one that works.

## If it fails

| Condition | What the ECU does |
| --- | --- |
| No configured network can be joined | Starts its own access point |
| **Access point password** shorter than 8 characters | Starts an open access point |
| **Access point SSID** blank | Uses **FOME EFI** |

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Settings changes have no effect | The ECU hasn't been power cycled since the burn |
| The ECU's access point appears instead of joining your network | Wrong SSID or password, network out of range, 5 GHz only, or an unsupported security type such as WPA3 only or enterprise |
| Access point takes a long time to appear | The ECU is still trying the configured networks |
| Hostname doesn't resolve | Your router doesn't register device names. Use the IP address |
| Page says **No SD card detected** | No card, or **Enable SD Card** is off under **Controller > SD Card Logger**. Restart after fixing |
| Page says **SD card is connected to the PC over USB** | USB was connected at power-up. Unplug it and power cycle |
| Page says **SD card could not be used** | The card isn't FAT32 or exFAT, or a write to it failed |
| TunerStudio disconnects when a second computer connects | Only one TunerStudio connection is served at a time |

## Related

- [Atlas](/Hardware/Brain-Boards/Atlas/FOME-Atlas)
- [Data Logging](/Tools/Data-Logging)
