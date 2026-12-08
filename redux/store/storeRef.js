// Holds a reference to the Redux store without importing it.
// Slices dispatch through here instead of importing "../store", which
// created a store <-> slice import loop that crashed production builds
// ("Cannot access '...' before initialization") and broke the Login button.
let storeInstance = null;

export const registerStore = (store) => {
  storeInstance = store;
};

export const dispatchToStore = (action) => {
  if (!storeInstance) {
    console.error("Redux store is not ready yet; action dropped:", action?.type);
    return action;
  }
  return storeInstance.dispatch(action);
};
