import { RootState } from "./store";
import { ICard } from "../types";
import { createSelector } from "@reduxjs/toolkit";

export const getFiltersState = (state: RootState) => state.catalogPage.filtersState;

export const getResultsState = (state: RootState) => state.catalogPage.resultsState;

export const getCardsData = (state: RootState) => state.catalogPage.resultsState.cardsData;

export const getIsLoading = (state: RootState) => state.catalogPage.resultsState.isLoading;

export const getError = (state: RootState) => state.catalogPage.resultsState.error;

export const getOnlyFavorites = (state: RootState) => state.catalogPage.filtersState.onlyFavorites;

export const getCardById = (state: RootState, cardId: string | null): ICard | null => {
  if (!cardId) return null;
  return state.catalogPage.resultsState.cardsData.find((c) => c.id === cardId) ?? null;
};

export const getSelectedCountries = (state: RootState) => state.catalogPage.filtersState.selectedCountries;

export const getCommentError = (state: RootState) => state.catalogPage.resultsState.commentError;

export const getFilteredCards = createSelector(
  [getCardsData, getSelectedCountries, getOnlyFavorites],
  (cards, selectedCountries, onlyFavorites) => {
    let result = cards;
    if (onlyFavorites) {
      result = result.filter((card) => card.isFavorite);
    }
    if (selectedCountries.length > 0) {
      result = result.filter((card) => selectedCountries.includes(card.country));
    }

    return result;
  }
);
