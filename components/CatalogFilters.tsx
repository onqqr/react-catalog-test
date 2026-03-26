import React, { useMemo } from "react";
import { useAppDispatch, useAppSelector } from "../hooks";
import { getCardsData, getFilteredCards, getFiltersState } from "../store/selectors";
import { setSortBy, resetFilters, toggleCountryFilter, toggleOnlyFavorites } from "../store/reducers/catalogPageSlice";
import styles from "../styles/components/CatalogFilters.module.scss";
import cn from "classnames";
import { isSortOption, SORT_BY } from "../types";
import ResetIcon from "./icons/ResetIcon";

export default function CatalogFilters() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector(getFiltersState);
  const allCards = useAppSelector(getCardsData);
  const filteredCards = useAppSelector(getFilteredCards);

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (isSortOption(value)) {
      dispatch(setSortBy(value));
    }
  };

  const uniqueCountries = useMemo(() => {
    const countries = allCards.map((card) => card.country);
    return Array.from(new Set(countries)).sort();
  }, [allCards]);

  const handleCountryChange = (country: string) => {
    dispatch(toggleCountryFilter(country));
  };

  const handleResetFilters = () => {
    dispatch(resetFilters());
  };

  const hasActiveFilters =
    filters.selectedCountries.length > 0 ||
    filters.sortBy !== SORT_BY.DEFAULT ||
    filters.onlyFavorites;

  return (
    <aside className={cn(styles["catalog-page__filters"], styles["filters"])}>
      <div className={styles["filters__inner"]}>
        <div className={cn(styles["filters__total-count-container"], styles["total-count"])}>
          <span className={styles["total-count__label"]}>Товаров </span>
          <span className={styles["total-count__output"]}>
            {filteredCards.length}
          </span>
        </div>

        <div className={styles["filters__favorites-container"]}>
          <label className={cn(styles["country-filter__countries-item"], styles["country-filter-item"])}>
            <input
              className={styles["country-filter-item__input_original"]}
              type="checkbox"
              checked={filters.onlyFavorites}
              onChange={() => dispatch(toggleOnlyFavorites())}
            />
            <span className={styles["country-filter-item__input_custom"]}/>
            <span style={{ fontWeight: 500 }}>Только избранные</span>
          </label>
        </div>

        <div className={cn(styles["filters__sort-container"], styles["sort-filter"])}>
          <label className={styles["sort-filter__label"]}>Сортировка</label>
          <select
            className={styles["sort-filter__select"]}
            value={filters.sortBy}
            onChange={handleSortChange}
          >
            <option value={SORT_BY.DEFAULT}>По умолчанию</option>
            <option value={SORT_BY.PRICE_ASC}>Цена: по возрастанию</option>
            <option value={SORT_BY.PRICE_DESC}>Цена: по убыванию</option>
          </select>
        </div>

        <div className={cn(styles["filters__country-filter-container"], styles["country-filter"])}>
          <div className={cn(styles["filters__country-filter-container"], styles["country-filter"])}>
          <span className={styles["country-filter__label"]}>Страна</span>
          <div className={styles["country-filter__countries-list-container"]}>
            {uniqueCountries.map((country) => (
              <label
                key={country}
                className={cn(styles["country-filter__countries-item"], styles["country-filter-item"])}
              >
                <input
                  className={styles["country-filter-item__input_original"]}
                  type="checkbox"
                  checked={filters.selectedCountries.includes(country)}
                  onChange={() => handleCountryChange(country)}
                />
                <span className={styles["country-filter-item__input_custom"]}/>
                {country}
              </label>
            ))}
          </div>
          </div>
        </div>

        <button
          type="button"
          className={styles["reset-filters"]}
          onClick={handleResetFilters}
          disabled={!hasActiveFilters}
        >
          <ResetIcon className={styles["reset-filters__icon"]} />
          Сбросить фильтры
        </button>
      </div>
    </aside>
  );
}
