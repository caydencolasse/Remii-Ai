import { useState } from 'react';

import { Button, Field } from '@/components/ui';
import { getHousehold, saveHousehold } from '@/lib/store/kv';

export function HouseholdForm({ onDone }: { onDone: () => void }) {
  const [h, setH] = useState(getHousehold);
  const field = (key: 'people' | 'pets' | 'vehicle' | 'region' | 'medical') => ({
    value: h[key], onChangeText: (text: string) => setH({ ...h, [key]: text }), maxLength: 300,
  });
  return (
    <>
      <Field label="People" placeholder="Two adults, one child aged 6" {...field('people')} />
      <Field label="Pets" placeholder="One dog" {...field('pets')} />
      <Field label="Vehicle" placeholder="Make, model and year" {...field('vehicle')} />
      <Field label="Region" placeholder="City or state" {...field('region')} />
      <Field label="Medical notes" placeholder="Allergies, medicines, conditions" hint="Never sent anywhere. Only for you to read on this phone." multiline {...field('medical')} />
      <Button title="Save" onPress={() => { saveHousehold(h); onDone(); }} />
    </>
  );
}
