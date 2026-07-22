export function formatPrice(amount, currency = 'PKR') {
  return `Rs. ${amount.toLocaleString('en-PK')}`;
}

export function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  let stars = '★'.repeat(full);
  if (half) stars += '½';
  stars += '☆'.repeat(5 - full - (half ? 1 : 0));
  return stars;
}
