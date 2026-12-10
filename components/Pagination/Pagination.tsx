'use client';

import type { ComponentType } from 'react';
import * as ReactPaginateModule from 'react-paginate';
import type { ReactPaginateProps } from 'react-paginate';
import css from './Pagination.module.css';

type PaginateComponent = ComponentType<ReactPaginateProps>;
type ModuleWithOptionalDefault = { default?: PaginateComponent };

const ReactPaginate = (
  (ReactPaginateModule as unknown as ModuleWithOptionalDefault).default ??
  (ReactPaginateModule as unknown as PaginateComponent)
);

interface PaginationProps {
  pageCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ pageCount, currentPage, onPageChange }: PaginationProps) {
  return (
    <ReactPaginate
      pageCount={pageCount}
      forcePage={currentPage - 1}
      onPageChange={({ selected }) => onPageChange(selected + 1)}
      pageRangeDisplayed={3}
      marginPagesDisplayed={1}
      previousLabel="←"
      nextLabel="→"
      breakLabel="…"
      containerClassName={css.pagination}
      pageClassName={css.page}
      pageLinkClassName={css.link}
      activeClassName={css.active}
      previousClassName={css.arrow}
      nextClassName={css.arrow}
      disabledClassName={css.disabled}
      breakClassName={css.break}
    />
  );
}
