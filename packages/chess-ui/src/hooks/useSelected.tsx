import type { Selected } from '@williamdann/chess-state';

import { useMemo } from 'react';
import { getSelected } from '@williamdann/chess-state';
import { useChessState } from './useChessState';

/** react hook for the currently selected chess game */
export default function useSelected(): Selected {
  const state = useChessState();

  return useMemo(
    () => getSelected(state),
    [state]
  )
}
