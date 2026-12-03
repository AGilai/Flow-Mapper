// Per-viewer toggles of the Flows page, remembered in localStorage (a failure to read or write it is ignored).

// Squeeze (0.20.1): on by default, remembered per viewer; a click on a fold turns it off for that tab only (flow-tab-view.js).
export const sqStored = () => { try { return localStorage.getItem('flow-mapper.squeeze') !== '0'; } catch { return true; } };
// Group by subsystem (0.28.1, frame 12c): on by default, remembered per viewer; only offered when the environment has subsystems.
export const bandStored = () => { try { return localStorage.getItem('flow-mapper.bands') !== '0'; } catch { return true; } };
export const bandSave = (on) => { try { localStorage.setItem('flow-mapper.bands', on ? '1' : '0'); } catch { /* storage unavailable */ } };
// Simple | External | Full (0.44.0, #90): Simple is the default; the viewer's choice is remembered (a tab's URL `detail=` wins for that tab). An old stored 'external' stays External.
const DETAILS = ['simple', 'external', 'full'];
export const detailStored = () => { try { const d = localStorage.getItem('flow-mapper.detail'); return DETAILS.includes(d) ? d : 'simple'; } catch { return 'simple'; } };
export const detailSave = (d) => { try { localStorage.setItem('flow-mapper.detail', DETAILS.includes(d) ? d : 'simple'); } catch { /* storage unavailable */ } };
// One arrow per target (#109, Simple): on by default, remembered per viewer. Off keeps the 0.44 rule (only calls to one store from one service merge).
export const mergeStored = () => { try { return localStorage.getItem('flow-mapper.merge') !== '0'; } catch { return true; } };
export const mergeSave = (on) => { try { localStorage.setItem('flow-mapper.merge', on ? '1' : '0'); } catch { /* storage unavailable */ } };
export const sqSave = (on) => { try { localStorage.setItem('flow-mapper.squeeze', on ? '1' : '0'); } catch { /* storage unavailable */ } };
// Lifeline order (#138): 'subsystem' (default, the components of a subsystem together) or 'calls' (first appearance), remembered per viewer; `order=calls` in the URL wins for a link.
export const storeRowStored = () => { try { return localStorage.getItem('flow-mapper.store-row') === '1'; } catch { return false; } }; // CR #153
export const storeRowSave = (on) => { try { localStorage.setItem('flow-mapper.store-row', on ? '1' : '0'); } catch { /* storage unavailable */ } };
export const orderStored = () => { try { return localStorage.getItem('flow-mapper.order') === 'calls' ? 'calls' : 'subsystem'; } catch { return 'subsystem'; } };
export const orderSave = (o) => { try { localStorage.setItem('flow-mapper.order', o === 'calls' ? 'calls' : 'subsystem'); } catch { /* storage unavailable */ } };
