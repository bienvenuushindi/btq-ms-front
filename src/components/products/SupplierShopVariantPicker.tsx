'use client';

import React, {useMemo, useState} from 'react';
import {CheckCircle, PlusCircle} from 'react-feather';
import Button from '@/components/utils/Button';
import Badge from '@/components/utils/Badge';
import ModalContainer from '@/components/modal/ModalContainer';
import ModalContent from '@/components/modal/ModalContent';
import ModalHeader from '@/components/modal/ModalHeader';
import ModalBody from '@/components/modal/ModalBody';
import ModalFooter from '@/components/modal/ModalFooter';
import {API_ENDPOINTS, send} from '@/lib/api';
import toastShow from '@/components/toast/toast-selector';
import {revalidateCache} from '@/lib/cache';
import Toggle from '@/components/forms/Toggle';
import PackSizePricingCards from '@/components/products/PackSizePricingCards';

const quantityTypes = [
  {code: 'unit', label: 'Unit'},
  {code: 'dozen', label: 'Group'},
  {code: 'box', label: 'Box'},
];

const buildInitialState = (details = [], defaultCurrency = 'usd') => (
  details.reduce((acc, detail) => {
    const prices = (detail.shop_prices || []).reduce((priceAcc, priceDetail) => ({
      ...priceAcc,
      [priceDetail.quantity_type]: priceDetail.price,
    }), {});

    acc[detail.id] = {
      selected: Boolean(detail.supplier_status !== undefined && detail.supplier_status !== null),
      supplier_status: detail.supplier_status ?? true,
      currency: detail.shop_prices?.[0]?.currency || defaultCurrency,
      prices,
      activeQuantityTypes: Object.keys(prices).reduce((typeAcc, quantityType) => ({
        ...typeAcc,
        [quantityType]: true,
      }), {}),
    };
    return acc;
  }, {})
);

export default function SupplierShopVariantPicker({
  product,
  currentUser,
  onSaved = null,
  isOpen = null,
  onClose = null,
  showTrigger = true,
}) {
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const productDetails = product?.product_details;
  const details = useMemo(
    () => Array.isArray(productDetails) ? productDetails.filter(Boolean) : [],
    [productDetails]
  );
  const defaultCurrency = currentUser?.default_currency || 'usd';
  const initialState = useMemo(
    () => buildInitialState(details, defaultCurrency),
    [details, defaultCurrency]
  );
  const [variantState, setVariantState] = useState(initialState);
  const actualIsOpen = isOpen ?? modalIsOpen;

  const closeModal = () => {
    setModalIsOpen(false);
    setVariantState(buildInitialState(details, defaultCurrency));
    if (onClose) {
      onClose();
    }
  };

  const updateVariant = (detailId, updater) => {
    setVariantState((prevState) => ({
      ...prevState,
      [detailId]: updater(prevState[detailId] || {
        selected: false,
        supplier_status: true,
        currency: defaultCurrency,
        prices: {},
        activeQuantityTypes: {},
      }),
    }));
  };

  const availableDetails = details.filter(
    (detail) => detail.supplier_status === undefined || detail.supplier_status === null
  );
  const selectedDetails = availableDetails.filter((detail) => variantState[detail.id]?.selected);

  const saveSelection = async () => {
    if (selectedDetails.length === 0) {
      toastShow('error', 'Select at least one product variant');
      return;
    }

    setIsSubmitting(true);
    const formData = new FormData();

    selectedDetails.forEach((detail, index) => {
      const state = variantState[detail.id];
      formData.append(`shop_selection[product_details][${index}][product_detail_id]`, String(detail.id));
      formData.append(`shop_selection[product_details][${index}][currency]`, state.currency || defaultCurrency);
      formData.append(`shop_selection[product_details][${index}][supplier_status]`, String(state.supplier_status));

      quantityTypes.forEach((quantityType) => {
        const isActive = state.activeQuantityTypes?.[quantityType.code];
        const price = state.prices?.[quantityType.code];
        if (isActive && Number(price) > 0) {
          formData.append(
            `shop_selection[product_details][${index}][prices][${quantityType.code}]`,
            price
          );
        }
      });
    });

    try {
      await send('/supplier_product_details/bulk', formData);
      await revalidateCache({
        prefixes: [API_ENDPOINTS.PRODUCTS],
        keys: product?.id ? [API_ENDPOINTS.PRODUCT_BY_ID(product.id)] : [],
      });
      toastShow('success', 'Product variants saved to your shop');
      if (onSaved) {
        await Promise.resolve(onSaved());
      }
      closeModal();
    } catch (error) {
      toastShow('error', error instanceof Error ? error.message : 'Could not save product variants');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {showTrigger ? (
        <Button
          onClick={() => setModalIsOpen(true)}
          size="small"
          intent="primary"
          className="oasis-button flex items-center gap-1 rounded-2xl px-4 py-2 text-sm font-semibold"
        >
          <PlusCircle color="#FFFFFF" size={20}/>
          <span className="text-neutral-50">Add variants to shop</span>
        </Button>
      ) : null}
      <ModalContainer isOpen={Boolean(actualIsOpen)} onRequestClose={closeModal}>
        <ModalContent className="max-w-4xl">
          <ModalHeader closeModal={closeModal} title="Add Variants To Shop"/>
          <ModalBody>
            <div className="mb-4 flex flex-col gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-blue-950">Choose the variants you sell</p>
                <p className="mt-0.5 text-xs leading-5 text-blue-700">Select a variant, set its visibility, then enable the pack sizes you offer.</p>
              </div>
              <Badge variant={selectedDetails.length ? 'success' : 'secondary'} size="small">
                {selectedDetails.length} selected
              </Badge>
            </div>
            <div className="space-y-3">
              {availableDetails.length === 0 ? (
                <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-5 py-10 text-center">
                  <span className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-teal-50 text-teal-600">
                    <CheckCircle size={21}/>
                  </span>
                  <p className="font-semibold text-slate-900">All variants are already in your shop</p>
                  <p className="mt-1 max-w-md text-sm leading-6 text-slate-500">Manage their visibility, prices, or removal from your shop product list.</p>
                </div>
              ) : availableDetails.map((detail) => {
                const state = variantState[detail.id] || {};
                return (
                  <div key={detail.id} className={`rounded-2xl border bg-white p-3.5 transition sm:p-4 ${state.selected ? 'border-blue-300 ring-2 ring-blue-50' : 'border-slate-200 hover:border-slate-300'}`}>
                    <label className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        className="mt-0.5 h-5 w-5 shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        checked={Boolean(state.selected)}
                        onChange={(event) => updateVariant(detail.id, (prev) => ({
                          ...prev,
                          selected: event.target.checked,
                        }))}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-slate-900 sm:text-base">{product.name} <span className="text-slate-400">/</span> {detail.size}</span>
                        <span className="mt-1 flex flex-wrap gap-2">
                          <Badge variant={detail.approval_status === 'approved' ? 'success' : 'warning'} size="small">
                            {detail.approval_status?.replace('_', ' ') || 'pending review'}
                          </Badge>
                          {detail.supplier_status !== undefined && detail.supplier_status !== null ? (
                            <Badge variant={detail.supplier_status ? 'success' : 'danger'} size="small">
                              Shop {detail.supplier_status ? 'active' : 'inactive'}
                            </Badge>
                          ) : null}
                        </span>
                      </span>
                    </label>

                    {state.selected ? (
                      <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                        <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-[auto_1fr] sm:items-center">
                          <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white px-3 py-2">
                            <div>
                              <p className="text-sm font-semibold text-slate-900">Visible</p>
                              <p className="text-xs text-slate-500">Show to buyers</p>
                            </div>
                            <Toggle
                              enabled={Boolean(state.supplier_status)}
                              setEnabled={() => updateVariant(detail.id, (prev) => ({...prev, supplier_status: !prev.supplier_status}))}
                            />
                          </div>
                          <div>
                            <p className="mb-1.5 text-xs font-semibold text-slate-600">Currency</p>
                            <div className="flex flex-wrap gap-1.5">
                              {['fc', 'rw', 'ugx', 'usd'].map((currency) => (
                                <button
                                  key={currency}
                                  type="button"
                                  onClick={() => updateVariant(detail.id, (prev) => ({...prev, currency}))}
                                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold uppercase transition ${state.currency === currency ? 'border-blue-500 bg-blue-600 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300'}`}
                                >
                                  {currency}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div>
                          <p className="mb-1 text-sm font-semibold text-slate-900">Prices by pack size</p>
                          <p className="mb-3 text-xs text-slate-500">Enable only the sizes available in your shop.</p>
                          <PackSizePricingCards
                            currency={state.currency || defaultCurrency}
                            activeTypes={state.activeQuantityTypes}
                            prices={state.prices}
                            idPrefix={`shop-variant-${detail.id}`}
                            onToggle={(code) => updateVariant(detail.id, (prev) => ({
                              ...prev,
                              activeQuantityTypes: {...prev.activeQuantityTypes, [code]: !prev.activeQuantityTypes?.[code]},
                              prices: prev.activeQuantityTypes?.[code] ? {...prev.prices, [code]: ''} : prev.prices,
                            }))}
                            onPriceChange={(code, price) => updateVariant(detail.id, (prev) => ({
                              ...prev,
                              prices: {...prev.prices, [code]: price},
                            }))}
                          />
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </ModalBody>
          <ModalFooter closeModal={closeModal}>
            <Button
              onClick={saveSelection}
              disabled={isSubmitting || selectedDetails.length === 0}
              size="small"
              intent="primary"
              className="rounded-2xl px-4 py-2 text-sm font-semibold"
            >
              {isSubmitting ? 'Adding variants…' : `Add ${selectedDetails.length || 0} variants`}
            </Button>
          </ModalFooter>
        </ModalContent>
      </ModalContainer>
    </>
  );
}
