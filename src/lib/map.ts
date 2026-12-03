import type { MapMarker } from "@/components/BoxMap";
import { formatKm, plural } from "@/lib/format";
import type { BoxSummary } from "@/server/boxes";

/** Only boxes with a public approximate position become map markers. */
export function toMarkers(boxes: BoxSummary[]): MapMarker[] {
  return boxes
    .filter(
      (b): b is BoxSummary & { marker: NonNullable<BoxSummary["marker"]> } => b.marker != null,
    )
    .map((b) => ({
      slug: b.slug,
      name: b.name,
      type: b.type,
      lat: b.marker.lat,
      lng: b.marker.lng,
      found: b.foundByViewer,
      meta: [
        b.distanceKm != null ? `${formatKm(b.distanceKm)} km` : null,
        plural(b.findCount, "achado", "achados"),
      ]
        .filter(Boolean)
        .join(" · "),
    }));
}
