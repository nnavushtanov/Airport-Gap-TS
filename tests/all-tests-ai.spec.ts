import { test, expect } from '@playwright/test';

const BASE_URL = 'https://airportgap.com/api';

const USER_EMAIL = 'nikolaytest80@gmail.com';
const USER_PASSWORD = 'password';

test.describe('Airport Gap API Testing Suite', () => {
  let token: string;
  let favoriteId: string; 

  test.beforeAll(async ({ request }) => {
    // POST /tokens - Authenticate and get the token
    const response = await request.post(`${BASE_URL}/tokens`, {
      form: {
        email: USER_EMAIL,
        password: USER_PASSWORD,
      }
    });
    
    expect(response.status()).toBe(200);
    const body = await response.json();
    token = body.token;
    expect(token).toBeDefined();
  });

  test('GET /airports - Should fetch a paginated list of airports', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/airports`);
    expect(response.status()).toBe(200);
    
    const body = await response.json();
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.data[0].type).toBe('airport');
    expect(body.data[0].id).toBeDefined();
  });

  test('GET /airports/:id - Should fetch a specific airport by IATA code', async ({ request }) => {
    const airportId = 'KIX';
    const response = await request.get(`${BASE_URL}/airports/${airportId}`);
    expect(response.status()).toBe(200);
    
    const body = await response.json();
    expect(body.data.id).toBe(airportId);
    expect(body.data.attributes.iata).toBe(airportId);
  });

  test('POST /airports/distance - Should calculate distance between two airports', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/airports/distance`, {
      form: {
        from: 'KIX',
        to: 'NRT',
      }
    });
    expect(response.status()).toBe(200);
    
    const body = await response.json();
    expect(body.data.type).toBe('airport_distance');
    expect(body.data.id).toBe('KIX-NRT');
    expect(typeof body.data.attributes.kilometers).toBe('number');
  });

  test('POST /favorites - Should save a new favorite airport', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/favorites`, {
      headers: { Authorization: `Bearer token=${token}` },
      form: {
        airport_id: 'JFK',
        note: 'Automated test layover note'
      }
    });
    expect(response.status()).toBe(201);
    
    const body = await response.json();
    expect(body.data.type).toBe('favorite');
    expect(body.data.attributes.airport.iata).toBe('JFK');
    
    favoriteId = body.data.id; 
  });

  test('GET /favorites - Should fetch all favorites for the authenticated user', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/favorites`, {
      headers: { Authorization: `Bearer token=${token}` }
    });
    expect(response.status()).toBe(200);
    
    const body = await response.json();
    expect(Array.isArray(body.data)).toBeTruthy();
    // Verify the previously created favorite is in the list
    const savedFavorite = body.data.find((fav: any) => fav.id === favoriteId);
    expect(savedFavorite).toBeDefined();
  });

  test('GET /favorites/:id - Should fetch a specific favorite by ID', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/favorites/${favoriteId}`, {
      headers: { Authorization: `Bearer token=${token}` }
    });
    expect(response.status()).toBe(200);
    
    const body = await response.json();
    expect(body.data.id).toBe(favoriteId);
    expect(body.data.attributes.airport.iata).toBe('JFK');
  });

  test('PATCH /favorites/:id - Should update the note of a favorite airport', async ({ request }) => {
    const updatedNote = 'Updated automated test note';
    const response = await request.patch(`${BASE_URL}/favorites/${favoriteId}`, {
      headers: { Authorization: `Bearer token=${token}` },
      form: {
        note: updatedNote
      }
    });
    expect(response.status()).toBe(200);
    
    const body = await response.json();
    expect(body.data.id).toBe(favoriteId);
    expect(body.data.attributes.note).toBe(updatedNote);
  });

  test('DELETE /favorites/:id - Should delete a specific favorite airport', async ({ request }) => {
    const response = await request.delete(`${BASE_URL}/favorites/${favoriteId}`, {
      headers: { Authorization: `Bearer token=${token}` }
    });
    // Expected status for a successful deletion is 204 No Content
    expect(response.status()).toBe(204);
  });

  test('DELETE /favorites/clear_all - Should clear all remaining favorites', async ({ request }) => {
    // It's good practice to leave test data clean
    const response = await request.delete(`${BASE_URL}/favorites/clear_all`, {
      headers: { Authorization: `Bearer token=${token}` }
    });
    expect(response.status()).toBe(204);
  });
});