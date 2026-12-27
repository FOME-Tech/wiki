# Performing a Safe First Start

Most first-start trouble comes from wiring, sensors or timing, not the fuel table. This procedure checks each of them before there's any fuel in the engine. Finish [setting up the board](/Intro-Start-Here/HT-Set-Up) first.

## Safety

- Don't do the first start alone. Have a second person watch the engine bay while you watch the laptop.
- Keep a fire extinguisher rated for fuel and electrical fires within arm's reach. You need it for the output tests too.
- Clear away flammable liquids, rags, loose tools and anything near the belts and fans.
- Work outside or with good ventilation.
- Put the car in neutral or park, put the parking brake on and chock the wheels.
- Agree how you'll stop the engine: ignition off.

:::warning
If you smell strong fuel, see a leak, or hear knocking or grinding, stop straight away.
:::

## 1. Before you begin

- The battery is fully charged and the starter turns the engine briskly.
- The engine has oil and coolant, and there's fresh fuel in the tank.
- You know which mark on the crank pulley is TDC for cylinder 1, and you have a timing light.
- The injectors and coils are wired to the outputs set in TunerStudio.
- **The fuel pump fuse or relay is out.** The ECU runs the pump for a moment every time the ignition comes on. Pulling the fuse is the only sure way to keep fuel out of the rail during the first checks. If the rail is already under pressure, relieve it.

## 2. Check the sensors

Switch the ignition on, but don't start the engine. Connect TunerStudio, and check these readings:

| Reading | What to expect |
| --- | --- |
| **RPM - engine speed** | 0 |
| **Battery** | About 12.5 V, close to a multimeter across the battery |
| **Coolant temp** and **Intake air temp** | Both close to the outside air temperature on a cold engine |
| **MAP** | Local air pressure: about 100 kPa at sea level, lower at altitude |
| **Throttle position** | 0 % closed, 100 % wide open, moving smoothly in between |

To calibrate the throttle position sensor (TPS) on a cable throttle:

1. Open **Tools > Calibrate TPS** in TunerStudio.
2. With the throttle closed, capture the closed position.
3. Hold the pedal to the floor and capture the full throttle position.
4. Accept the values, then burn.

[Throttle Position Sensor](/Sensors-And-Gauges/General-Sensors/TPS) shows how to calibrate it from the sensor voltage instead. On a drive-by-wire car, calibrate both the [pedal](/Sensors-And-Gauges/Driver-Controls-And-Feedback/APP) and the [throttle](/Air-Path/ETB/ETB-TPS).

The indicators below the gauges should show no critical error and no sensor errors. If one does, fix the cause before you go on. See [Fault Codes](/Limits-And-Protections/Fault-Codes).

## 3. Test the outputs

Do these tests with the fuel pump fuse still out and the engine stopped.

:::warning
Coils make enough voltage to injure you. Don't hold a plug or lead during a test. If there's any fuel or fuel smell around, don't test spark.
:::

1. **Injectors.** Press each button in **Fuel > Injector test**, and check that the right injector clicks. See [Injector Testing](/Fuel/Injectors/Injector-testing).
2. **Coils.** Read the safety notes in [Ignition Coil Test](/Ignition/Ignition-Settings/Ignition-coil-testing). Then press each button in **Ignition > Ignition coil test**, and check that the right cylinder sparks.
3. **Everything else.** Use **Controller > Bench test** for the fans and the idle valve. See [Bench Test](/Tools/Bench-Test).

## 4. Check the crank signal

1. Turn off **Enabled** in **Fuel > Injection configuration** and in **Ignition > Ignition settings**.
2. Burn. The **Injection OK** and **Ignition OK** indicators change to "setting disabled".
3. Crank the engine for a few seconds and watch TunerStudio:
   - **RPM - engine speed** should show a steady cranking speed, typically 150 to 400 RPM.
   - **Trigger OK** should not change to **Trigger ERR**.

If either is wrong, follow [Trigger Troubleshooting](/Base-Engine/Trigger/Trigger-Troubleshooting). It uses the **Trigger Logger**, on TunerStudio's **Diagnostics & High Speed Loggers** tab, to record the signal.

On a new or rebuilt engine, use this cranking to build oil pressure too.

## 5. Check the timing while cranking

Do this before adding fuel. Badly wrong timing can make the engine kick back or backfire.

1. Turn **Enabled** back on in **Ignition > Ignition settings**. Leave injection off and the pump fuse out.
2. In the same dialog, set **Timing Mode** to **fixed**.
3. Set **Fixed Timing** to a value you can read on your pulley marks, such as 10.
4. In **Cranking > Cranking settings**, write down the present **Timing Advance mode** and **Fixed cranking advance**.
5. Set **Timing Advance mode** to **Fixed (auto taper)**.
6. Set **Fixed cranking advance** to the same value as **Fixed Timing**, then burn. The ECU now uses that one angle both while cranking and once running.
7. Connect the timing light to cylinder 1 and crank the engine.
8. If the marks don't agree with your value, correct **Trigger Angle Advance**. See [Trigger Setup](/Base-Engine/Trigger/Trigger-Setup#trigger-angle-advance).

The mark moves around a little at cranking speed, so get it close for now. You set it accurately once the engine runs.

## 6. Check for fuel leaks

1. Switch the ignition off and refit the fuel pump fuse or relay.
2. Switch the ignition on. The pump should run for a moment.
3. Press **Fuel pump on** in **Controller > Bench test**. The pump now runs until you press **Fuel pump off**, even with the engine stopped.
4. Check the fuel pressure.
5. Look for leaks at every joint, hose and injector.
6. Press **Fuel pump off**.

## 7. Start the engine

1. Turn **Enabled** back on in **Fuel > Injection configuration**, and burn.
2. With the ignition on, check that **Injection OK** and **Ignition OK** both show OK.
3. Start a [data log](/Tools/Data-Logging). If the engine doesn't start, the log helps you find out why.
4. Crank for up to about 10 seconds at a time. Let the starter cool between attempts.
5. If the engine catches but struggles, open the throttle slightly.
6. If it doesn't catch after a few attempts, stop and use the [table below](#troubleshooting). More cranking just floods it.

The ECU normally needs only a turn or two of the crank to find its position.

## 8. Once it's running

:::warning
Don't drive the car or load the engine until the timing light agrees with the ECU and the fuelling is close to target.
:::

1. If there's no oil pressure within a few seconds, stop the engine.
2. Check for fuel, oil and coolant leaks.
3. Set the timing accurately with the timing light. See [Trigger Setup](/Base-Engine/Trigger/Trigger-Setup#setup).
4. Set **Timing Mode** back to **dynamic**.
5. Set **Timing Advance mode** and **Fixed cranking advance** back to the values you wrote down, then burn.
6. Once the wideband has warmed up, watch **Lambda 1**. If the engine is very rich or lean, correct the fuelling before you let it idle for long.
7. Watch **Coolant temp** while the engine warms up. It should climb steadily and level off, and the fans should come on at the temperature you set.
8. Save the tune to your computer.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| No RPM while cranking | Crank sensor wiring or input. See [Trigger Troubleshooting](/Base-Engine/Trigger/Trigger-Troubleshooting) |
| RPM shows, but no spark or fuel | Read the reason on the **Injection OK** and **Ignition OK** indicators. See [Fuel and Ignition Cut Codes](/Limits-And-Protections/Clear-Reason-Codes) |
| Spark and RPM are fine, no sign of firing | No fuel pressure, or far too little [cranking fuel](/Cranking-Control/Cranking-Fuel) |
| Wet plugs, strong fuel smell | Flooded. Stop and let it air out. If **Enable flood clear** is on, crank with the pedal to the floor. This keeps the injectors off |
| Kicks back or backfires | Timing or [firing order](/Base-Engine/Firing-Order) wrong, or a coil on the wrong cylinder. Go back to sections 3 and 5 |
| Timing light looks right, but it runs badly or not at all | Timing a full crank turn out. See [Trigger Angle Advance](/Base-Engine/Trigger/Trigger-Setup#trigger-angle-advance) |
| Fires, then dies | Not enough [after-start enrichment](/Cranking-Control/Cranking-Fuel/After-Start-Enrichment) or idle air |

If you're still stuck, ask on the [FOME Discord](https://discord.gg/EEg2fbhQD4). Post your tune and a log of a start attempt.

## Related

- [Quick Start to fuel tuning](/Fundamentals-Of-Tuning/Quick-Start-to-fuel-tuning)
- [Idle Tuning](/Idle-Control/Idle-Tuning)
- [Main Relay](/Outputs/Main-Relay)
