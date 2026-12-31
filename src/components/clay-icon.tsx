import { Image } from 'expo-image';

import { ClayIcons, type ClayName } from '@/constants/clay-icons';

/** A picture icon. The words beside it say the same thing, so screen readers skip it. */
export function ClayIcon({ name, size = 48 }: { name: ClayName; size?: number }) {
  return <Image source={ClayIcons[name]} style={{ width: size, height: size }} contentFit="contain" accessible={false} aria-hidden />;
}
