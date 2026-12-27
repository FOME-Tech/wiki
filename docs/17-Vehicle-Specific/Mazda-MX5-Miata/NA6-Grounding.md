# NA6 Miata ECU Grounding

When you install a standalone ECU in an NA6, ground the sensors to the ECU only, not to the chassis as well. The factory harness joins the two at the intake manifold, so you need to cut one wire. This step is often missed.

## Why it matters

The ECU measures each sensor's voltage relative to its own ground. Current flowing through the engine and chassis makes the voltage there slightly different from the ECU's ground. If the sensor ground is also connected to the chassis, that difference adds noise and offsets to the sensor readings.

## Cut the chassis connection

1. Disconnect the battery.
2. Find the stud on the intake manifold, below the fuel rail and near the rear of the engine. It holds a P clamp for the wiring harness.

   ![Location of the stud on the intake manifold](<NA6 ECU Gnding/Picture1.jpg>)

3. Find the ring terminal on the stud. It joins a black wire (chassis ground) and a black/green wire (ECU ground).

   ![The black/green ground wire](<NA6 ECU Gnding/Picture2.jpg>)

4. Cut the black/green wire from the ring terminal. Leave the black wire connected.
5. Insulate the cut end with tape or heat shrink, so it can't touch the engine or chassis.

   ![The black/green wire after cutting](<NA6 ECU Gnding/Picture3.jpg>)

6. Reconnect the battery.

:::note
On a modified car, the grounds may have been moved. To find them, follow the harness from the passenger side firewall to the crank angle sensor.
:::

## NA6 wiring

If you have trouble finding the right wire, use the factory wiring information below. The black/green ground wire and the places it connects are highlighted. After the cut, the crank angle sensor is grounded only through the ECU.

![Table of NA6 ground locations](<NA6 ECU Gnding/Picture4.png>)

![NA6 engine wiring diagram, with the black/green ground wire highlighted](<NA6 ECU Gnding/Picture5.png>)
