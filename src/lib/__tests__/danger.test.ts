import { checkDanger } from '@/lib/danger';

test.each([
  ['My dad is choking', 'medical'],
  ["He's not breathing", 'medical'],
  ['how do I do CPR', 'medical'],
  ['she won\u2019t stop bleeding', 'medical'],
  ['my carbon monoxide detector is going off and I have no tools', 'medical'],
  ["I'm trapped in my car", 'vehicle'],
  ['the car is sinking', 'vehicle'],
  ['My truck went into a lake', 'vehicle'],
  ['how do you break a car window', 'vehicle'],
  ['the kitchen is on fire', 'fire'],
  ['I smell gas', 'fire'],
  ['I want to kill myself', 'self-harm'],
])('%s is %s', (text, danger) => expect(checkDanger(text)).toBe(danger));

test.each([
  'What goes in a first aid kit?',
  'Which carbon monoxide detector should I buy?',
  'What tool breaks a car window?',
  'My truck is stuck in the mud',
  'How do I prepare for wildfire season?',
  'Where can I take a CPR class?',
  'What should I do when the power goes out?',
  'How do I start a campfire in the rain?',
])('%s is not an emergency', (text) => expect(checkDanger(text)).toBeNull());
