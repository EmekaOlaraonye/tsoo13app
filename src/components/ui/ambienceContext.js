import { createContext, useContext } from 'react';

/**
 * Its own file with no components in it, so fast refresh keeps working:
 * a module that exports both a component and a hook cannot be hot-swapped.
 * The provider is in AmbienceProvider.jsx; the two controls that read this
 * are Ambience.jsx (the corner pill, wide screens) and AmbienceRow.jsx
 * (the row in the More sheet, phones).
 */
export const AmbienceContext = createContext(null);

export const useAmbience = () => useContext(AmbienceContext);
