import { test, expect } from '@playwright/test';

test.use({
  baseURL: 'https://restful-booker.herokuapp.com',
  extraHTTPHeaders: { Accept: 'application/json' },
});

// these tests share one booking, so run them in order
test.describe.configure({ mode: 'serial' });

test.describe('Booking API', () => {
  let token: string;
  let bookingId: number;

  const newBooking = {
    firstname: 'Test',
    lastname: 'User',
    totalprice: 150,
    depositpaid: true,
    bookingdates: { checkin: '2027-01-10', checkout: '2027-01-12' },
    additionalneeds: 'Breakfast',
  };

  test('get an auth token', async ({ request }) => {
    // public demo login documented by restful-booker
    const res = await request.post('/auth', {
      data: { username: 'admin', password: 'password123' },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.token).toBeTruthy();
    token = body.token;
  });

  test('create a booking', async ({ request }) => {
    const res = await request.post('/booking', { data: newBooking });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.bookingid).toEqual(expect.any(Number));
    expect(body.booking).toMatchObject(newBooking);
    bookingId = body.bookingid;
  });

  test('get the booking by id', async ({ request }) => {
    const res = await request.get(`/booking/${bookingId}`);
    expect(res.status()).toBe(200);
    expect(await res.json()).toMatchObject(newBooking);
  });

  test('update the booking (needs token)', async ({ request }) => {
    const updated = { ...newBooking, firstname: 'Updated', totalprice: 200 };
    const res = await request.put(`/booking/${bookingId}`, {
      data: updated,
      headers: { Cookie: `token=${token}` },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.firstname).toBe('Updated');
    expect(body.totalprice).toBe(200);
  });

  test('update without token is rejected', async ({ request }) => {
    const res = await request.put(`/booking/${bookingId}`, { data: newBooking });
    expect(res.status()).toBe(403);
  });

  test('delete the booking', async ({ request }) => {
    const res = await request.delete(`/booking/${bookingId}`, {
      headers: { Cookie: `token=${token}` },
    });
    expect(res.status()).toBe(201); // this API returns 201 for delete
  });

  test('deleted booking returns 404', async ({ request }) => {
    const res = await request.get(`/booking/${bookingId}`);
    expect(res.status()).toBe(404);
  });
});