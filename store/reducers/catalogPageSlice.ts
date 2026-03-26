import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { ICatalogState, ICard, SortOption, SORT_BY } from "../../types";
import { getCards, toggleFavorite, updateComments } from "../../api/api";
import { ERROR_MESSAGES } from "../../api/constants";

const getErrorMessage = (payload: unknown, fallback: string): string =>
  typeof payload === "string" ? payload : fallback;

export const fetchCards = createAsyncThunk(
  "catalogPage/fetchCards",
  async (_, { rejectWithValue }) => {
    const result = await getCards();
    if (!result.success) {
      return rejectWithValue(result.error);
    }
    return result.data;
  }
);

export const addCommentAsync = createAsyncThunk(
  "catalogPage/addComment",
  async ({ id, comment, currentComments }: { id: string; comment: string; currentComments: string[] }, { rejectWithValue }) => {
    const newComments = [...currentComments, comment];
    const result = await updateComments(id, newComments);

    if (!result.success) {
      return rejectWithValue(result.error);
    }
    return { id, comments: newComments };
  }
);

export const toggleFavoriteAsync = createAsyncThunk(
  "catalogPage/toggleFavorite",
  async ({ id, isFavorite }: { id: string; isFavorite: boolean }, { rejectWithValue }) => {
    const result = await toggleFavorite(id, !isFavorite);
    if (!result.success) {
      return rejectWithValue(result.error);
    }
    return { id, isFavorite: !isFavorite };
  }
);

const initialState: ICatalogState = {
  filtersState: {
    selectedCountries: [],
    sortBy: SORT_BY.DEFAULT,
    onlyFavorites: false,
  },
  resultsState: {
    isLoading: false,
    cardsData: [],
    error: null,
    commentError: null
  },
};

const catalogPageSlice = createSlice({
  name: "catalogPage",
  initialState,
  reducers: {
    toggleCountryFilter(state, action: PayloadAction<string>) {
      const country = action.payload;
      const index = state.filtersState.selectedCountries.indexOf(country);
      if (index === -1) {
        state.filtersState.selectedCountries.push(country);
      } else {
        state.filtersState.selectedCountries.splice(index, 1);
      }
    },

    setSortBy(state, action: PayloadAction<SortOption>) {
      state.filtersState.sortBy = action.payload;
      if (action.payload === SORT_BY.PRICE_ASC) {
        state.resultsState.cardsData.sort((a, b) => a.price - b.price);
      } else if (action.payload === SORT_BY.PRICE_DESC) {
        state.resultsState.cardsData.sort((a, b) => b.price - a.price);
      }
    },

    toggleOnlyFavorites(state) {
      state.filtersState.onlyFavorites = !state.filtersState.onlyFavorites;
    },

    initializeCards(state, action: PayloadAction<ICard[]>) {
      if (state.resultsState.cardsData.length === 0) {
        state.resultsState.cardsData = action.payload;
      }
    },

    resetFilters(state) {
      state.filtersState = initialState.filtersState;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchCards.pending, (state) => {
        state.resultsState.isLoading = true;
        state.resultsState.error = null;
      })
      .addCase(fetchCards.fulfilled, (state, action) => {
        state.resultsState.isLoading = false;
        state.resultsState.cardsData = action.payload;
      })
      .addCase(fetchCards.rejected, (state, action) => {
        state.resultsState.isLoading = false;
        state.resultsState.error = getErrorMessage(action.payload, ERROR_MESSAGES.LOAD_ERROR);
      })
      .addCase(addCommentAsync.pending, (state) => {
      state.resultsState.commentError = null;
      })
      .addCase(addCommentAsync.fulfilled, (state, action) => {
        state.resultsState.commentError = null;
        
        const card = state.resultsState.cardsData.find((c) => c.id === action.payload.id);
        if (card) {
          card.comments = action.payload.comments;
        }
      })
      .addCase(addCommentAsync.rejected, (state, action) => {
        state.resultsState.commentError = getErrorMessage(
          action.payload, 
          "Не удалось добавить комментарий"
        );
      })
      .addCase(toggleFavoriteAsync.fulfilled, (state, action) => {
        const { id, isFavorite } = action.payload;
        const card = state.resultsState.cardsData.find((c) => c.id === id);
        if (card) {
          card.isFavorite = isFavorite;
        }
      })
    },
});

export const {
  toggleCountryFilter,
  setSortBy,
  initializeCards,
  resetFilters,
  toggleOnlyFavorites,
} = catalogPageSlice.actions;

export default catalogPageSlice.reducer;
