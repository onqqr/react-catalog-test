import { useEffect } from "react";
import { GetServerSideProps } from "next";
import MainLayout from "../components/MainLayout";
import CardsList from "../components/CardsList";
import CatalogFilters from "../components/CatalogFilters";
import styles from "../styles/pages/products.module.scss";
import { useAppDispatch } from "../hooks";
import { getCards } from "../api/api";
import { ICard } from "../types";
import { initializeCards } from "../store/reducers/catalogPageSlice";

interface IProductsPageProps {
  initialCards: ICard[] | null;
  ssrError: string | null;
}

export default function ProductsPage({ initialCards, ssrError }: IProductsPageProps) {
  const dispatch = useAppDispatch();
  useEffect(() => {
  if (initialCards) {
    dispatch(initializeCards(initialCards));
  }
}, [dispatch, initialCards]);

  return (
    <MainLayout>
      <div className={styles["content-container"]}>
        <CatalogFilters />
        <CardsList />
      </div>
    </MainLayout>
  );
}

export const getServerSideProps: GetServerSideProps<IProductsPageProps> = async () => {
  try {
    const result = await getCards();
    return {
      props: {
        initialCards: result.data ?? null,
        ssrError: null,
      },
    };
  } catch (error) {
    return {
      props: {
        initialCards: null,
        ssrError: error instanceof Error ? error.message : 'Unknown error',
      },
    };
  }
};
