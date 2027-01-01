# Knock Sensing

Knock sensing listens to a knock sensor on the engine block after every spark, and pulls ignition timing when it hears knock. It's a safety net for when fuel quality, heat or a tuning mistake push the engine into knock. It doesn't replace a safe ignition table. For what knock is and why it matters, see [Knock](/Fundamentals-Of-Tuning/Knock).

Settings are under **Ignition > Knock sensing**, **Ignition > Max knock retard** and **Ignition > Knock sensor gain**.

## How it works

**Listening.** When each cylinder's spark fires, the ECU samples that cylinder's knock sensor input for **Knock sampling duration** crank degrees. Sampling only happens once the engine is running, not while cranking. The window is converted to time at the current RPM and is limited to about 8 ms, so at very low RPM a long window is cut short.

**Measuring.** The samples go through a digital band-pass filter centred on the engine's knock frequency. The ECU works this out from **Cylinder bore** unless you set **Override knock filter frequency**. The energy that gets through is reported as a level in dBv (decibels relative to 1 V). Quieter is more negative. The cylinder's knock gain is then added to that level.

**Deciding.** The level is compared with the threshold curve at the current RPM. Anything above the curve is a knock event.

**Responding.** Each knock event adds retard. The amount is **Retard aggression** percent of the knocking cylinder's current timing advance plus 20°. For example, at 30° BTDC and 10 %, one knock event adds (30 + 20) × 10 % = 5° of retard. Total retard can't exceed the **Max knock retard** table at the current RPM and load.

The retard is one value that applies to all cylinders, whichever cylinder knocked. Detection, gain and logging are per cylinder.

**Recovering.** Retard is removed continuously at **Retard reapply rate** degrees per second, until it's back to zero or another knock event adds more.

The knock inputs are fixed by the board, so there's nothing to assign. The **Knock sensing** menu only appears on boards that have knock inputs, and on most of those **Enable** is on by default. Changes take effect when you burn.

## Settings

### Knock sensing

| Setting | Units | Description |
| --- | --- | --- |
| Enable | - | Turns knock sensing and knock retard on |
| Cylinder bore | mm | Used to work out the knock frequency. Hidden when an override frequency is set |
| Override knock filter frequency | kHz | Filter centre frequency. Leave at 0 to calculate it from the bore |
| Knock sampling duration | Deg | How long to listen after each spark |
| Cylinder 1 to Cylinder 12 | - | Which knock input each cylinder is read from (see below) |
| Dead sensor threshold | dBv | Level below which an input is treated as dead |
| Dead sensor timeout | seconds | How long the level must stay below the threshold before a fault is set. 0 turns the check off |
| Dead sensor severity | - | What to do when the fault is set (see [Fault Codes](/Limits-And-Protections/Fault-Codes)) |
| Retard aggression | % | Retard added per knock event, as a percentage of the cylinder's timing plus 20° |
| Retard reapply rate | deg/s | How fast retard is removed again |
| Engine knock threshold RPM based | RPM / dBv | Knock threshold against RPM. Levels above the curve count as knock |

### Max knock retard

A table of the most retard knock control may apply, against RPM and ignition load. Use it to allow more retard where knock does most damage (high load), and little or none where false knock is likely, such as idle and light load.

The limit is checked when a knock event happens. If the engine moves to a cell with a lower limit, existing retard isn't cut straight away. It decays at the reapply rate, or is trimmed to the new limit at the next knock event.

A table full of zeros means knock is still detected and logged, but timing is never pulled.

### Knock gain cyl 1 to 12

One table per cylinder, against RPM and ignition load, in dB. The value is added to that cylinder's knock level before it's compared with the threshold, and before it's logged. Use it to even out cylinders that sit at different distances from the sensor, so that one threshold curve works for all of them. Positive gain makes a cylinder more sensitive.

### Knock frequency

With **Override knock filter frequency** at 0, the ECU uses 1140 ÷ bore (mm) kHz. That's 14.6 kHz for a 78 mm bore and 13.3 kHz for 86 mm. This already includes the "second harmonic" doubling that some guides tell you to do by hand, so in most cases you only need to enter the bore. Use the override if you've measured the engine's knock frequency, for example with the console's [Knock Spectrogram](/Tools/FOME-Console#knock-spectrogram).

If the override is 0, a bore of 0 leaves knock sensing doing nothing, with no error. A bore outside 10 to 200 mm is a critical error, and the engine won't run until you fix it.

### Cylinder sensor selection

On boards with two knock inputs, such as Proteus and Atlas, choose the sensor closest to each cylinder, typically one per bank on a V engine. On boards with a single knock input, every cylinder is read from that input whatever you select, so leave them all on **Channel 1**.

## Setup

### Choosing and mounting a sensor

Knock sensors are essentially microphones. Older sensors (for example Gen3 GM V8) are built to respond around one frequency, while most newer ones, such as the Bosch "donut" sensors, have a flat response. FOME does its own band-pass filtering, so a flat-response sensor from a 2010-or-newer vehicle is usually the best choice.

The sensor hears everything, not just knock. Solid engine mounts, tyres and poor alignment, worn idler or accessory bearings, timing gears, pumps, superchargers and injectors all add noise. Electrical interference adds more, usually from poor grounding or knock wiring run near the alternator, coils or plug leads. Use shielded wire and keep it away from those.

Placement matters, which is why many newer engines use more than one sensor. If the engine has a cylinder known for knocking, mount the sensor closer to it. Torque the sensor to the manufacturer's figure, because a loose sensor hears less.

### Procedure

1. Wire the sensor to the board's knock input (see your board's pinout).
2. Set **Enable** and **Cylinder bore**. Leave **Override knock filter frequency** at 0 unless you've measured the knock frequency.
3. Leave **Knock sampling duration** at its default to start with.
4. If the board has two knock inputs, set each cylinder to its nearest sensor.
5. Make the engine safe from knock for the next step: take a few degrees of timing out, run good fuel and lower boost. The baseline log must contain no knock.
6. Log from idle to redline at light load. Driving gently on the road, or a loaded rev on stands, both work. Overrun with the injectors cut is also quiet, but it misses noise from belt-driven accessories and superchargers. Each **Knock: Cyl** channel holds its peak for 50 ms, so logging at 20 samples per second or faster won't miss a peak.
7. Put back the timing and other changes from step 5.
8. In MegaLogViewer, make a scatter plot of **Knock: Current level** (or each **Knock: Cyl** channel) against RPM. Filters help remove unwanted data, for example `[RPM-4]<=[Field.RPM]&&[TPS]<50` for overrun and `[Ign: Load]>60` for high load.
   ![Knock level against RPM](<./Knock Control/knock current vs rpm.png>)
9. Set **Engine knock threshold RPM based** to sit just above the top of the noise across the RPM range. Around 4 dB clear of it is a reasonable start. Keep it tight: a system that occasionally reacts to noise is better than one that misses light knock.
   ![Threshold curve fitted over the noise](<./Knock Control/knock threshold curve fitted.png>)
10. Set **Retard aggression**. About 5 % is mild and 15 % is aggressive.
11. Set **Retard reapply rate**. Slower recovery is safer, but leaves timing out for longer after a one-off event.
12. Fill in **Max knock retard**. Allow the most retard at high load, and little or none at idle and light load if noise causes false knock there.
13. If cylinders read differently in the logs, use the **Knock gain** tables to bring them into line with the threshold.

## Checking it works

Gauges: **Knock level**, **Knock Cyl 1** to **Knock Cyl 12**, **Knock retard** and **Knock count**. The **KNOCK** indicator lights for half a second after each knock event, and **Knock retard active** stays lit while any retard is applied.

Log channels: **Knock: Current level** (loudest cylinder), **Knock: Cyl 1** to **Knock: Cyl 12**, **Knock: Threshold**, **Knock: Retard**, **Knock: Max retard**, **Knock: Count**, **Knock: Detected recently** and **Knock: Retard active**.

- The level should rise smoothly with RPM. A level that stays flat and very low whatever the engine does means the sensor isn't connected.
- With the engine idling, a light tap on the block near the sensor will usually show up as spikes.
- At steady light load, levels should stay below **Knock: Threshold**, and **Knock: Retard** should stay at zero.

### Reading knock logs

The signal you want is the knock from each cylinder, and everything else is noise. You get better detection either by making knock louder at the sensor (move it closer to the cylinders) or by making the engine quieter (fix noisy bearings, use softer mounts).

Knock shows up as sharp spikes, and it's random: you won't get the same knock on every cycle. In a time plot, look for spikes in the per-cylinder levels well above the threshold:

![Knock spikes in a time plot](<./Knock Control/knock-time.png>)

In a scatter plot, knock shows up as outliers above the normal noise band, especially at high load:

![Knocking engine, scatter plot](<./Knock Control/knock-example-2.webp>)
![Knocking engine, one cylinder](<./Knock Control/knock-example.png>)

A clean engine looks like this. The noise sits in a narrower band at each RPM, so knock would stand out more clearly:

![Engine without knock, scatter plot](<./Knock Control/un-knock-example.png>)

Look for patterns, such as knock level rising with throttle at constant RPM, spikes at particular loads, or one cylinder louder than the rest.

## If it fails

With **Dead sensor timeout** above 0, the ECU checks each knock input while the engine is running. If the level on an input stays below **Dead sensor threshold** for the timeout, it sets P0327 (input 1) or P0332 (input 2), handled as set by **Dead sensor severity**. The level compared includes the cylinder's knock gain.

The ECU doesn't pull timing to make up for a dead sensor. Knock control simply hears nothing, so no knock is detected and no retard is applied.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Knock count rises but timing never changes | **Max knock retard** is zero at that operating point, or **Retard aggression** is 0 |
| Knock detected with no audible knock | Threshold too close to the noise, a noisy accessory or bearing, or electrical noise on the sensor wiring |
| Levels flat and very low, P0327 or P0332 | Sensor unplugged, broken wire or poor sensor mounting |
| Knock levels never change at all | **Enable** off, or **Cylinder bore** at 0 with no override frequency |
| Critical error naming the knock bore or frequency | **Cylinder bore** outside 10 to 200 mm, or an override frequency far too low |
| One cylinder always reads much louder or quieter | Sensor placement. Even it out with that cylinder's **Knock gain** table |
| Timing stays retarded for a long time after knock | **Retard reapply rate** set low |

For deeper analysis, use the [Knock Spectrogram](/Tools/FOME-Console#knock-spectrogram) tab in the FOME console. It shows the frequency content of the engine noise and of knock, and which filter frequency separates them best.

## Related

- [Knock](/Fundamentals-Of-Tuning/Knock)
- [Ignition Advance Table](/Ignition/Ignition-Settings/Ignition-Advance-Table)
- [Ignition Cylinder Trim](/Ignition/Ignition-Settings/Ignition-Cylinder-Trim)
- [Fault Codes](/Limits-And-Protections/Fault-Codes)
- [Data Logging](/Tools/Data-Logging)
- [Miata knock sensor install](/Vehicle-Specific/Mazda-MX5-Miata/Miata-Knock-Sensor)
