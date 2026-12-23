export interface paths {
    "/api/v1/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Health */
        get: operations["health_api_v1_health_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/google": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Google Oauth Start
         * @description Start Google OAuth flow, or report when OAuth is not configured.
         */
        get: operations["google_oauth_start_api_v1_auth_google_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/callback": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Google Oauth Callback
         * @description Handle OAuth redirect from Google; set wandr_token on success.
         */
        get: operations["google_oauth_callback_api_v1_auth_callback_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Auth Me
         * @description Current user or guest info; ensures httpOnly wandr_session cookie.
         */
        get: operations["auth_me_api_v1_auth_me_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Logout
         * @description Clear auth cookie. No auth required.
         */
        post: operations["logout_api_v1_auth_logout_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/destinations/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Search Destinations
         * @description DB-first search with Nominatim cache-aside fallback.
         */
        get: operations["search_destinations_api_v1_destinations_search_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/destinations/resolve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Resolve Destination
         * @description Search-first resolve: single destination, hub HITL, or ambiguous candidates.
         */
        get: operations["resolve_destination_api_v1_destinations_resolve_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/destinations/{destination_id}/readiness": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Destination Readiness
         * @description Readiness score. Optional days defaults to 1. Response fields are unchanged.
         */
        get: operations["get_destination_readiness_api_v1_destinations__destination_id__readiness_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/destinations/{destination_id}/media": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Destination Media
         * @description One credited photo of the destination's city or area (public, optional, fail-soft).
         *
         *     Empty `items` is a normal answer: no photo, media disabled, or not resolved yet.
         *     A `pexels` source is a stock photo. Never on the generate path.
         */
        get: operations["get_destination_media_api_v1_destinations__destination_id__media_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/destinations/{destination_id}/prepare": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Prepare Destination
         * @description Public Overpass seed kickoff. 200 if already at floor; 202 if scrape started.
         */
        post: operations["prepare_destination_api_v1_destinations__destination_id__prepare_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/locations/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Locations Search */
        post: operations["locations_search_api_v1_locations_search_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/locations/resolve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Locations Resolve */
        post: operations["locations_resolve_api_v1_locations_resolve_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/locations/search-area": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Locations Search Area */
        post: operations["locations_search_area_api_v1_locations_search_area_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/places": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Places
         * @description Paginated places for a destination. Unknown destination → 404.
         */
        get: operations["list_places_api_v1_places_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/places/{place_id}/media": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Place Media
         * @description Credited media for one place. Empty when unresolved or flag off.
         */
        get: operations["get_place_media_api_v1_places__place_id__media_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/places/{place_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Place
         * @description Single place by id. Unknown place → 404.
         */
        get: operations["get_place_api_v1_places__place_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/planner/generate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Generate Plan
         * @description Stream planner progress as SSE. Buffers terminal events, saves trip on
         *     itinerary_done, yields exactly one enriched terminal frame.
         */
        post: operations["generate_plan_api_v1_planner_generate_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/planner/runs/{run_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Planner Run
         * @description Owner read of one planner run. Missing is 404. Wrong owner is 403.
         */
        get: operations["get_planner_run_api_v1_planner_runs__run_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/trips": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Trips
         * @description Paginated trips for the authenticated user.
         */
        get: operations["list_trips_api_v1_trips_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/trips/{trip_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Trip
         * @description Single trip — optional_auth + ownership (guest session or owner).
         */
        get: operations["get_trip_api_v1_trips__trip_id__get"];
        put?: never;
        post?: never;
        /** Delete Trip */
        delete: operations["delete_trip_api_v1_trips__trip_id__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/trips/{trip_id}/geojson": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Trip Geojson
         * @description Public GeoJSON FeatureCollection for map renderers (geojson.io).
         *     Intentional envelope exception — not wrapped in ApiResponse.
         */
        get: operations["get_trip_geojson_api_v1_trips__trip_id__geojson_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/trips/{trip_id}/claim": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Claim Trip
         * @description Claim an anonymous trip after login (session must match; unclaimed only).
         */
        post: operations["claim_trip_api_v1_trips__trip_id__claim_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/trips/{trip_id}/days/{day}/stops/reorder": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Reorder Day Stops */
        patch: operations["reorder_day_stops_api_v1_trips__trip_id__days__day__stops_reorder_patch"];
        trace?: never;
    };
    "/api/v1/trips/{trip_id}/days/{day}/stops/{place_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remove Day Stop */
        delete: operations["remove_day_stop_api_v1_trips__trip_id__days__day__stops__place_id__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/trips/{trip_id}/days/{day}/stops": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Add Day Stop */
        post: operations["add_day_stop_api_v1_trips__trip_id__days__day__stops_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/trips/{trip_id}/days/{day}/reoptimize": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Reoptimize Day */
        post: operations["reoptimize_day_api_v1_trips__trip_id__days__day__reoptimize_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/trips/{trip_id}/flight-plan": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Trip Flight Plan
         * @description Planned flight sketch. Unavailable when FLIGHT_PLAN_V1_ENABLED is false.
         */
        get: operations["get_trip_flight_plan_api_v1_trips__trip_id__flight_plan_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/trips/{trip_id}/flight-origin": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Set Trip Flight Origin
         * @description Store a trusted origin for the planned flight card.
         */
        post: operations["set_trip_flight_origin_api_v1_trips__trip_id__flight_origin_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/trips/{trip_id}/stay-stretches": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Trip Stay Stretches
         * @description Clustered stay stretches. Empty when STAY_STRETCH_V1_ENABLED is false.
         */
        get: operations["get_trip_stay_stretches_api_v1_trips__trip_id__stay_stretches_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/trips/{trip_id}/stays": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Trip Stays
         * @description Suggested lodging near the trip base. Empty when LODGING_V1_ENABLED is false.
         */
        get: operations["get_trip_stays_api_v1_trips__trip_id__stays_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/trips/{trip_id}/stays/{place_id}/base": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Confirm Stay As Base
         * @description Confirm one lodging suggestion as the trip base and reoptimize routed days.
         */
        post: operations["confirm_stay_as_base_api_v1_trips__trip_id__stays__place_id__base_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/trips/{trip_id}/media": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Trip Media
         * @description Credited media for routed stops. Empty items when MEDIA_ENRICH_ENABLED is false.
         */
        get: operations["get_trip_media_api_v1_trips__trip_id__media_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /** AddStopIn */
        AddStopIn: {
            /**
             * Place Id
             * Format: uuid
             */
            place_id: string;
            /** Expected Version */
            expected_version?: number | null;
        };
        /** AirportOut */
        AirportOut: {
            /** Iata */
            iata: string;
            /** Name */
            name: string;
            /** City */
            city: string;
        };
        /** ApiResponse[AuthMeResponse] */
        ApiResponse_AuthMeResponse_: {
            /**
             * Success
             * @default true
             */
            success: boolean;
            data: components["schemas"]["AuthMeResponse"];
            /** Message */
            message?: string | null;
        };
        /** ApiResponse[DestinationMediaOut] */
        ApiResponse_DestinationMediaOut_: {
            /**
             * Success
             * @default true
             */
            success: boolean;
            data: components["schemas"]["DestinationMediaOut"];
            /** Message */
            message?: string | null;
        };
        /** ApiResponse[DestinationPrepareOut] */
        ApiResponse_DestinationPrepareOut_: {
            /**
             * Success
             * @default true
             */
            success: boolean;
            data: components["schemas"]["DestinationPrepareOut"];
            /** Message */
            message?: string | null;
        };
        /** ApiResponse[DestinationReadinessOut] */
        ApiResponse_DestinationReadinessOut_: {
            /**
             * Success
             * @default true
             */
            success: boolean;
            data: components["schemas"]["DestinationReadinessOut"];
            /** Message */
            message?: string | null;
        };
        /** ApiResponse[DestinationResolveOut] */
        ApiResponse_DestinationResolveOut_: {
            /**
             * Success
             * @default true
             */
            success: boolean;
            data: components["schemas"]["DestinationResolveOut"];
            /** Message */
            message?: string | null;
        };
        /** ApiResponse[LocationResolution] */
        ApiResponse_LocationResolution_: {
            /**
             * Success
             * @default true
             */
            success: boolean;
            data: components["schemas"]["LocationResolution"];
            /** Message */
            message?: string | null;
        };
        /** ApiResponse[PlaceOut] */
        ApiResponse_PlaceOut_: {
            /**
             * Success
             * @default true
             */
            success: boolean;
            data: components["schemas"]["PlaceOut"];
            /** Message */
            message?: string | null;
        };
        /** ApiResponse[PlannerRunOut] */
        ApiResponse_PlannerRunOut_: {
            /**
             * Success
             * @default true
             */
            success: boolean;
            data: components["schemas"]["PlannerRunOut"];
            /** Message */
            message?: string | null;
        };
        /** ApiResponse[SearchArea] */
        ApiResponse_SearchArea_: {
            /**
             * Success
             * @default true
             */
            success: boolean;
            data: components["schemas"]["SearchArea"];
            /** Message */
            message?: string | null;
        };
        /** ApiResponse[TripFlightPlanOut] */
        ApiResponse_TripFlightPlanOut_: {
            /**
             * Success
             * @default true
             */
            success: boolean;
            data: components["schemas"]["TripFlightPlanOut"];
            /** Message */
            message?: string | null;
        };
        /** ApiResponse[TripOut] */
        ApiResponse_TripOut_: {
            /**
             * Success
             * @default true
             */
            success: boolean;
            data: components["schemas"]["TripOut"];
            /** Message */
            message?: string | null;
        };
        /** ApiResponse[TripStayStretchesOut] */
        ApiResponse_TripStayStretchesOut_: {
            /**
             * Success
             * @default true
             */
            success: boolean;
            data: components["schemas"]["TripStayStretchesOut"];
            /** Message */
            message?: string | null;
        };
        /** ApiResponse[TripStaysOut] */
        ApiResponse_TripStaysOut_: {
            /**
             * Success
             * @default true
             */
            success: boolean;
            data: components["schemas"]["TripStaysOut"];
            /** Message */
            message?: string | null;
        };
        /** ApiResponse[list[DestinationOut]] */
        ApiResponse_list_DestinationOut__: {
            /**
             * Success
             * @default true
             */
            success: boolean;
            /** Data */
            data: components["schemas"]["DestinationOut"][];
            /** Message */
            message?: string | null;
        };
        /** ApiResponse[list[PlaceMediaOut]] */
        ApiResponse_list_PlaceMediaOut__: {
            /**
             * Success
             * @default true
             */
            success: boolean;
            /** Data */
            data: components["schemas"]["PlaceMediaOut"][];
            /** Message */
            message?: string | null;
        };
        /** ApiResponse[list[TripPlaceMediaOut]] */
        ApiResponse_list_TripPlaceMediaOut__: {
            /**
             * Success
             * @default true
             */
            success: boolean;
            /** Data */
            data: components["schemas"]["TripPlaceMediaOut"][];
            /** Message */
            message?: string | null;
        };
        /**
         * AuthMeResponse
         * @description Response for GET /auth/me — works for both guests and authenticated users.
         *     Guests: is_guest=True, user=None, session_id set.
         *     Authenticated: is_guest=False, user=UserOut, session_id set.
         */
        AuthMeResponse: {
            /** Is Guest */
            is_guest: boolean;
            /** Session Id */
            session_id: string;
            user?: components["schemas"]["UserOut"] | null;
        };
        /** ConfirmStayBaseIn */
        ConfirmStayBaseIn: {
            /** Expected Version */
            expected_version?: number | null;
        };
        /**
         * DestinationMediaOut
         * @description `GET /destinations/{id}/media`: at most one credited photo of the destination's area.
         *
         *     `area_name` names what the photo shows (the English label of the city or area), and is null
         *     when there is no photo. An item whose `source` is `pexels` is a stock photo.
         */
        DestinationMediaOut: {
            /** Area Name */
            area_name?: string | null;
            /** Items */
            items?: components["schemas"]["PlaceMediaOut"][];
        };
        /** DestinationOut */
        DestinationOut: {
            /**
             * Id
             * Format: uuid
             */
            id: string;
            /** Name */
            name: string;
            /** Country */
            country: string;
            /** Display Name */
            display_name: string;
            /** Lat */
            lat: number;
            /** Lng */
            lng: number;
            /**
             * Place Count
             * @default 0
             */
            place_count: number;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
        };
        /** DestinationPrepareOut */
        DestinationPrepareOut: {
            /**
             * Destination Id
             * Format: uuid
             */
            destination_id: string;
            /**
             * Status
             * @enum {string}
             */
            status: "ready" | "preparing";
            /** Place Count */
            place_count: number;
        };
        /** DestinationReadinessOut */
        DestinationReadinessOut: {
            /**
             * Destination Id
             * Format: uuid
             */
            destination_id: string;
            /** Score */
            score: number;
            /**
             * Tier
             * @enum {string}
             */
            tier: "ready" | "limited" | "sparse";
            /** Place Count */
            place_count: number;
            /** Enriched Pct */
            enriched_pct: number;
            /** Indexed Pct */
            indexed_pct: number;
            /** Message */
            message?: string | null;
        };
        /**
         * DestinationResolveOut
         * @description Discriminated resolve result for search-first / hub HITL intake.
         */
        DestinationResolveOut: {
            /**
             * Kind
             * @enum {string}
             */
            kind: "destination" | "hubs" | "ambiguous";
            destination?: components["schemas"]["DestinationOut"] | null;
            /** Hubs */
            hubs?: components["schemas"]["DestinationOut"][];
            /** Candidates */
            candidates?: components["schemas"]["DestinationOut"][];
            /** Query */
            query: string;
            /** Message */
            message?: string | null;
        };
        /**
         * DiscoveryAnchorIn
         * @description Optional client selection. Server rebuilds the search area; never trusted as stored JSON.
         */
        DiscoveryAnchorIn: {
            /** Canonical Name */
            canonical_name: string;
            /** Location Type */
            location_type: string;
            /** Lat */
            lat: number;
            /** Lng */
            lng: number;
            /**
             * Provider
             * @enum {string}
             */
            provider: "nominatim" | "catalog" | "user";
            /** Query */
            query?: string | null;
            /** Provider Id */
            provider_id?: string | null;
        };
        /** FlightLegOut */
        FlightLegOut: {
            /**
             * Date
             * Format: date
             */
            date: string;
            /** Origin Iata */
            origin_iata: string;
            /** Destination Iata */
            destination_iata: string;
            /**
             * Connection Status
             * @default unknown
             */
            connection_status: string;
            /** Connection Airports */
            connection_airports?: string[];
            /** Flight Number */
            flight_number?: string | null;
            /** Airline */
            airline?: string | null;
            /** Departure At */
            departure_at?: string | null;
            /** Arrival At */
            arrival_at?: string | null;
        };
        /** FlightOriginIn */
        FlightOriginIn: {
            /** Origin */
            origin: string;
        };
        /**
         * GeometryProvenance
         * @enum {string}
         */
        GeometryProvenance: "osrm" | "haversine_estimate" | "none";
        /** HTTPValidationError */
        HTTPValidationError: {
            /** Detail */
            detail?: components["schemas"]["ValidationError"][];
        };
        /** LocationQueryIn */
        LocationQueryIn: {
            /** Query */
            query: string;
        };
        /** LocationResolution */
        LocationResolution: {
            /**
             * Status
             * @enum {string}
             */
            status: "resolved" | "ambiguous" | "not_found";
            selected?: components["schemas"]["ResolvedLocation"] | null;
            /** Candidates */
            candidates?: components["schemas"]["ResolvedLocation"][];
            /**
             * Requires Confirmation
             * @default false
             */
            requires_confirmation: boolean;
            /** Reason */
            reason?: string | null;
        };
        /** LocationResolveIn */
        LocationResolveIn: {
            /** Query */
            query: string;
            /** Provider */
            provider?: ("nominatim" | "catalog" | "user") | null;
            /** Provider Id */
            provider_id?: string | null;
        };
        /** LocationSearchAreaIn */
        LocationSearchAreaIn: {
            anchor: components["schemas"]["ResolvedLocation"];
            /** Radius Km */
            radius_km?: number | null;
            /** Polygon Geojson */
            polygon_geojson?: {
                [key: string]: unknown;
            } | null;
        };
        /**
         * LocationType
         * @enum {string}
         */
        LocationType: "country" | "region" | "city" | "neighborhood" | "landmark" | "poi" | "address" | "map_pin";
        /** LodgingSuggestionOut */
        LodgingSuggestionOut: {
            /**
             * Place Id
             * Format: uuid
             */
            place_id: string;
            /** Name */
            name: string;
            /** Lat */
            lat: number;
            /** Lng */
            lng: number;
            /**
             * Category
             * @default lodging
             */
            category: string;
            /** Distance To Base Km */
            distance_to_base_km: number;
            /**
             * Price Status
             * @default unknown
             */
            price_status: string;
            /**
             * Availability Status
             * @default unknown
             */
            availability_status: string;
            /** Photo Url */
            photo_url?: string | null;
            /** Star Rating */
            star_rating?: number | null;
            /** Price Total */
            price_total?: number | null;
            /** Price Currency */
            price_currency?: string | null;
            /**
             * Quote Kind
             * @default unknown
             */
            quote_kind: string;
        };
        /** PaginatedResponse[PlaceOut] */
        PaginatedResponse_PlaceOut_: {
            /** Items */
            items: components["schemas"]["PlaceOut"][];
            /** Total */
            total: number;
            /** Page */
            page: number;
            /** Size */
            size: number;
            /**
             * Pages
             * @default 1
             */
            pages: number;
            /**
             * Has Next
             * @default false
             */
            has_next: boolean;
            /**
             * Has Prev
             * @default false
             */
            has_prev: boolean;
        };
        /** PaginatedResponse[TripOut] */
        PaginatedResponse_TripOut_: {
            /** Items */
            items: components["schemas"]["TripOut"][];
            /** Total */
            total: number;
            /** Page */
            page: number;
            /** Size */
            size: number;
            /**
             * Pages
             * @default 1
             */
            pages: number;
            /**
             * Has Next
             * @default false
             */
            has_next: boolean;
            /**
             * Has Prev
             * @default false
             */
            has_prev: boolean;
        };
        /** PlaceMediaOut */
        PlaceMediaOut: {
            /** Url */
            url: string;
            /** Source */
            source: string;
            /** Attribution */
            attribution: string;
            /**
             * Fetched At
             * Format: date-time
             */
            fetched_at: string;
        };
        /** PlaceOut */
        PlaceOut: {
            /**
             * Id
             * Format: uuid
             */
            id: string;
            /** Osm Id */
            osm_id: string;
            /** Name */
            name: string;
            /** Category */
            category: string;
            /** Tags */
            tags: {
                [key: string]: unknown;
            };
            /** Summary */
            summary: string | null;
            /** Lat */
            lat: number;
            /** Lng */
            lng: number;
            /**
             * Destination Id
             * Format: uuid
             */
            destination_id: string;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
        };
        /**
         * PlanRequest
         * @description Body for POST /api/v1/planner/generate.
         */
        PlanRequest: {
            /**
             * Destination Id
             * Format: uuid
             */
            destination_id: string;
            /** Raw Input */
            raw_input: string;
            /** Days */
            days?: number | null;
            /** Base Lat */
            base_lat?: number | null;
            /** Base Lng */
            base_lng?: number | null;
            /** Accommodation Label */
            accommodation_label?: string | null;
            /** Travel Dates */
            travel_dates?: string | null;
            /** Origin */
            origin?: string | null;
            discovery_anchor?: components["schemas"]["DiscoveryAnchorIn"] | null;
            /** Radius Km */
            radius_km?: number | null;
        };
        /**
         * PlannerRunOut
         * @description Body for GET /api/v1/planner/runs/{run_id}. Omits key, hash, and session.
         */
        PlannerRunOut: {
            /**
             * Run Id
             * Format: uuid
             */
            run_id: string;
            /** Status */
            status: string;
            /** Failure Code */
            failure_code?: string | null;
            /** Trip Id */
            trip_id?: string | null;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            /**
             * Updated At
             * Format: date-time
             */
            updated_at: string;
        };
        /** PrepareIn */
        PrepareIn: {
            /** Radius Km */
            radius_km?: number | null;
        };
        /** ReorderStopsIn */
        ReorderStopsIn: {
            /** Place Ids */
            place_ids: string[];
            /** Expected Version */
            expected_version?: number | null;
        };
        /** ResolvedLocation */
        ResolvedLocation: {
            /** Canonical Name */
            canonical_name: string;
            location_type: components["schemas"]["LocationType"];
            /** Lat */
            lat: number;
            /** Lng */
            lng: number;
            /** Country Code */
            country_code?: string | null;
            /** Admin Area */
            admin_area?: string | null;
            /**
             * Provider
             * @enum {string}
             */
            provider: "nominatim" | "catalog" | "user";
            /** Provider Id */
            provider_id?: string | null;
            /** Confidence */
            confidence: number;
            /** Bounding Box */
            bounding_box?: number[] | null;
            /** Boundary Geojson */
            boundary_geojson?: {
                [key: string]: unknown;
            } | null;
            /** Catalog Id */
            catalog_id?: string | null;
            /** Explanation */
            explanation: string;
        };
        /** SearchArea */
        SearchArea: {
            /**
             * Strategy
             * @enum {string}
             */
            strategy: "city_boundary" | "admin_boundary" | "radius" | "polygon";
            anchor: components["schemas"]["ResolvedLocation"];
            /** Radius Km */
            radius_km?: number | null;
            /** Boundary Geojson */
            boundary_geojson?: {
                [key: string]: unknown;
            } | null;
            /**
             * Fallback Used
             * @default false
             */
            fallback_used: boolean;
            /** Description */
            description: string;
        };
        /** StayStretchOut */
        StayStretchOut: {
            /** Start Day */
            start_day: number;
            /** End Day */
            end_day: number;
            stay?: components["schemas"]["LodgingSuggestionOut"] | null;
            /** Stays */
            stays?: components["schemas"]["LodgingSuggestionOut"][];
        };
        /**
         * StopStatus
         * @enum {string}
         */
        StopStatus: "confirmed" | "suggested" | "removed" | "user_added";
        /** TripFlightPlanOut */
        TripFlightPlanOut: {
            /**
             * Available
             * @default false
             */
            available: boolean;
            /**
             * Enabled
             * @default false
             */
            enabled: boolean;
            /**
             * Origin Needed
             * @default false
             */
            origin_needed: boolean;
            /** Origin City */
            origin_city?: string | null;
            origin_airport?: components["schemas"]["AirportOut"] | null;
            destination_airport?: components["schemas"]["AirportOut"] | null;
            outbound?: components["schemas"]["FlightLegOut"] | null;
            inbound?: components["schemas"]["FlightLegOut"] | null;
            /**
             * Fare Status
             * @default unknown
             */
            fare_status: string;
            /**
             * Flight Number Status
             * @default unknown
             */
            flight_number_status: string;
            /**
             * Schedule Status
             * @default unknown
             */
            schedule_status: string;
            /** Fare Total */
            fare_total?: number | null;
            /** Fare Currency */
            fare_currency?: string | null;
        };
        /** TripOut */
        TripOut: {
            /**
             * Id
             * Format: uuid
             */
            id: string;
            /** User Id */
            user_id: string | null;
            /** Session Id */
            session_id: string;
            /**
             * Destination Id
             * Format: uuid
             */
            destination_id: string;
            /** Days */
            days: number;
            /** Start Date */
            start_date?: string | null;
            /** End Date */
            end_date?: string | null;
            /** Origin City */
            origin_city?: string | null;
            /** Origin Iata */
            origin_iata?: string | null;
            /** Preferences */
            preferences?: {
                [key: string]: unknown;
            };
            /** Discovery Anchor */
            discovery_anchor?: {
                [key: string]: unknown;
            } | null;
            /** Search Area */
            search_area?: {
                [key: string]: unknown;
            } | null;
            status: components["schemas"]["TripStatus"];
            /** Version */
            version?: number | null;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            /**
             * Updated At
             * Format: date-time
             */
            updated_at: string;
            /** Places */
            places?: components["schemas"]["TripPlaceOut"][];
        };
        /** TripPlaceMediaOut */
        TripPlaceMediaOut: {
            /**
             * Place Id
             * Format: uuid
             */
            place_id: string;
            /** Items */
            items?: components["schemas"]["PlaceMediaOut"][];
        };
        /** TripPlaceOut */
        TripPlaceOut: {
            /**
             * Id
             * Format: uuid
             */
            id: string;
            /**
             * Place Id
             * Format: uuid
             */
            place_id: string;
            /** Day Number */
            day_number: number;
            /** Order In Day */
            order_in_day: number;
            /** Travel Time Min */
            travel_time_min: number;
            /** Visit Duration Min */
            visit_duration_min: number;
            /** Suggested Start Time */
            suggested_start_time?: string | null;
            /** Arrival Note */
            arrival_note?: string | null;
            /** Polyline */
            polyline?: string | null;
            stop_status?: components["schemas"]["StopStatus"] | null;
            geometry_provenance?: components["schemas"]["GeometryProvenance"] | null;
            /** Name */
            name?: string | null;
            /** Lat */
            lat?: number | null;
            /** Lng */
            lng?: number | null;
        };
        /**
         * TripStatus
         * @enum {string}
         */
        TripStatus: "draft" | "complete" | "failed";
        /** TripStayStretchesOut */
        TripStayStretchesOut: {
            /** Stretches */
            stretches?: components["schemas"]["StayStretchOut"][];
            /**
             * Fallback Used
             * @default false
             */
            fallback_used: boolean;
        };
        /** TripStaysOut */
        TripStaysOut: {
            /** Suggestions */
            suggestions?: components["schemas"]["LodgingSuggestionOut"][];
            /**
             * Fallback Used
             * @default false
             */
            fallback_used: boolean;
        };
        /**
         * UserOut
         * @description Public representation of a User. Used in all auth responses.
         */
        UserOut: {
            /**
             * Id
             * Format: uuid
             */
            id: string;
            /**
             * Email
             * Format: email
             */
            email: string;
            /** Name */
            name: string;
            /** Avatar Url */
            avatar_url: string | null;
            /** Is Active */
            is_active: boolean;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
        };
        /** ValidationError */
        ValidationError: {
            /** Location */
            loc: (string | number)[];
            /** Message */
            msg: string;
            /** Error Type */
            type: string;
            /** Input */
            input?: unknown;
            /** Context */
            ctx?: Record<string, never>;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    health_api_v1_health_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
        };
    };
    google_oauth_start_api_v1_auth_google_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
        };
    };
    google_oauth_callback_api_v1_auth_callback_get: {
        parameters: {
            query?: {
                code?: string | null;
                error?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    auth_me_api_v1_auth_me_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_AuthMeResponse_"];
                };
            };
        };
    };
    logout_api_v1_auth_logout_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
        };
    };
    search_destinations_api_v1_destinations_search_get: {
        parameters: {
            query: {
                q: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_list_DestinationOut__"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    resolve_destination_api_v1_destinations_resolve_get: {
        parameters: {
            query: {
                q: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_DestinationResolveOut_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_destination_readiness_api_v1_destinations__destination_id__readiness_get: {
        parameters: {
            query?: {
                days?: number;
            };
            header?: never;
            path: {
                destination_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_DestinationReadinessOut_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_destination_media_api_v1_destinations__destination_id__media_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                destination_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_DestinationMediaOut_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    prepare_destination_api_v1_destinations__destination_id__prepare_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                destination_id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["PrepareIn"] | null;
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_DestinationPrepareOut_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    locations_search_api_v1_locations_search_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LocationQueryIn"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_LocationResolution_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    locations_resolve_api_v1_locations_resolve_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LocationResolveIn"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_LocationResolution_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    locations_search_area_api_v1_locations_search_area_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LocationSearchAreaIn"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_SearchArea_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_places_api_v1_places_get: {
        parameters: {
            query: {
                destination_id: string;
                page?: number;
                size?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaginatedResponse_PlaceOut_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_place_media_api_v1_places__place_id__media_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                place_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_list_PlaceMediaOut__"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_place_api_v1_places__place_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                place_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_PlaceOut_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    generate_plan_api_v1_planner_generate_post: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional 1–128 character key. Used only when RUN_TRACKING_ENABLED is true; ignored when the flag is off. */
                "Idempotency-Key"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlanRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_planner_run_api_v1_planner_runs__run_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                run_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_PlannerRunOut_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_trips_api_v1_trips_get: {
        parameters: {
            query?: {
                page?: number;
                size?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaginatedResponse_TripOut_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_trip_api_v1_trips__trip_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                trip_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_TripOut_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_trip_api_v1_trips__trip_id__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                trip_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_trip_geojson_api_v1_trips__trip_id__geojson_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                trip_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    claim_trip_api_v1_trips__trip_id__claim_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                trip_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_TripOut_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    reorder_day_stops_api_v1_trips__trip_id__days__day__stops_reorder_patch: {
        parameters: {
            query?: never;
            header?: {
                "If-Match"?: string | null;
            };
            path: {
                trip_id: string;
                day: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReorderStopsIn"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_TripOut_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    remove_day_stop_api_v1_trips__trip_id__days__day__stops__place_id__delete: {
        parameters: {
            query?: never;
            header?: {
                "If-Match"?: string | null;
            };
            path: {
                trip_id: string;
                day: number;
                place_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_TripOut_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    add_day_stop_api_v1_trips__trip_id__days__day__stops_post: {
        parameters: {
            query?: never;
            header?: {
                "If-Match"?: string | null;
            };
            path: {
                trip_id: string;
                day: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddStopIn"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_TripOut_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    reoptimize_day_api_v1_trips__trip_id__days__day__reoptimize_post: {
        parameters: {
            query?: never;
            header?: {
                "If-Match"?: string | null;
            };
            path: {
                trip_id: string;
                day: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_TripOut_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_trip_flight_plan_api_v1_trips__trip_id__flight_plan_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                trip_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_TripFlightPlanOut_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    set_trip_flight_origin_api_v1_trips__trip_id__flight_origin_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                trip_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FlightOriginIn"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_TripFlightPlanOut_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_trip_stay_stretches_api_v1_trips__trip_id__stay_stretches_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                trip_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_TripStayStretchesOut_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_trip_stays_api_v1_trips__trip_id__stays_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                trip_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_TripStaysOut_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    confirm_stay_as_base_api_v1_trips__trip_id__stays__place_id__base_post: {
        parameters: {
            query?: never;
            header?: {
                "If-Match"?: string | null;
            };
            path: {
                trip_id: string;
                place_id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["ConfirmStayBaseIn"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_TripOut_"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_trip_media_api_v1_trips__trip_id__media_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                trip_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiResponse_list_TripPlaceMediaOut__"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
}
