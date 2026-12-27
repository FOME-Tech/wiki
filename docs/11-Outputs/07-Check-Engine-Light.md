# Check Engine Light

FOME can drive the check engine light in the dash, also called the MIL (malfunction indicator lamp), or a warning light you add yourself. The light shows that the ECU has power. It also blinks out stored fault codes, so you can read them without a laptop.

Settings are under **Base Engine > Outputs**, in the **Check Engine Settings** panel.

## How it works

| Situation | Light |
| --- | --- |
| ECU powers up | On for 3 seconds |
| No codes stored, engine stopped or cranking | On |
| No codes stored, engine running | Off |
| One or more codes stored | Blinks out each code in turn, then repeats. This happens with the engine stopped or running |

[Fault Codes](/Limits-And-Protections/Fault-Codes#on-the-check-engine-light) explains how to count the blinks, what each code means and how to clear them. Some warnings only appear in TunerStudio and the FOME console and never reach the light. That page lists them too.

:::tip
If you count blinks with the engine stopped, ignore the first pass and wait for the sequence to repeat. The light is already on when the first code starts, so its first blink is easy to miss.
:::

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Output | - | Pin the light is wired to. Some boards come with this already set |
| Output mode | - | Polarity and drive type of the output |
| Warning Period | seconds | How long the **Warning** indicator in TunerStudio stays on after a warning. The ECU doesn't report the same warning again within this time. Values below 3 act as 3 |

**Warning Period** has no effect on the light or on stored codes.

## Setup

1. Wire the light between a switched 12 V supply and a low-side output. Most factory dash lights already work this way, with the ECU grounding the wire to turn the light on.
2. Set **Output** to that pin.
3. Leave **Output mode** on **default**, then burn.
4. Switch the ignition off and wait for the ECU to power down.
5. Switch the ignition on again.

## Checking it works

With no codes stored, the light should be on with the ignition on and go out once the engine starts.

The **Check Engine** indicator in TunerStudio and the **checkEngine** log channel follow the light, including the blinks. They work even if **Output** isn't set. Compare them with the real light to tell a wiring problem from a settings problem.

To check the wiring, press **Check Engine** under **Controller > Bench test**. The light blinks for 16 seconds, half a second on and half a second off, even with codes stored. See [Bench Test](/Tools/Bench-Test).

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Light never comes on, but the **Check Engine** indicator does | **Output** not set or set to the wrong pin, blown bulb, or no 12 V at the light |
| Light is off with the engine stopped and on with it running | **Output mode** is inverted for your wiring |
| Light always on, even with the engine running and the **Check Engine** indicator off | Wire shorted to ground, wrong **Output**, or wrong **Output mode** |
| Light blinks in groups | Codes are stored. See [Fault Codes](/Limits-And-Protections/Fault-Codes) |
| TunerStudio shows a warning but the light doesn't blink | Not every warning is stored as a code. See [What shows where](/Limits-And-Protections/Fault-Codes#what-shows-where) |

## Related

- [Fault Codes](/Limits-And-Protections/Fault-Codes)
- [OBD2](/CAN/OBD2)
- [Tachometer Output](/Outputs/Tacho)
- [Speedometer Output](/Outputs/Speedometer)
