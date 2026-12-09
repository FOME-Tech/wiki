# Cranking RPM Limit

The cranking RPM limit informs the ECU to transition out of cranking mode once the engine RPM exceeds the set limit. Typically values in the 350-450 RPM range are reasonable values.

## Choosing the limit

Once RPM passes the limit, the engine counts as running until it stops, even if RPM falls back below the limit (see [Cranking Fuel](/Cranking-Control/Cranking-Fuel)). From then on it gets running fuel and [After-Start Enrichment](/Cranking-Control/Cranking-Fuel/After-Start-Enrichment) instead of cranking fuel.

A strong start passes through the limit in a fraction of a second, so the value hardly matters for it. It matters for a weak first catch: one that crosses the limit briefly and then sags is fuelled by the running calculation from then on, and may die. If your starts do that, a higher limit keeps them on cranking fuel for longer.

Don't raise it close to the RPM the engine settles at after a start. A start that doesn't flare much would then never leave cranking, and would keep getting cranking fuel, which is far more than a running engine needs. Keep a few hundred RPM of margin below the lowest idle speed.
