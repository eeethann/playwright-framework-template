export interface Customer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

let made = 0;

/**
 * A customer for the checkout form. Every call gives a different first name, so two tests can
 * never depend on each other's data, and a test states only the fields it cares about:
 *
 *   buildCustomer({ postalCode: '' })   // a customer with the postal code missing
 */
export function buildCustomer(overrides: Partial<Customer> = {}): Customer {
  made += 1;
  return {
    firstName: `Test${made}`,
    lastName: 'Buyer',
    postalCode: '10001',
    ...overrides,
  };
}
