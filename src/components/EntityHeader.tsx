import React from 'react';
import {PlusCircle} from 'react-feather';
import ButtonLink from '@/components/utils/ButtonLink';
import {Button} from '@/components/ui/button';

const EntityHeader = ({title, actions, addAction, addLabel = 'Add', children}:any) => {
  const hasAddClick = typeof addAction === 'function';

  return (
    <div className="mx-auto w-full max-w-screen-2xl">
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-[0_8px_20px_rgba(15,23,42,0.045)] sm:px-5 sm:py-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="min-w-0 space-y-2">
            <p className="text-xs uppercase tracking-[0.32em] text-slate-500">Workspace</p>
            <h4 className="truncate font-display text-xl font-bold text-slate-900 md:text-[1.55rem]">{title}</h4>
            <div className="flex flex-wrap items-center gap-2">
              {actions.map((action, index) => (
                <Button
                  variant="link"
                  key={index}
                  size="sm"
                  onClick={action.onClick}
                className="flex items-center space-x-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm no-underline hover:border-primary/40 hover:bg-orange-50"
                >
                  {action.icon}
                  <span className="font-medium text-slate-700">{action.text}</span>
                </Button>
              ))}
            </div>
          </div>
          <div className="flex w-full sm:w-auto">
            {addAction ? (hasAddClick ? (
              <Button
                size="sm"
                onClick={addAction}
                className="oasis-button flex w-full items-center justify-center space-x-1 rounded-xl px-4 py-2 text-sm sm:w-auto"
              >
                <PlusCircle color="#FFFFFF" size={20}/>
                <span className="px-1 text-neutral-50">{addLabel}</span>
              </Button>
            ) : ( <ButtonLink
              href={addAction}
              size="small"
              intent={'primary'}
              className="oasis-button flex w-full items-center justify-center space-x-1 rounded-xl px-4 py-2 text-sm sm:w-auto"
            >
              <PlusCircle color="#FFFFFF" size={20}/>
              <span className="px-1 text-neutral-50">{addLabel}</span>
            </ButtonLink>)): children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EntityHeader;
