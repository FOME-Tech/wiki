# Cylinder Fuel Trims

Cylinders don't all get the same air and fuel. Manifold design, injector variation and uneven cooling leave some richer or leaner than others. Cylinder fuel trims add or remove a percentage of fuel on one cylinder at a time, to even them out. Use them only once the VE table is tuned and you have measured a difference between cylinders.

The tables are under **Fuel > Cylinder fuel trims**, one per cylinder.

## How it works

Each cylinder's fuel is multiplied by its own trim, looked up by RPM and fuel load. A value of +5 gives that cylinder 5% more fuel, and -5 gives it 5% less. The trim also applies while cranking.

**Fuel trim cyl 3** is for cylinder number 3, not the third cylinder in the firing order.

### With closed loop fuel correction

[Closed loop correction](/Fuel/Fuel-Settings/Closed-Loop-Fuel) trims a whole bank from one lambda sensor, and the cylinder trims multiply on top of it. The sensor only sees the bank's average, so it can't correct one cylinder. It also reacts to your trims: add 4% to one cylinder of four and the average goes about 1% rich, so closed loop takes about 1% off all four.

### Injection mode

The trims only separate cylinders fully in **Sequential** mode:

| Mode | Effect of the trims |
| --- | --- |
| Sequential | Each cylinder gets its own trim |
| Batch | Each injector fires twice, once with its own trim and once with the trim of the cylinder 360° away in the firing order. Both get the average of the two. With firing order 1-3-4-2, +6% on cylinder 1 alone gives +3% on cylinders 1 and 4 |
| Simultaneous, Single Point | Every cylinder gets the average of all the trims |

With **Sequential** selected, the engine still runs in batch until the cam syncs. **Fuel: Injection mode** in the log shows the mode in use (1 is sequential). See [Injector Configuration](/Fuel/Injectors/Injector-configuration).

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Fuel trim cyl 1 to 12 | % | 4x4 table per cylinder, from -25 to +25. Only tables up to the configured cylinder count are shown |
| RPM axis | RPM | Shared by all the cylinder trim tables |
| Load axis | load | Shared by all the cylinder trim tables. Uses **Fuel: Load**: MAP with speed density, TPS with Alpha-N, cylinder filling with MAF |

Changing an axis on one cylinder's table changes it for all of them. Keep both axes in ascending order.

## Setup

1. Tune the VE table and target lambda first, with all the trims at 0.
2. Make sure the engine runs in **Sequential** mode, with cam sync.
3. Set the shared RPM and load axes to cover where you measured the difference.
4. Turn closed loop correction off while testing, so it doesn't move the other cylinders.
5. Trim the outliers in small steps of 1 to 2%, and measure again after each change. If the cause is injector variation, expect a similar trim everywhere. If it's airflow, expect it to change with RPM and load.
6. Keep the trims averaging about zero across each bank. If they don't, correct the VE table instead.

:::warning
Be careful removing fuel at high load. If the measurement was wrong, that cylinder runs lean where it can do the most damage.
:::

## Checking it works

Repeat the measurement you used to find the difference. There's no log channel for the fuel given to each cylinder. **Fuel: Last inj pulse width** is cylinder 1 only, so it shows cylinder 1's trim and no other.

**Fuel: injector duty cycle** doesn't include the trims. A cylinder with a positive trim runs at a higher duty than the log shows, so leave some margin.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Trimming one cylinder changes two | Running in batch. Check **Fuel: Injection mode** |
| Trim seems to affect the wrong cylinder | Injector outputs assigned to the wrong cylinders. Check with the injector test |
| Other cylinders go lean when you richen one | Closed loop correction reacting to the bank average |
| One cylinder needs a very large trim | A fault, such as a blocked injector or an air leak |

## Related

- [Injector Configuration](/Fuel/Injectors/Injector-configuration)
- [Cylinder Bank Selection](/Fuel/Injectors/Cylinder-Bank-Selection)
- [Closed Loop Fuel Correction](/Fuel/Fuel-Settings/Closed-Loop-Fuel)
- [Ignition Cylinder Trim](/Ignition/Ignition-Settings/Ignition-Cylinder-Trim)
