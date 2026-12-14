## ADDED Requirements

### Requirement: Trip map supports street and satellite basemap modes
When a satellite (or hybrid) style URL is configured via public env, the trip map MUST offer a control to switch between the default street basemap and that satellite/hybrid basemap. v1 MUST use MapTiler-style JSON URLs (or an equivalent vector/raster style host)—NOT the Google Maps JavaScript API. When the satellite style URL is unset, the system MUST NOT show the toggle and MUST continue using the street style (or existing production collapse / development fallback rules).

#### Scenario: Toggle visible when satellite env is set
- **WHEN** `NEXT_PUBLIC_MAP_SATELLITE_STYLE_URL` is set and the trip map is shown
- **THEN** the user can switch between street and satellite (or hybrid) basemap modes

#### Scenario: Toggle hidden when satellite env is unset
- **WHEN** `NEXT_PUBLIC_MAP_SATELLITE_STYLE_URL` is unset
- **THEN** the map uses street mode only and does not render a basemap toggle that would error at runtime

#### Scenario: No Google Maps JS
- **WHEN** the trip map loads or switches basemap
- **THEN** it does not load or depend on the Google Maps JavaScript API

### Requirement: Basemap switch preserves server-sourced trip overlay
Changing basemap MUST re-attach the existing trip GeoJSON source and route/stop layers after the new style loads. Point and LineString coordinates MUST remain those from `GET /api/v1/trips/{trip_id}/geojson`. The system MUST NOT invent coordinates or synthesize LineStrings when re-layering. Selection highlight paint (selected stop / highlighted day) MUST still apply after a successful style switch when those layers exist.

#### Scenario: User toggles satellite on trip page
- **WHEN** the user selects the satellite/hybrid basemap on `/trips/{id}` while GeoJSON overlays are present
- **THEN** road polylines and stop points remain visible from the same server GeoJSON without inventing coordinates

#### Scenario: User toggles back to street
- **WHEN** the user switches from satellite/hybrid back to street
- **THEN** the trip overlay is re-attached and remains visible under the same GeoJSON rules

#### Scenario: Style load fails on switch
- **WHEN** the newly selected basemap style URL fails to load
- **THEN** the map collapses or reverts per list-first behavior and the day itinerary remains usable
