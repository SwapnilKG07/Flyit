"use client";

import React, { useMemo, useState } from "react";
import type { SortDescriptor } from "@heroui/react";
import { Table, Pagination } from "@heroui/react";
import {
  tableFeatures,
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSortingFeature,
  columnVisibilityFeature,
  useTable,
  flexRender,
  type ColumnDef,
} from "@tanstack/react-table";

// Declare features outside the component so it doesn't recreate on every render
const features = tableFeatures({
  rowPaginationFeature,
  rowSortingFeature,
  columnVisibilityFeature,
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
});

// Extract the exact type of the features we actually registered
export type AppTableFeatures = typeof features;

// Export our custom ColumnDef so your pages can use it for typing
export type AppColumnDef<TData extends Record<string, any>> = ColumnDef<AppTableFeatures, TData, any>;

interface DataTableProps<TData extends Record<string, any>> {
  columns: AppColumnDef<TData>[];
  data: TData[];
}

// Bridge functions for sorting state
function toSortDescriptor(sorting: any): SortDescriptor | undefined {
  const first = sorting[0];
  if (!first) return undefined;
  return {
    column: first.id,
    direction: first.desc ? "descending" : "ascending",
  };
}

function toSortingState(descriptor: SortDescriptor): any {
  return [{ desc: descriptor.direction === "descending", id: descriptor.column as string }];
}

const PAGE_SIZE = 10;

export const DataTable = <TData extends Record<string, any>>({
  columns,
  data,
}: DataTableProps<TData>) => {
  const [sorting, setSorting] = useState<any>([]);

  const table = useTable({
    features,
    columns,
    data,
    state: { sorting },
    onSortingChange: setSorting,
  });

  const sortDescriptor = useMemo(() => toSortDescriptor(sorting), [sorting]);

  // Use table.state to access pagination in v9
  const { pageIndex } = table.state.pagination;
  const pageCount = table.getPageCount();
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);
  const start = pageIndex * PAGE_SIZE + 1;
  const end = Math.min((pageIndex + 1) * PAGE_SIZE, data.length);

  return (
    <Table>
      <Table.ScrollContainer>
        <Table.Content
          aria-label="Data Table"
          className="min-w-[600px]"
          sortDescriptor={sortDescriptor}
          onSortChange={(d) => setSorting(toSortingState(d))}
        >
          <Table.Header>
            {table.getHeaderGroups()[0]!.headers.map((header, index) => (
              <Table.Column
                key={header.id}
                allowsSorting={header.column.getCanSort()}
                id={header.id}
                isRowHeader={index === 0}
              >
                {({ sortDirection }) => (
                  <Table.SortableColumnHeader sortDirection={sortDirection}>
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </Table.SortableColumnHeader>
                )}
              </Table.Column>
            ))}
          </Table.Header>
          <Table.Body>
            {table.getRowModel().rows.map((row) => (
              <Table.Row key={row.id} id={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <Table.Cell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </Table.Cell>
                ))}
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
      <Table.Footer>
        <Pagination size="sm">
          <Pagination.Summary>
            {start} to {end} of {data.length} results
          </Pagination.Summary>
          <Pagination.Content>
            <Pagination.Item>
              <Pagination.Previous
                isDisabled={!table.getCanPreviousPage()}
                onPress={() => table.previousPage()}
              >
                <Pagination.PreviousIcon />
                Prev
              </Pagination.Previous>
            </Pagination.Item>
            {pages.map((p) => (
              <Pagination.Item key={p}>
                <Pagination.Link
                  isActive={p === pageIndex + 1}
                  onPress={() => table.setPageIndex(p - 1)}
                >
                  {p}
                </Pagination.Link>
              </Pagination.Item>
            ))}
            <Pagination.Item>
              <Pagination.Next
                isDisabled={!table.getCanNextPage()}
                onPress={() => table.nextPage()}
              >
                Next
                <Pagination.NextIcon />
              </Pagination.Next>
            </Pagination.Item>
          </Pagination.Content>
        </Pagination>
      </Table.Footer>
    </Table>
  );
};