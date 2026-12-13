import React, { useState } from 'react';
import { API_ENDPOINTS, send } from '@/lib/api';
import {useRouter} from 'next/navigation';
import SelectSupplier from '@/components/requisitions/SelectSupplier';
import Toggle from '@/components/forms/Toggle';
import toastShow from '@/components/toast/toast-selector';
import {SupplierInformation} from '@/components/suppliers/SupplierInformation';
import {getImageUrls} from '@/lib/helper';
import {revalidateCache} from '@/lib/cache';
import Button from '@/components/utils/Button';
import PackSizePricingCards from '@/components/products/PackSizePricingCards';

const buildInitialPrices = (initialDetails = []) =>
  initialDetails.reduce((acc, detail) => {
    acc[detail.quantity_type] = detail.price;
    return acc;
  }, {});

export const PriceDetailForm = ({
  productDetailID,
  onSuccess = null,
  initialSupplier = null,
  initialDetails = [],
}) => {
  const router = useRouter();
  const sizes = [
    { code: 'box', name: 'Box' },
    { code: 'dozen', name: 'Group' },
    { code: 'unit', name: 'Unit' },
  ];

  const initialPrices = buildInitialPrices(initialDetails);
  const isEditMode = Boolean(initialSupplier && initialDetails.length > 0);

  const initialFormState = {
    prices: initialPrices,
    supplier_id: initialSupplier?.id || null,
    product_detail_id: productDetailID,
    currency: initialDetails[0]?.currency || 'usd',
    supplier_status: initialDetails[0]?.supplier_status ?? true,
  };

  const [formState, setFormState] = useState({ ...initialFormState });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeSizes, setActiveSizes] = useState(
    sizes.map((size) => Boolean(initialPrices[size.code]))
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setError('');
    if (!formState.supplier_id) {
      const message = 'Select a supplier before saving pricing';
      setError(message);
      toastShow('error', message);
      return;
    }

    const activePrices = sizes
      .filter((_, index) => activeSizes[index])
      .map((size) => formState.prices[size.code])
      .filter((price) => Number(price) > 0);

    if (activePrices.length === 0) {
      const message = 'Activate at least one pricing size and enter a positive price';
      setError(message);
      toastShow('error', message);
      return;
    }

    setIsSubmitting(true);
    const formData = new FormData();

    // Append non-price fields
    Object.keys(formState).forEach((key) => {
      if (key !== 'prices') {
        formData.append(`price_detail[${key}]`, formState[key]);
      }
    });

    // Append prices
    const { prices } = formState;
    Object.keys(prices).forEach((sizeCode) => {
      formData.append(`price_detail[prices][${sizeCode}]`, prices[sizeCode]);
    });

    try {
      await send(`/product_details/${productDetailID}/price_details`, formData);
      await revalidateCache({
        keys: [
          API_ENDPOINTS.PRICE_DETAILS(productDetailID),
          API_ENDPOINTS.PRODUCT_DETAIL_SUPPLIERS(productDetailID),
        ],
        prefixes: [API_ENDPOINTS.PRODUCTS],
      });
      setError('');
      toastShow('success', isEditMode ? 'Supplier pricing updated successfully' : 'Supplier pricing saved successfully');
      if (!initialSupplier) {
        setFormState({ ...initialFormState, prices: {}, supplier_id: null, currency: 'usd', supplier_status: true });
        setActiveSizes([false, false, false]);
      }
      if (onSuccess) {
        await Promise.resolve(onSuccess());
      } else {
        router.refresh();
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not save supplier pricing');
      toastShow('error', error instanceof Error ? error.message : 'Could not save supplier pricing');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectSupplier = (supplier) => {
    setFormState((prevState) => ({ ...prevState, supplier_id: supplier.id }));
  };

  const handleToggle = (index) => {
    const isTurningOff = activeSizes[index];
    setActiveSizes((prevSizes) => prevSizes.map((prevSize, i) => i === index ? !prevSize : prevSize));

    if (isTurningOff) {
      setFormState((prevState) => {
        const { [sizes[index].code]: omittedSize, ...restPrices } = prevState.prices as Record<string, string>;
        return {
          ...prevState,
          prices: restPrices,
        };
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <p className="text-sm leading-6 text-slate-600">
        {initialSupplier
          ? isEditMode
            ? 'Update the currency, visibility, or available prices for this product.'
            : 'Choose the pack sizes you sell and enter a price for each one.'
          : 'Choose a supplier, currency, and at least one pack size with a price.'}
      </p>

      {error ? (
        <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-800">
          {error}
        </div>
      ) : null}

      <section className="space-y-2">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">Supplier</h4>
          <p className="text-xs text-slate-500">The business providing this product variant.</p>
        </div>
        {initialSupplier ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <SupplierInformation
              shopName={initialSupplier.shop_name}
              address1={initialSupplier.address?.address1}
              city={initialSupplier.address?.city}
              country={initialSupplier.address?.country}
              address2={initialSupplier.address?.address2}
              tel1={initialSupplier.address?.tel1}
              tel2={initialSupplier.address?.tel2}
              imageUrl={getImageUrls(initialSupplier.image_urls || [])[0]}
            />
          </div>
        ) : (
          <SelectSupplier action={selectSupplier} productId={productDetailID} supplierId={null} />
        )}
      </section>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:grid-cols-[1fr_auto] sm:items-end">
        <fieldset>
          <legend className="text-sm font-semibold text-slate-900">Currency</legend>
          <p className="mb-2 text-xs text-slate-500">Applied to every price below.</p>
          <div className="flex flex-wrap gap-2">
            {['fc', 'rw', 'ugx', 'usd'].map((currency) => (
              <label
                key={currency}
                className={`cursor-pointer rounded-lg border px-3 py-2 text-xs font-semibold uppercase transition ${
                  formState.currency === currency
                    ? 'border-blue-500 bg-blue-600 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700'
                }`}
              >
                <input
                  type="radio"
                  name="currency"
                  value={currency}
                  checked={formState.currency === currency}
                  onChange={(e) => setFormState((prevState) => ({...prevState, currency: e.target.value}))}
                  className="sr-only"
                />
                {currency}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white px-3 py-2 sm:min-w-[180px]">
          <div>
            <p className="text-sm font-semibold text-slate-900">Visible</p>
            <p className="text-xs text-slate-500">Show to buyers</p>
          </div>
          <Toggle
            enabled={formState.supplier_status}
            setEnabled={(enabled) => setFormState((prevState) => ({...prevState, supplier_status: enabled}))}
          />
        </div>
      </div>

      <fieldset>
        <legend className="text-sm font-semibold text-slate-900">Prices by pack size</legend>
        <p className="mb-3 text-xs text-slate-500">Enable only the sizes this supplier offers.</p>
        <PackSizePricingCards
          currency={formState.currency}
          activeTypes={sizes.reduce((acc, size, index) => ({...acc, [size.code]: activeSizes[index]}), {})}
          prices={formState.prices}
          onToggle={(code) => handleToggle(sizes.findIndex((size) => size.code === code))}
          onPriceChange={(code, price) => setFormState((prevState) => ({
            ...prevState,
            prices: {...prevState.prices, [code]: price},
          }))}
          idPrefix={`product-detail-${productDetailID}`}
        />
      </fieldset>

      <div className="flex items-center justify-end border-t border-slate-200 pt-4">
        <Button
          type="submit"
          intent="primary"
          size="small"
          disabled={isSubmitting}
          className="inline-flex min-w-[140px] items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Saving pricing…' : isEditMode ? 'Save changes' : 'Save pricing'}
        </Button>
      </div>
    </form>
  );
};
