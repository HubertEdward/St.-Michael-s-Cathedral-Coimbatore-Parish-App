import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';

/**
 * Refetches when the screen comes back into view. Tabs stay open in the background, and on a phone a tab
 * that is out of view can miss a change made elsewhere, such as signing in as someone else; this brings it
 * up to date when it is shown again. The first time the screen is shown, the query is already fetching.
 */
export function useRefreshOnFocus(refetch: () => unknown) {
  const shown = useRef(false);
  useFocusEffect(
    useCallback(() => {
      if (shown.current) void refetch();
      shown.current = true;
    }, [refetch]),
  );
}
