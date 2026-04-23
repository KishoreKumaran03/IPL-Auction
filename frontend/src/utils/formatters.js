export const formatRupee = (value) => {
  if (value >= 10000000) {
    return '₹' + (value / 10000000).toFixed(2) + ' Cr';
  } else if (value >= 100000) {
    return '₹' + (value / 100000).toFixed(2) + ' L';
  }
  return '₹' + value.toLocaleString();
};
