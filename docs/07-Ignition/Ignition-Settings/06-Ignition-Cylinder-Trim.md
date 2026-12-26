# Ignition Cylinder Trim

Cylinders differ in temperature and filling, so some knock before others. Ignition cylinder trims add or remove timing on one cylinder at a time, so one weak cylinder doesn't force you to retard them all.

The tables are under **Ignition > Cylinder ign trims**, one per cylinder.

## How it works

Each cylinder's trim is looked up by RPM and ignition load and added to its timing. A value of -1 retards that cylinder by 1°, and +1 advances it.

**Ignition trim cyl 3** is for cylinder number 3, not the third cylinder in the firing order.

Trims are added after the other corrections, so they also apply in **fixed** timing mode and while cranking. The result is still limited by **Minimum timing advance** and **Maximum timing advance**.

Trims don't change how [knock control](/Ignition/Knock-Control) responds: knock retard comes off all cylinders together, whichever one knocked.

## Settings

| Setting | Units | Description |
| --- | --- | --- |
| Ignition trim cyl 1 to 12 | deg | 4x4 table per cylinder, about -25 to +25. Only tables up to the configured cylinder count are shown |
| RPM axis | RPM | Shared by all the ignition trim tables |
| Load axis | load | Shared by all the ignition trim tables. Same input as the ignition table, see [Table Load Axis Overrides](/Fuel/Fuel-Settings/Override-Table-Axis) |

Changing an axis on one cylinder's table changes it for all of them. Keep both axes in ascending order.

## Setup

1. Tune the main ignition table first, with all the trims at 0.
2. Log knock and look for a cylinder, or group of cylinders, that knocks more than the rest, and where it does. The **Knock: Cyl 1** to **Knock: Cyl 12** channels show each cylinder.
3. Set the shared axes to cover that area.
4. Retard the affected cylinders in small steps, and log again.

A cylinder that reads louder isn't necessarily knocking more, as distance from the sensor changes the level. Correct that with the knock gain tables, not timing.

:::warning
Be careful adding advance to a cylinder at high load. If the measurement was wrong, that cylinder can knock badly.
:::

## Checking it works

Compare **Ign: Timing Cyl 1** to **Ign: Timing Cyl 12** in the log. **Ign: Timing Base** doesn't include the trims.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Trim seems to affect the wrong cylinder | Ignition outputs assigned to the wrong cylinders. Check with the coil test |
| Base timing check reads off by a few degrees | Cylinder 1 has a trim |
| Trim has no effect | RPM or load outside the area you changed, or a timing limit is being hit |

## Related

- [Ignition Advance Table](/Ignition/Ignition-Settings/Ignition-Advance-Table)
- [Knock Sensing](/Ignition/Knock-Control)
- [Cylinder Fuel Trims](/Fuel/Fuel-Settings/Cylinder-Fuel-Trim)
