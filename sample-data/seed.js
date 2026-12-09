// Used Codex to generate data to use for seeding

import { faker } from '@faker-js/faker'

import db from '../src/db/pg-client'
import { register } from '../src/db/query/users'
import { newNote } from '../src/db/query/notes'

const DATES = [
  '2026-09-05', '2026-09-17',
  '2026-10-04', '2026-10-19',
  '2026-11-08', '2026-11-22',
]

faker.seed(2026)

await db.connect()
try {
  await seed()
  console.log('Seed successful.')
} finally {
  await db.end()
}

async function seed() {
  const user = await register('test_user', 'test_password')
  let noteCount = 0

  for (const [dateIndex, date] of DATES.entries()) {
    for (let noteOnDate = 0; noteOnDate < 2; noteOnDate++) {
      const index = dateIndex * 2 + noteOnDate
      const type = ['nutrition', 'fitness', 'hydration'][index % 3]
      const note = makeNote(type, date, index + 1)

      await newNote(user.id, note)
      noteCount++
    }
  }

  console.log(`Created ${noteCount} notes for test_user.`)
}

function makeNote(type, date, number) {
  const titles = {
    nutrition: ['Meal log', 'Food journal', 'Meal reflection'],
    fitness: ['Movement log', 'Workout journal', 'Activity note'],
    hydration: ['Hydration log', 'Fluid check-in', 'Water break'],
  }

  return {
    date,
    title: `${faker.helpers.arrayElement(titles[type])} ${number}`,
    description: faker.helpers.arrayElement([
      'A routine check-in to keep track of daily wellness habits.',
      'Logged as part of a steady and balanced week.',
      'A quick reflection on how the day felt.',
      'Keeping a simple record of health routines and energy.',
    ]),
    type,
    fields: makeFields(type),
  }
}

function makeFields(type) {
  if (type === 'nutrition') {
    const meal = faker.helpers.arrayElement([
      {
        type: 'Breakfast', planned: '7:30 AM', actual: '7:40 AM',
        details: 'Oatmeal with blueberries, walnuts, and yogurt',
      },
      {
        type: 'Lunch', planned: '12:00 PM', actual: '12:10 PM',
        details: 'Grilled chicken, brown rice, and roasted vegetables',
      },
      {
        type: 'Dinner', planned: '6:30 PM', actual: '6:45 PM',
        details: 'Baked salmon, sweet potato, and green beans',
      },
      {
        type: 'Snack', planned: '3:00 PM', actual: '3:05 PM',
        details: 'Apple slices with peanut butter',
      },
    ])

    return [
      { title: 'Meal type', value: meal.type },
      { title: 'Planned meal time', value: meal.planned },
      { title: 'Actual meal time', value: meal.actual },
      { title: 'Pre-meal assessment', value: faker.helpers.arrayElement([
        'Hungry and ready to eat', 'Moderately hungry', 'A little hungry between meals',
      ]) },
      { title: 'Meal details', value: meal.details },
      { title: 'Post-meal reflection', value: faker.helpers.arrayElement([
        'Filling and steady energy afterward', 'Satisfied; portion felt about right',
        'Enjoyed the meal and felt comfortably full',
      ]) },
      { title: 'Grain, starch, sugar present?', value: faker.helpers.arrayElement([
        'Yes, oats and fruit', 'Yes, brown rice', 'Yes, sweet potato', 'Yes, apple',
      ]) },
      { title: 'Snacking?', value: faker.helpers.arrayElement([
        'No', 'Yes, planned afternoon snack',
      ]) },
      { title: 'Walked after meal?', value: faker.helpers.arrayElement([
        'No', 'Yes, 15 minutes', 'Yes, 20 minutes',
      ]) },
    ]
  }

  if (type === 'fitness') {
    return [
      { title: 'Activity', value: faker.helpers.arrayElement([
        'Brisk walk outdoors', 'Full-body strength training',
        'Yoga and mobility', 'Easy stationary bike ride',
      ]) },
      { title: 'Duration', value: `${faker.number.int({ min: 20, max: 60 })} minutes` },
      { title: 'How did it feel?', value: faker.helpers.arrayElement([
        'Comfortable pace; felt refreshed afterward',
        'Challenging but manageable; good energy',
        'Relaxing; hips and shoulders felt looser',
        'Steady effort; breathing returned to normal quickly',
      ]) },
    ]
  }

  return [
    { title: 'Fluid type', value: faker.helpers.arrayElement([
      'Water', 'Unsweetened herbal tea', 'Sparkling water', 'Water with electrolytes',
    ]) },
    { title: 'Volume', value: `${faker.number.int({ min: 250, max: 700, multipleOf: 50 })} mL` },
  ]
}
