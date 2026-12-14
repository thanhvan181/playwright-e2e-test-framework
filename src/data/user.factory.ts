import { faker } from '@faker-js/faker';
import { env } from '@utils/env';
import type { PaymentCard, User } from '@app-types/user';

/** Countries offered by the signup form's <select>. */
const COUNTRIES = ['India', 'United States', 'Canada', 'Australia', 'Israel', 'New Zealand', 'Singapore'];

/**
 * Builds a unique, valid user. Emails embed a timestamp + random suffix so
 * parallel workers and re-runs never collide on the shared public backend.
 */
export function buildUser(overrides: Partial<User> = {}): User {
  const firstname = faker.person.firstName();
  const lastname = faker.person.lastName();
  const birth = faker.date.birthdate({ min: 18, max: 70, mode: 'age' });
  const unique = `${Date.now()}${faker.string.alphanumeric(6).toLowerCase()}`;

  return {
    name: `${firstname} ${lastname}`,
    email: `qa.${unique}@example.test`,
    password: env.DEFAULT_PASSWORD,
    title: faker.helpers.arrayElement(['Mr', 'Mrs'] as const),
    birth_date: String(birth.getDate()),
    birth_month: String(birth.getMonth() + 1),
    birth_year: String(birth.getFullYear()),
    firstname,
    lastname,
    company: faker.company.name(),
    address1: faker.location.streetAddress(),
    address2: faker.location.secondaryAddress(),
    country: faker.helpers.arrayElement(COUNTRIES),
    zipcode: faker.location.zipCode('#####'),
    state: faker.location.state(),
    city: faker.location.city(),
    mobile_number: faker.string.numeric(10),
    ...overrides,
  };
}

/** The demo shop accepts any card details; these are well-formed test values. */
export function buildPaymentCard(user?: Pick<User, 'name'>): PaymentCard {
  return {
    nameOnCard: user?.name ?? faker.person.fullName(),
    number: '4111111111111111',
    cvc: faker.string.numeric(3),
    expiryMonth: String(faker.number.int({ min: 1, max: 12 })).padStart(2, '0'),
    expiryYear: String(new Date().getFullYear() + 3),
  };
}
