"use client";

import { create } from "zustand";

type TripSelectionState = {
  tripId: string | null;
  placeId: string | null;
  tripPlaceId: string | null;
  highlightedDay: number | null;
  bindTrip: (tripId: string) => void;
  selectStop: (selection: {
    tripId: string;
    placeId: string;
    tripPlaceId: string;
    day: number;
  }) => void;
  highlightDay: (tripId: string, day: number) => void;
};

export const useTripSelection = create<TripSelectionState>((set) => ({
  tripId: null,
  placeId: null,
  tripPlaceId: null,
  highlightedDay: null,
  bindTrip: (tripId) =>
    set((state) => {
      if (state.tripId === tripId) {
        return state;
      }
      return {
        tripId,
        placeId: null,
        tripPlaceId: null,
        highlightedDay: null,
      };
    }),
  selectStop: ({ tripId, placeId, tripPlaceId, day }) =>
    set({
      tripId,
      placeId,
      tripPlaceId,
      highlightedDay: day,
    }),
  highlightDay: (tripId, day) =>
    set((state) => ({
      tripId,
      placeId: state.tripId === tripId ? state.placeId : null,
      tripPlaceId: state.tripId === tripId ? state.tripPlaceId : null,
      highlightedDay: day,
    })),
}));
