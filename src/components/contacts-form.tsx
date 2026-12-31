import { Trash2 } from 'lucide-react-native';
import { useState } from 'react';

import { Button, Card, Field, IconButton, Row, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { useLive } from '@/lib/db';
import { addContact, deleteContact, isPhoneNumber, listContacts } from '@/lib/store/records';

export function ContactsForm() {
  const contacts = useLive(listContacts);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [problem, setProblem] = useState('');
  const add = () => {
    if (!isPhoneNumber(phone)) return setProblem('Check the phone number. Include the area code.');
    addContact(name, phone);
    setName('');
    setPhone('');
    setProblem('');
  };
  return (
    <>
      {contacts.length ? (
        <Card>
          {contacts.map((c, i) => (
            <Row
              key={c.id} title={c.name} detail={c.phone} last={i === contacts.length - 1}
              right={<IconButton icon={Trash2} label={`Remove ${c.name}`} tone="none" onPress={() => deleteContact(c.id)} />}
            />
          ))}
        </Card>
      ) : null}
      <Field label="Name" value={name} onChangeText={setName} autoCapitalize="words" maxLength={60} />
      <Field label="Mobile number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={25} />
      {problem ? <T color={Colors.red}>{problem}</T> : null}
      <Button kind="light" title="Add contact" disabled={!name.trim() || !phone.trim()} onPress={add} />
    </>
  );
}
