# Miata Knock Sensor Upgrade

## Installation of Knock sensor

For __NA6 & NA8__ there is a M10x1.25 threaded blind hole that should be utilized for a knock sensor located above the Factory Oil Pressure sending unit below the intake manifold. You can access this with the intake manifold installed.

There are two steps required to install a __Bosch KS4-P__ sensor onto a 90-97 Miata block.

1. __Create clearance for the Knock Sensor__
    - Utilizing the factory Mazda oil pressure sender unit
        - Install a 1/8 BPST spacer (male to female)
        - Relocate using Oil sender remote mount kit
    - Replace OEM sender unit with a Pressure Transducer
        - Adapt from 1/8 BPST to Required fitting type (make sure to account for the spacing of the knock sensor)

2. __Mounting the knock sensor to the block and torquing it to 20nm.__
    - Given the engine's M10x1.25 specs, options include employing a M10x1.25 threadsert with a M8 X 1.25 Internal Thread, crafting a custom M10x1.25 to M8x1.25 threaded stud, or using a m8x1.25 Allen Bolt and using a Die to cut m10x1.25 threads onto the external section of the bolt head.

For __NB models__, a factory knock sensor is pre-installed on the block. However, replacing it with a Bosch KS4-P knock sensor can offer a broader frequency bandwidth for knock detection. To make the switch, similar steps apply, necessitating the use of a M10x1.25 threadsert with a M8 X 1.25 Internal Thread, a custom M10x1.25 to M8x1.25 threaded stud, or a M8x1.25 allen nolt with threads cut using a die onto the bolt head's external section. Once the Knock Sensor is torqued to the block, wiring it into the correct pinout on the ECU is the subsequent step.

Wiring might entail additional pins and connectors depending on the Miata's model year. Below are the pinouts for the current rev of ecu’s:

- 90-95 – 2P
- 96-97 – 1S
- NB1 – 1S
- NB2 – 4M

## Overview of the Block

![image](<Knock Sensor/block overview 1.webp>)
![image](<Knock Sensor/block overview 2.webp>)
![image](<Knock Sensor/block overview 3.webp>)
![image](<Knock Sensor/block overview 4.png>)
![image](<Knock Sensor/block overview 5.webp>)

## TunerStudio setup

For how knock control works and what each setting does, see [Knock Sensing](/Ignition/Knock-Control). This section covers the Miata specifics. The settings are under __Ignition > Knock sensing__.

:::warning
The baseline log in step 2 must be free of knock. Make the engine safe first by taking a few degrees out of the ignition table, using good fuel and lowering boost.
:::

1. __Enable the knock sensor__ and enter the __Cylinder bore__. Leave __Override knock filter frequency__ at 0.
    - The ECU works out the filter frequency from the bore as 1140 / bore (mm) kHz. This already includes the doubling (second harmonic) that older guides tell you to calculate by hand. A 78 mm NA6 gives 14.6 kHz, and an 83 mm NA8 or NB gives about 13.7 kHz.
    - Leave __Knock sampling duration__ at its default to start with.
    - All Miata ECUs have a single knock input, so every cylinder reads from that input.

2. __Record a baseline log from idle to redline at light load.__ The better the data, the better the threshold curve. Log at 100 samples per second or more (under Communications/Data Rate). Either of these works:
    - On jack stands with slight load applied, such as the brakes.
    - Driving on the road in a controlled fashion.

3. __Restore the ignition timing__ you removed (for example, add the 3 degrees back).

4. __Review the log in MegaLogViewer and make a scatter plot__ of __Knock: Current level__ against RPM. Ideally this shows the low-load noise of the engine across the whole RPM range, like the plot below.
    - Filter out deceleration and high-load data with these expressions:
        - Deceleration: `[RPM-4]<=[Field.RPM]&&[TPS]<50`
        - High load: `[Ign: Load]>60`

    ![image](<Knock Sensor/knock current vs rpm.png>)

5. __Set the threshold curve.__ Enter it in __Engine knock threshold RPM based__ (RPM against threshold in dBv). The curve should sit just over the top of the low-load noise and be tight to the measured data. In the plot below, the orange scatter is all data under 60 kPa and the grey line is a usable baseline curve. A system that occasionally reacts to noise is better than one that misses light knock. Take more logs to refine the curve.

    ![image](<Knock Sensor/knock threshold curve fitted.png>)

6. __Set the response.__ Each knock event retards the timing by __Retard aggression__ percent of the knocking cylinder's timing plus 20 degrees. About 5% is mild and 15% is very aggressive. __Retard reapply rate__ sets how fast the retard is removed again, in degrees per second.

7. __Set up the Max knock retard table.__ It limits how much retard knock control can apply, with RPM on the X axis and ignition load on the Y axis. Allow the most retard at high load, and little or none where noise could cause false knock, such as idle and light load.

    ![image](<Knock Sensor/max retard allowable.png>)

## Conclusion

Installing a knock sensor in a Mazda Miata involves accessing a threaded hole above the oil pressure sending unit under the intake manifold. NB models have a factory knock sensor, but a Bosch KS4-P sensor can offer a broader frequency bandwidth for better knock detection. Installation requires creating clearance for the sensor and mounting it to the block, then wiring it to the correct ECU pin. Once installed, set the bore, log a knock-free baseline to build the threshold curve, then set the retard aggression and the Max knock retard table.

## Knock Sensor Part list

|Knock|Bosch - Off the Shelf||
|---|---|---|
|Bosch KS4-P|0 261 231 173|FCP Euro 2-Pin RB-Kp.1 (F02U.B00.966-01) or 0 261 231 188 Ballenger 2-Pin Jetronic (D261.205.288-01) [LK-2 Connector]|
|Bosch KS4-R|0 261 231 218|eBay 2-Pin RB-Kp.1 or 0 261 231 223 eBay 2-Pin RB-Kp.3 (F02U.B00.967-01)|
|Bosch KS-1-S|0 261 231 120|FCP Euro Amazon 2-Pin RB-Kp.1 (F02U.B00.966-01) or 2-Pin Jetronic (D261.205.288-01) [LK-2 Connector]|
