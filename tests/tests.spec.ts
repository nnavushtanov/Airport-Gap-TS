import { test, expect } from '@playwright/test';

test.describe('Airport Gap API Tests', () => {
  
  test('Validate first three airports on the first page', async ({ request }) => {
  // Get all airports
  const response = await request.get('https://airportgap.com/api/airports');
  expect(response.status()).toBe(200);
  const body = await response.json();

  // Get the first three airports from the first page
  const firstAirport = body.data[0];
  const secondAirport = body.data[1];
  const thirdAirport = body.data[2];

  // Validate the first airport
  expect(firstAirport.id).toBe('GKA');
  expect(firstAirport.type).toBe('airport');
  expect(firstAirport.attributes.name).toBe('Goroka Airport');
  expect(firstAirport.attributes.city).toBe('Goroka');
  
  // Validate the second airport
  expect(secondAirport.id).toBe('MAG');
  expect(secondAirport.type).toBe('airport');
  expect(secondAirport.attributes.name).toBe('Madang Airport');
  expect(secondAirport.attributes.city).toBe('Madang');

  // Validate the third airport
  expect(thirdAirport.id).toBe('HGU');
  expect(thirdAirport.type).toBe('airport');
  expect(thirdAirport.attributes.name).toBe('Mount Hagen Kagamuga Airport');
  expect(thirdAirport.attributes.city).toBe('Mount Hagen');
  });

  test('Validate first three airports on the last page', async ({ request }) => {
    // Get all airports
    const response = await request.get('https://airportgap.com/api/airports');
    expect(response.status()).toBe(200);
    const body = await response.json();
    const lastAirportId = body.links.last;
    console.log('Last Airport ID:', lastAirportId);

    // Get the last page of airports
    const lastPageResponse = await request.get(lastAirportId);
    expect(lastPageResponse.status()).toBe(200);
    const lastPageBody = await lastPageResponse.json();

    // Get the first three airports from the last page
    const firstAirport = lastPageBody.data[0];
    const secondAirport = lastPageBody.data[1];
    const thirdAirport = lastPageBody.data[2];

    // Validate the first airport in the last page
    expect(firstAirport.id).toBe('CQS');
    expect(firstAirport.type).toBe('airport');
    expect(firstAirport.attributes.name).toBe('Costa Marques Airport');
    expect(firstAirport.attributes.city).toBe('COSTA MARQUES'); 
    
    // Validate the second airport in the last page 
    expect(secondAirport.id).toBe('ZXT');
    expect(secondAirport.type).toBe('airport');
    expect(secondAirport.attributes.name).toBe('Zabrat Airport');
    expect(secondAirport.attributes.city).toBe('Baku'); 

    // Validate the third airport in the last page
    expect(thirdAirport.id).toBe('JAM');
    expect(thirdAirport.type).toBe('airport');
    expect(thirdAirport.attributes.name).toBe('Bezmer Air Base');
    expect(thirdAirport .attributes.city).toBe('Yambol');
  });
});

