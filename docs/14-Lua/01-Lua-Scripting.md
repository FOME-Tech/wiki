---
description: Use Lua to extend and customize firmware behavior
---

# Lua Scripting

## Introduction

FOME extends and customizes firmware functionality and behavior through an embedded [Lua
interpreter](https://www.lua.org/docs.html). Sensors, signals, and engine controller state are exposed for reading
and manipulation, allowing the user to tailor a control strategy to fit a specific application's needs.

This page documents the most up-to-date version of FOME's Lua scripting support: not all interfaces are supported in
earlier versions.

## Overview

FOME adds its own functions to Lua, for reading sensors and inputs, controlling outputs, adjusting fuel, timing and
other controls, and sending and receiving CAN frames. They are all listed in the
[Lua Function Reference](/Lua/Function-Reference). This page explains how to use them.

For examples, see the files in FOME's [`lua/examples/` directory](https://github.com/FOME-Tech/fome-fw/tree/master/firmware/controllers/lua/examples/).

For a basic introduction to the Lua language itself, see the [Lua reference manual](https://www.lua.org/manual/5.4/).

## Conventions

- The Lua interpreter will trigger an error if there is a mistake in the program: check the FOME Console to see errors and script output.
- Very deeply nested code fails to load with the error `script too deeply nested`. Use `elseif` rather than `else if` for long chains of conditions, as each `else if` nests another level, and split very long `..` string concatenations across several statements.
- Index conventions vary by function. Most `index` parameters (e.g. PWM channels, aux analog/digital, digital I/O) are 0-based, but tables, curves, Lua gauges, persistent values, and CAN bus channels are 1-based, matching their numbering in TunerStudio. Each function's documentation calls out the correct range.
- Of Lua's standard libraries, only `math` is available. Functions such as `pairs`, `ipairs`, `type`, `tostring`, `string.format` and `table.insert` don't exist on the ECU, and calling one is an error. `print` is FOME's own version and takes a single value.
- Index conventions vary by function. Most `index` parameters (e.g. PWM channels, aux analog/digital, digital I/O) are 0-based, but tables, curves, Lua gauges, persistent values, and CAN bus channels are 1-based, matching their numbering in TunerStudio. The exception is the `bus` passed to [CAN receive callbacks](#receiving-can-frames), which is 0-based. The [function reference](/Lua/Function-Reference) gives the range for each function.

## Writing Your Script

The entire Lua script is read and validated at startup, then a global script function named `onTick` is invoked periodically by the firmware.

Here is a simple script to illustrate this behavior:

```lua
print('Hello FOME via Lua!')

function onTick()
    print('FOME called onTick()')
end
```

## User-Defined Lookup Tables and Curves

FOME provides for user-defined lookup tables and curves for use with Lua scripting. These tables and curves are set in
the FOME configuration (via TunerStudio) and lookups are interpolated along their definition.

The tables and curves have user-definable names up to sixteen characters long. Their names and definitions are
configurable in the *Advanced > Lua Calibrations* menu in TunerStudio.

### 3D Tables

FOME provides four user-definable three-dimensional tables for use with Lua scripting. The first table affords the most
precision, defined by single-precision floating-point values, while the remaining three tables are defined by 8-bit
integers; all tables are eight by eight in dimension, defined by 16-bit integer coordinates.

![lua user-defined table](./Lua-Scripting/user-defined-table.png)

Two functions are provided to interact with the user-defined tables:

- [`findTableIndex(name)`](/Lua/Function-Reference#findtableindexname)
- [`table3d(index, x, y)`](/Lua/Function-Reference#table3dindex-x-y)

### 2D Curves

FOME provides six user-definable two-dimensional curves for use with Lua scripting. The first two curves afford the
most accuracy, defined by sixteen single-precision floating-point coordinates, while the remaining four curves are
defined by eight single-precision floating-point coordinates.

![lua user-defined curve](./Lua-Scripting/user-defined-curve.png)

Two functions are provided to interact with the user-defined curves:

- [`findCurveIndex(name)`](/Lua/Function-Reference#findcurveindexname)
- [`curve(index, x)`](/Lua/Function-Reference#curveindex-x)

## User-Defined Settings

FOME provides eight user-definable single-precision floating-point settings for use with Lua scripting.

![lua user-defined settings](./Lua-Scripting/user-defined-settings.png)

One function is provided to interact with the user-defined settings:

- [`findSetting(name, defaultValue)`](/Lua/Function-Reference#findsettingname-defaultvalue)

## Persistent Values

FOME provides 64 numeric persistent values for use with Lua scripting. Persistent values are stored in MCU backup
SRAM, which is preserved across ignition/power cycles for as long as the ECU has any source of power (including the
backup battery on supported boards). They are useful for retaining state between runs, e.g. trip counters or learned
values.

Persistent values require backup SRAM hardware support; calling these functions on a board without backup SRAM raises
a Lua error.

- [`getPersistentValue(index)`](/Lua/Function-Reference#getpersistentvalueindex)
- [`storePersistentValue(index, value)`](/Lua/Function-Reference#storepersistentvalueindex-value)

## Timers

A `Timer` measures elapsed time. It counts up to about 1070 seconds (just under 18 minutes) and then stays there. A new
timer starts at that maximum, not at zero, until you call `reset`.

```lua
timer = Timer.new()
timer:reset()

function onTick()
    if timer:getElapsedSeconds() > 5 then
        print('5 seconds have passed')
        timer:reset()
    end
end
```

Call the methods of a timer, PID controller or Lua sensor on your own object, with a colon: `timer:reset()`, not
`Timer.reset()`.

## PID Controllers

`Pid` is a [PID (proportional-integral-derivative) controller](https://en.wikipedia.org/wiki/Proportional%E2%80%93integral%E2%80%93derivative_controller#Fundamental_operation).

$$u(t) = K_\text{p} e(t) + K_\text{i} \int_0^t e(\tau) \,\mathrm{d}\tau + K_\text{d} \frac{\mathrm{d}e(t)}{\mathrm{d}t}$$

It measures the time between `get` calls itself, so call it regularly, for example once in each `onTick`.

```lua
-- proportional, integral and derivative factors, then the lowest and highest output
pid = Pid.new(1.5, 0.2, 0.1, -80, 80)

function onTick()
    output = pid:get(target, input)
end
```

## Inputs and Outputs

Scripts can read the analog and digital inputs, and drive the outputs, that are assigned to Lua in TunerStudio. The
numbers in the functions start at 0, so *ADC #1* has index `0`.

Analog inputs, read with [`getAuxAnalog`](/Lua/Function-Reference#getauxanalogindex):

![lua analog aux](./Lua-Scripting/lua-analog-aux-inputs.png)

Digital inputs, read with [`getAuxDigital`](/Lua/Function-Reference#getauxdigitalindex):

![lua digital aux](./Lua-Scripting/lua-digital-aux-inputs.png)

Outputs, driven with [`startPwm`](/Lua/Function-Reference#startpwmindex-frequency-duty):

![lua outputs](./Lua-Scripting/lua-outputs.png)

## Lua Sensors

A script can act as the source of a firmware sensor, for example to use a pressure that arrives over CAN. The sensor
keeps the value you set until you set a new one. If the script stops setting it, the sensor becomes invalid after 100
milliseconds, or the time given to `setTimeout`.

```lua
sensor = Sensor.new("OilPressure")
sensor:set(350)
```

If a Lua sensor takes the place of a pedal position sensor, call
[`restartEtb`](/Lua/Function-Reference#restartetb) once it has a valid value, so that electronic throttle control picks
it up.

To only show a value in TunerStudio, [`setLuaGauge`](/Lua/Function-Reference#setluagaugeindex-value) is simpler.

## Adjustments and Settings

Adjustments such as [`setFuelMult`](/Lua/Function-Reference#setfuelmultcoefficient) and
[`setTimingAdd`](/Lua/Function-Reference#settimingaddangle) keep their last value and are applied on every engine cycle.

:::warning
[`setEtbAdd`](/Lua/Function-Reference#setetbaddpercent) is different. If the script doesn't call it again within 200 ms,
the adjustment goes back to `0`, so that the throttle returns to the driver's request if the script stops. Call it at a
tick rate of more than 5 Hz.
:::

[`getCalibration`](/Lua/Function-Reference#getcalibrationname) and
[`setCalibration`](/Lua/Function-Reference#setcalibrationname-value-needevent) read and change a setting by its name in
the firmware, for example `cranking.rpm`. Pass `true` as the last argument if other parts of the firmware need to react
to the change, such as a trigger setting. [`getOutput`](/Lua/Function-Reference#getoutputname) reads the live values that
TunerStudio shows in gauges and logs.

## CAN Bus

All FOME boards support at least one [CAN](/CAN) bus, which has index 1. Some recent boards support a second bus, with
index 2.

### Receiving CAN Frames

Use [`canRxAdd`](/Lua/Function-Reference#canrxaddbus-id-callback) to receive frames with one CAN ID, or
[`canRxAddMask`](/Lua/Function-Reference#canrxaddmaskbus-id-mask-callback) to receive a range of IDs. With a mask, a
frame passes when its CAN ID, combined with the mask by a bitwise AND, equals the filter's `id`, so `id` must not contain
any bits that aren't in the mask. A script can add up to 48 filters. One more than that is a fatal error
(*`OBD_PCM_Processor_Fault`: Too many Lua CAN RX filters*).

When not using the forms of `canRxAdd` and `canRxAddMask` with a `callback` argument, FOME will invoke the global
`onCanRx` function defined in the Lua script.  Otherwise, the function referenced in the `callback` argument will be
invoked.

The `callback` argument and `onCanRx` function is expected to be a Lua function with the following parameters:

|parameter|type|description|
|-:|--|:-|
|`bus`|integer|The CAN bus the frame was received on, counting from 0: `0` is bus 1 and `1` is bus 2.|
|`id`|integer|The CAN ID of the received frame.|
|`dlc`|integer|The received CAN frame's data length.|
|`data`|integer table|The received CAN frame's data; an integer table from index 1 through `dlc`.|

:::warning
The `bus` passed to a callback counts from 0, but `canRxAdd`, `canRxAddMask` and `txCan` count from 1. To reply on the
bus a frame came from, use `txCan(bus + 1, ...)`.
:::

A script using the `canRxAdd`/`canRxAddMask` functions might look as follows:

```lua
function onCanRx(bus, id, dlc, data)
    -- Do things with received CAN frame data!
    firstByte = data[1]
end

function handleSpecialCanRx(bus, id, dlc, data)
    -- Do things with received CAN frame data!
end

-- data handled in global onCanRx function
canRxAdd(1, 0x55)

-- data handled in special callback function, for IDs 0x40 through 0x4F
canRxAddMask(2, 0x40, 0x7F0, handleSpecialCanRx)
```

### Sending CAN Frames

Use [`txCan`](/Lua/Function-Reference#txcanbus-id-isextended-data) to send a frame with up to 8 bytes of data.

:::note

`txCan` reads `data` from index 1 and stops at the first empty element, which sets the length of the frame. If you only fill some of the bytes, start with a table that has a value for every byte. Otherwise the frame is cut short, or sent with no data at all, without an error.

:::

```lua
-- Right: all 8 bytes have a value, then bytes 3 and 8 are changed
data = { 0, 0, 0, 0, 0, 0, 0, 0 }
data[3] = 90
data[8] = 50
txCan(1, 0x203, 0, data) -- sends 8 bytes

-- Wrong: data[1] is empty, so the frame has no data
data = {}
data[3] = 90
data[8] = 50
txCan(1, 0x203, 0, data) -- sends 0 bytes
```
