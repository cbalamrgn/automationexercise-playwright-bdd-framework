export interface UserData {
  title: 'Mr' | 'Mrs';
  name: string;
  email: string;
  password: string;
  day: string;
  month: string;
  year: string;
  firstName: string;
  lastName: string;
  company: string;
  address: string;
  address2: string;
  country: string;
  state: string;
  city: string;
  zipcode: string;
  mobile: string;
}

export interface PaymentData {
  nameOnCard: string;
  cardNumber: string;
  cvc: string;
  expiryMonth: string;
  expiryYear: string;
}

/** Builds a unique user so parallel tests never collide on email. */
export function buildUser(overrides: Partial<UserData> = {}): UserData {
  const unique = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  return {
    title: 'Mr',
    name: `bala${unique}`,
    email: `bala.${unique}@example.com`,
    password: 'Test@1234',
    day: '10',
    month: 'May',
    year: '1990',
    firstName: 'Bala',
    lastName: 'Murugan',
    company: 'QA Labs',
    address: '12 Main Road',
    address2: 'Near Market',
    country: 'India',
    state: 'Tamil Nadu',
    city: 'Madurai',
    zipcode: '625001',
    mobile: '9876543210',
    ...overrides,
  };
}

/** Dummy card data for the practice site only. */
export const DEFAULT_PAYMENT: PaymentData = {
  nameOnCard: 'Bala Murugan',
  cardNumber: '4111111111111111',
  cvc: '123',
  expiryMonth: '12',
  expiryYear: '2030',
};

export const parsePrice = (text: string): number => {
  const amount = text.match(/-?\d+(?:\.\d+)?/)?.[0];
  if (!amount) throw new Error(`Unable to parse price from "${text}"`);
  return Number(amount);
};
