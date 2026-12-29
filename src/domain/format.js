export const today = () => new Date().toLocaleDateString('en-CA')

export const peso = (c) =>
  (localStorage.currency || '₱') + (c / 100).toLocaleString('en-PH', { minimumFractionDigits: 2 })
