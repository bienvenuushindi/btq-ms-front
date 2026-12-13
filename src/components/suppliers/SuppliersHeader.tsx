'use client';
import React from 'react';
import EntityHeader from '@/components/EntityHeader';
import {DownloadCloud} from 'react-feather';
import {useFetcher} from '@/app/hooks/useFetcher';
import {API_ENDPOINTS} from '@/lib/api';


const SuppliersHeader = ({onAddSupplier}: { onAddSupplier?: () => void }) => {
  const {data: currentUser} = useFetcher(API_ENDPOINTS.CURRENT_USER);
  const isAdmin = currentUser?.role?.toString().toLowerCase() === 'admin';
  const linkUrl = onAddSupplier || '/suppliers/create';
  const actions = [
    {
      icon: (
          <DownloadCloud size={20}/>
      ),
      text: 'Export',
      onClick: () => {
        // Handle import action
      },
    },
    // ... other action objects ...
  ];


  return (
    <EntityHeader title="Suppliers" actions={actions} addAction={isAdmin ? linkUrl : undefined}/>
  );
};

export default SuppliersHeader;
