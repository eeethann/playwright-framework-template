export interface Product {
  /** The id the site uses in its saved cart and in product page addresses. */
  id: number;
  name: string;
  price: number;
}

/** The shop's catalogue. The tests compare the page with this list, not with itself. */
export const products = {
  backpack: { id: 4, name: 'Sauce Labs Backpack', price: 29.99 },
  bikeLight: { id: 0, name: 'Sauce Labs Bike Light', price: 9.99 },
  boltShirt: { id: 1, name: 'Sauce Labs Bolt T-Shirt', price: 15.99 },
  fleeceJacket: { id: 5, name: 'Sauce Labs Fleece Jacket', price: 49.99 },
  onesie: { id: 2, name: 'Sauce Labs Onesie', price: 7.99 },
  redShirt: { id: 3, name: 'Test.allTheThings() T-Shirt (Red)', price: 15.99 },
} as const satisfies Record<string, Product>;

export const catalogue: Product[] = Object.values(products);

export const TAX_RATE = 0.08;

/** Money arithmetic in whole cents, so 29.99 + 9.99 is not 39.980000000000004. */
export function totalsFor(items: Product[]) {
  const subtotal = items.reduce((cents, item) => cents + Math.round(item.price * 100), 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
  return { subtotal: money(subtotal), tax: money(tax), total: money(subtotal + tax) };
}
