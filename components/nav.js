'use client';

import { createContext, useContext } from 'react';

/** { path, go(to, { silent }) } — provided by <Shell>. */
export const NavContext = createContext({ path: '/', go: () => {} });

export const useNav = () => useContext(NavContext);
