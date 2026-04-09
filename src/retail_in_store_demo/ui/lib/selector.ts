// Memoized selector options to prevent infinite re-renders with Suspense queries
// The select function is stable and doesn't need to change between renders
const selectData = <T>(data: { data: T }) => data.data;

const selectorOptions = {
  query: {
    select: selectData,
  },
};

export const selector = <T>() => selectorOptions as {
  query: {
    select: (data: { data: T }) => T;
  };
};

export default selector;
