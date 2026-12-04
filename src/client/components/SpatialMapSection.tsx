import React, { useState } from "react";
import { CityType, ReportItem } from "../types";
import {
  formatAnimalLabel,
  formatStatusLabel,
  formatVaccinationLabel,
  projectCoordinatesToMap,
  unprojectMapToCoordinates,
} from "../utils/dispatchRules";

interface SpatialMapSectionProps {
  reports: ReportItem[];
  selectedReport: ReportItem | null;
  onSelectReport: (report: ReportItem) => void;
  onOpenReportAtCoords: (city: CityType, lat: string, lng: string) => void;
}

const MUNICIPAL_LANDMARKS: Array<{
  name: string;
  city: CityType;
  lng: number;
  lat: number;
}> = [
  { name: "CDA Sector 6", city: "CUTTACK", lng: 85.8341, lat: 20.4762 },
  { name: "Buxi Bazaar & Barabati", city: "CUTTACK", lng: 85.8792, lat: 20.4685 },
  { name: "Patia & InfoCity", city: "BHUBANESWAR", lng: 85.8189, lat: 20.3534 },
  { name: "Jayadev Vihar", city: "BHUBANESWAR", lng: 85.8165, lat: 20.2998 },
  { name: "Saheed Nagar", city: "BHUBANESWAR", lng: 85.8436, lat: 20.2896 },
  { name: "Old Town Lingaraj", city: "BHUBANESWAR", lng: 85.8338, lat: 20.2412 },
];

export const SpatialMapSection: React.FC<SpatialMapSectionProps> = ({
  reports,
  selectedReport,
  onSelectReport,
  onOpenReportAtCoords,
}) => {
  const [pickedCoords, setPickedCoords] = useState<{
    lat: number;
    lng: number;
    xPercent: number;
    yPercent: number;
  } | null>(null);

  const activeReport = selectedReport || reports[0] || null;

  const handleMapSurfaceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
    const yPercent = ((e.clientY - rect.top) / rect.height) * 100;
    const coords = unprojectMapToCoordinates(xPercent, yPercent);
    setPickedCoords({
      ...coords,
      xPercent,
      yPercent,
    });
  };

  const inferredCity: CityType =
    pickedCoords && pickedCoords.lat >= 20.41 ? "CUTTACK" : "BHUBANESWAR";

  return (
    <section
      id="map"
      className="py-12 scroll-mt-20 border-b border-[#E4E2DD] bg-white"
      aria-label="Twin-City Spatial GeoJSON Map"
    >
      <div className="max-w-[1360px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E4E2DD]">
          <div>
            <p className="text-xs font-semibold text-[#1B4332]">
              02. GeoJSON 2dsphere Spatial Index
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-[#141413] mt-1">
              Bhubaneswar – Cuttack Corridor Cartography
            </h2>
          </div>
          <p className="text-xs text-[#575653] max-w-md">
            Click any incident marker to inspect its vaccination and triage
            record, or click anywhere on the Twin-City canvas to pin exact GPS
            coordinates for a new field sighting.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 items-stretch">
          {/* Interactive Cartographic Canvas + Dedicated Footer Legend */}
          <div className="lg:col-span-8 flex flex-col rounded-xl border border-[#D5D2C8] overflow-hidden bg-[#F2F0E8]">
            <div
              onClick={handleMapSurfaceClick}
              data-testid="twin-city-map-canvas"
              className="relative w-full h-[420px] overflow-hidden cursor-crosshair select-none"
            >
              {/* Cartographic Grid & River Corridor SVG */}
              <svg
                className="w-full h-full"
                viewBox="0 0 800 500"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <pattern
                    id="map-grid"
                    width="40"
                    height="40"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 40 0 L 0 0 0 40"
                      fill="none"
                      stroke="#E2DFD5"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width="800" height="500" fill="url(#map-grid)" />

                {/* Mahanadi & Kathajodi River Channels separating Cuttack & Northern Bhubaneswar */}
                <path
                  d="M 0 110 Q 260 95, 480 125 T 800 105"
                  fill="none"
                  stroke="#CBD8DC"
                  strokeWidth="26"
                  strokeLinecap="round"
                />
                <path
                  d="M 180 112 Q 380 165, 620 155 T 800 165"
                  fill="none"
                  stroke="#CBD8DC"
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                {/* Kuakhai River Eastern Branch */}
                <path
                  d="M 450 158 Q 510 290, 560 500"
                  fill="none"
                  stroke="#D5E0E3"
                  strokeWidth="10"
                />

                {/* NH-16 Twin-City Arterial Highway */}
                <path
                  d="M 240 500 C 275 380, 340 260, 430 140 C 470 85, 510 40, 540 0"
                  fill="none"
                  stroke="#D6CFC2"
                  strokeWidth="5"
                  strokeDasharray="10 6"
                />

                {/* Jurisdiction Division Line */}
                <line
                  x1="0"
                  y1="195"
                  x2="800"
                  y2="195"
                  stroke="#C8C4B8"
                  strokeWidth="1.5"
                  strokeDasharray="6 6"
                />
              </svg>

              {/* Jurisdiction Zone Headers */}
              <div className="absolute top-3 left-4 pointer-events-none">
                <span className="text-[11px] font-mono-tabular font-semibold text-[#575653] bg-[#F8F7F4]/90 px-2.5 py-1 rounded border border-[#D5D2C8]">
                  NORTH CORRIDOR · CUTTACK MUNICIPAL CORPORATION (CMC) · MAHANADI DELTA
                </span>
              </div>

              <div className="absolute top-[174px] left-4 pointer-events-none">
                <span className="text-[11px] font-mono-tabular font-semibold text-[#575653] bg-[#F8F7F4]/90 px-2.5 py-1 rounded border border-[#D5D2C8]">
                  SOUTH CORRIDOR · BHUBANESWAR MUNICIPAL CORPORATION (BMC) · NH-16 AXIS
                </span>
              </div>

              {/* Reference Ward Landmarks (offset slightly above pins) */}
              {MUNICIPAL_LANDMARKS.map((lm) => {
                const pos = projectCoordinatesToMap(lm.lng, lm.lat);
                return (
                  <div
                    key={lm.name}
                    style={{
                      left: `${pos.xPercent}%`,
                      top: `${pos.yPercent}%`,
                    }}
                    className="absolute -translate-x-1/2 -translate-y-6 pointer-events-none"
                  >
                    <span className="text-[10px] font-medium text-[#6E6D68] whitespace-nowrap bg-[#F2F0E8]/85 px-1 rounded">
                      {lm.name}
                    </span>
                  </div>
                );
              })}

              {/* Incident Markers */}
              {reports.map((report) => {
                const coords = report.location?.coordinates || [
                  report.city === "CUTTACK" ? 85.865 : 85.831,
                  report.city === "CUTTACK" ? 20.465 : 20.295,
                ];
                const pos = projectCoordinatesToMap(coords[0], coords[1]);
                const isSelected = activeReport?._id === report._id;

                const markerTone =
                  report.status === "RESOLVED"
                    ? "bg-[#1B4332] text-white border-white"
                    : report.status === "ASSIGNED"
                    ? "bg-[#1E40AF] text-white border-white"
                    : "bg-[#B45309] text-white border-white";

                return (
                  <button
                    key={report._id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectReport(report);
                    }}
                    style={{
                      left: `${pos.xPercent}%`,
                      top: `${pos.yPercent}%`,
                    }}
                    aria-label={`Select ${report.animalType} incident at ${report.localAddress}`}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-mono-tabular font-semibold shadow-sm transition-transform cursor-pointer whitespace-nowrap shrink-0 ${markerTone} ${
                      isSelected ? "scale-110 ring-2 ring-[#141413] z-20" : "hover:scale-105"
                    }`}
                  >
                    <span>
                      {report.animalType} ({report.animalCount})
                    </span>
                  </button>
                );
              })}

              {/* Custom Clicked Coordinate Pin */}
              {pickedCoords && (
                <div
                  style={{
                    left: `${pickedCoords.xPercent}%`,
                    top: `${pickedCoords.yPercent}%`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none"
                >
                  <div className="w-5 h-5 rounded-full border-2 border-[#141413] bg-white/90 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-[#1B4332]" />
                  </div>
                </div>
              )}
            </div>

            {/* Dedicated Map Footer Legend Bar (Outside Canvas, Zero Overlap) */}
            <div className="bg-[#F8F7F4] border-t border-[#D5D2C8] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-4">
                <span className="font-semibold text-[#141413]">
                  Status Key:
                </span>
                <span className="text-[#B45309] font-semibold">
                  ■ Reported (Open)
                </span>
                <span className="text-[#1E40AF] font-semibold">
                  ■ Assigned (Dispatched)
                </span>
                <span className="text-[#1B4332] font-semibold">
                  ■ Resolved (Verified)
                </span>
              </div>

              {pickedCoords ? (
                <div className="flex items-center gap-3">
                  <span className="font-mono-tabular text-[#141413]">
                    Pinned: {pickedCoords.lat}° N, {pickedCoords.lng}° E (
                    {inferredCity})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenReportAtCoords(
                        inferredCity,
                        String(pickedCoords.lat),
                        String(pickedCoords.lng)
                      )
                    }
                    className="px-3 py-1 text-xs font-semibold text-white bg-[#1B4332] rounded hover:bg-[#133124] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Log Sighting Here
                  </button>
                </div>
              ) : (
                <span className="font-mono-tabular text-[#575653]">
                  Click map canvas to pin new incident coordinates
                </span>
              )}
            </div>
          </div>

          {/* Spatial Telemetry Side Panel */}
          <div className="lg:col-span-4 flex flex-col justify-between rounded-xl border border-[#E4E2DD] bg-[#F8F7F4] p-6">
            {activeReport ? (
              <div className="space-y-4">
                <div className="pb-4 border-b border-[#E4E2DD]">
                  <p className="text-xs font-mono-tabular text-[#575653]">
                    ACTIVE MAP SELECTION · #{activeReport._id.slice(-6).toUpperCase()}
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#141413] mt-1">
                    {activeReport.localAddress}
                  </h3>
                  {activeReport.landmark && (
                    <p className="text-xs text-[#575653] mt-0.5">
                      Landmark: {activeReport.landmark}
                    </p>
                  )}
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between py-1.5 border-b border-[#E4E2DD]">
                    <span className="text-[#575653]">Jurisdiction</span>
                    <span className="font-semibold text-[#141413]">
                      {activeReport.city}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b border-[#E4E2DD]">
                    <span className="text-[#575653]">Species &amp; Count</span>
                    <span className="font-semibold text-[#141413]">
                      {formatAnimalLabel(activeReport.animalType)} (
                      <span className="font-mono-tabular">
                        {activeReport.animalCount}
                      </span>
                      )
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b border-[#E4E2DD]">
                    <span className="text-[#575653]">ARV Status</span>
                    <span className="font-semibold text-[#141413]">
                      {formatVaccinationLabel(activeReport.vaccinationStatus)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b border-[#E4E2DD]">
                    <span className="text-[#575653]">Triage State</span>
                    <span className="font-semibold text-[#141413]">
                      {formatStatusLabel(activeReport.status)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b border-[#E4E2DD]">
                    <span className="text-[#575653]">GeoJSON Point</span>
                    <span className="font-mono-tabular text-[#141413]">
                      {activeReport.location?.coordinates
                        ? `[${activeReport.location.coordinates[0].toFixed(
                            4
                          )}, ${activeReport.location.coordinates[1].toFixed(
                            4
                          )}]`
                        : "Ward Centroid"}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-[#3F3E3C] leading-relaxed pt-1">
                  {activeReport.description}
                </p>
              </div>
            ) : (
              <p className="text-sm text-[#575653]">
                Select any pin on the Twin-City corridor map to view spatial
                telemetry.
              </p>
            )}

            <div className="mt-6 pt-4 border-t border-[#E4E2DD]">
              <button
                type="button"
                onClick={() => {
                  const defaultLat = pickedCoords
                    ? String(pickedCoords.lat)
                    : "20.2961";
                  const defaultLng = pickedCoords
                    ? String(pickedCoords.lng)
                    : "85.8245";
                  onOpenReportAtCoords(inferredCity, defaultLat, defaultLng);
                }}
                className="w-full px-4 py-2.5 text-xs font-semibold text-white bg-[#1B4332] rounded-lg hover:bg-[#133124] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Report Sighting with GPS Coordinates
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
