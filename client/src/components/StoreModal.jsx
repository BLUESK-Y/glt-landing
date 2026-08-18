import { useEffect, useState } from 'react';

import { useCampaign } from '../context/CampaignContext';
import { usePricingConfig } from '../hooks/usePricing';
import { submitStoreApplication } from '../lib/api';
import { Button } from './Button';
import { Input, Select } from './Field';
import { Check } from './Icons';
import { Modal } from './Modal';

const SIZES = [
  { id: 'under500', label: 'Under 500 sq ft — Cat B' },
  { id: '500to1500', label: '500–1500 sq ft — Cat A' },
  { id: 'over1500', label: 'Over 1500 sq ft — Cat A' },
];

const emptyForm = {
  ownerName: '',
  storeName: '',
  phone: '',
  email: '',
  locality: '',
  city: 'Thiruvananthapuram',
  state: 'Kerala',
  storeSize: '500to1500',
};

export function StoreModal() {
  const { storeOpen, closeStore } = useCampaign();
  const { config } = usePricingConfig(storeOpen);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (storeOpen) return undefined;
    const timer = setTimeout(() => {
      setForm(emptyForm);
      setErrors({});
      setResult(null);
    }, 300);
    return () => clearTimeout(timer);
  }, [storeOpen]);

  const update = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});

    try {
      setResult(await submitStoreApplication({ ...form, email: form.email || undefined }));
    } catch (err) {
      setErrors(Object.keys(err.fields ?? {}).length ? err.fields : { _: err.message });
      const firstField = Object.keys(err.fields ?? {})[0];
      if (firstField) document.querySelector(`[name="${firstField}"]`)?.focus();
    } finally {
      setSubmitting(false);
    }
  }

  const states = config?.regions.map((r) => r.state) ?? ['Kerala'];

  return (
    <Modal
      open={storeOpen}
      onClose={closeStore}
      labelId="store-title"
      title={result ? 'Application received' : 'Add my store to the network'}
      subtitle={
        result
          ? undefined
          : '₹4,500 deposit. 50/50 split. Nothing else to pay.'
      }
    >
      {result ? (
        <div className="text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-verify/12 text-verify ring-1 ring-verify/40">
            <Check width={28} height={28} />
          </span>
          <p className="mt-5 text-[15px] text-text">{result.message}</p>
          <Button variant="primary" className="mt-7 w-full" onClick={closeStore}>
            Done
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Owner name"
              name="ownerName"
              autoComplete="name"
              value={form.ownerName}
              onChange={update('ownerName')}
              error={errors.ownerName}
              placeholder="Full name"
              required
            />
            <Input
              label="Store name"
              name="storeName"
              autoComplete="organization"
              value={form.storeName}
              onChange={update('storeName')}
              error={errors.storeName}
              placeholder="Store"
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={update('phone')}
              error={errors.phone}
              placeholder="+91"
              required
            />
            <Input
              label="Email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={form.email}
              onChange={update('email')}
              error={errors.email}
              placeholder="Optional"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Locality"
              name="locality"
              value={form.locality}
              onChange={update('locality')}
              error={errors.locality}
              placeholder="Area"
              required
            />
            <Input
              label="City"
              name="city"
              value={form.city}
              onChange={update('city')}
              error={errors.city}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="State"
              name="state"
              value={form.state}
              onChange={update('state')}
              error={errors.state}
              required
            >
              {states.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
            <Select
              label="Store size"
              name="storeSize"
              value={form.storeSize}
              onChange={update('storeSize')}
              error={errors.storeSize}
              required
            >
              {SIZES.map((size) => (
                <option key={size.id} value={size.id}>
                  {size.label}
                </option>
              ))}
            </Select>
          </div>

          {errors._ && (
            <p role="alert" className="text-[13px] text-flag">
              {errors._}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            loading={submitting}
          >
            {submitting ? 'Sending…' : 'Apply to host a hub'}
          </Button>
          <p className="text-center text-[11.5px] text-dim">
            Our field team surveys your counter before anything is installed.
          </p>
        </form>
      )}
    </Modal>
  );
}
