'use client';
import React from 'react';
import EntityHeader from '@/components/EntityHeader';
import {DownloadCloud} from 'react-feather';
import CreateCategory from '@/components/categories/CreateCategory';
import {useFetcher} from '@/app/hooks/useFetcher';
import {API_ENDPOINTS} from '@/lib/api';


const CategoriesHeader = ({revalidate}) => {
  const {data: currentUser} = useFetcher(API_ENDPOINTS.CURRENT_USER);
  const isAdmin = currentUser?.role?.toString().toLowerCase() === 'admin';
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
    <EntityHeader title="Categories" actions={actions}>
      {isAdmin && <CreateCategory revalidate={revalidate}/>}
    </EntityHeader>
  );
};

export default CategoriesHeader;
