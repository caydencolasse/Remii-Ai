import * as Network from 'expo-network';

const reachable = (s: Network.NetworkState) => s.isConnected !== false && s.isInternetReachable !== false;

export const isOnline = async () => reachable(await Network.getNetworkStateAsync().catch((): Network.NetworkState => ({})));

export function useOnline(): boolean {
  return reachable(Network.useNetworkState());
}
