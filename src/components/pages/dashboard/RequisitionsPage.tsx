'use client';

import ContainerOne from '@/components/utils/wrappers/ContainerOne';
import Container from '@/components/utils/wrappers/Container';
import RequisitionsHeader from '@/components/requisitions/RequisitionsHeader';
import ErrorBoundary from '@/components/ErrorBoundary';
import EntityTable from '@/components/table/EntityTable';
import { useRouter, useSearchParams } from 'next/navigation';
import Badge from '@/components/utils/Badge';
import { useState } from 'react';
import { useFetcher } from '@/app/hooks/useFetcher';
import { API_ENDPOINTS } from '@/lib/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import {useRouteTransition} from '@/components/navigation/RouteTransitionProvider';
import FilterCheckbox from '@/components/table/filter/FilterCheckbox';
import {updateUrl} from '@/lib/helper';
import NotFound from '@/components/state/NotFound';
import {Eye} from 'react-feather';

export default function RequisitionsPage() {
  const searchParams = useSearchParams();
  const initialDate = searchParams.get('date');
  const [url, setUrl] = useState(() => updateUrl(API_ENDPOINTS.REQUISITIONS, {status: null, date: initialDate}));
  const { data, meta, links, error, isLoading } = useFetcher(url);
  const router = useRouter();
  const {startNavigation} = useRouteTransition();
  const [selectedFilter, setSelectedFilter] = useState('all');
  const columns = [
    {
      key: 'date',
      label: 'Date',
      type: 'text',
      headClassName: 'w-[15%]'
    },
    {
      key: 'total_price',
      label: 'Total Purchased So Far',
      type: 'text',
      align: 'right',
      headClassName: 'w-[25%]',
      cellClassName: 'text-right tabular-nums',
      appendTransformation: (value: any, row: any) => {
        const amount = Number(value);
        if (!Number.isFinite(amount)) return value;
        const formatted = new Intl.NumberFormat(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(amount);
        return `${formatted} ${String(row.price_currency || '').toUpperCase()}`.trim();
      }
    },
    {
      key: 'count_products',
      label: 'Items',
      type: 'text',
      align: 'right',
      headClassName: 'w-[12%]',
      cellClassName: 'text-right tabular-nums'
    },
    {
      key: 'count_products_bought',
      label: 'Items Purchased',
      type: 'text',
      align: 'right',
      headClassName: 'w-[14%]',
      cellClassName: 'text-right tabular-nums'
    },
    {
      key: 'archived',
      label: 'Archived',
      type: 'text',
      headClassName: 'w-[16%]',
      dataTransformation: (value: boolean) =>
        value ? <Badge variant="secondary">Archived</Badge> : <Badge variant="success">Active</Badge>
    },
    {
      key: 'Show',
      type: 'button',
      label: <Eye size={15} aria-hidden="true" />,
      ariaLabel: 'View requisition',
      variant: 'ghost',
      className: 'w-8 bg-transparent px-0 text-blue-600 shadow-none hover:bg-blue-50 hover:text-blue-700',
      headClassName: 'w-[10%]',
      action: async (row: any) => {
        startNavigation('Opening requisition details...');
        await router.push(`/requisitions/${row.id}`);
      }
    }
  ];

  const Filters = () => {
    const archiveFilter = {
      all: null,
      archived: 'archived',
      not_archived: 'not_archived',
    };

    const handleFilterChange = (selectedFilters) => {
      setUrl((prevUrl) => updateUrl(prevUrl, {status: selectedFilters}));
    };

    const field = {
      name: 'status',
      input_type: 'radio',
      className: '',
      value: selectedFilter,
      options: ['all', 'archived', 'not_archived'],
      action: (e) => {
        setSelectedFilter(e.target.value);
        handleFilterChange(archiveFilter[e.target.value]);
      }
    };

    return (
      <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
        <h2 className="shrink-0 text-sm font-semibold text-slate-500">Status</h2>
        <FilterCheckbox field={field}/>
      </div>
    );
  };

  return (
    <ProtectedRoute>
      <Container>
        <RequisitionsHeader />
        <ContainerOne>
          <ErrorBoundary
            error={error}
            fallback={(
              <NotFound
                title="No requisitions available"
                message="There are no requisitions available for your account right now."
              />
            )}
          >
            <EntityTable
              isLoading={isLoading}
              searchable={false}
              meta={meta}
              links={links}
              data={data}
              updateList={setUrl}
              columns={columns}
              entities="requisitions"
              filters={<Filters/>}
              unified
              metaLabels={{total: 'Results'}}
            />
          </ErrorBoundary>
        </ContainerOne>
      </Container>
    </ProtectedRoute>
  );
}
