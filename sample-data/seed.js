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

/**
 * Seeds a demo user (`test_user`) and 12 sample wellness notes across preset dates.
 *
 * @returns {Promise<void>}
 */
async function seed() {
  const user = await register('test_user', 'test_password')
  let noteCount = 0

  for (const [dateIndex, date] of DATES.entries()) {
    for (let noteOnDate = 0; noteOnDate < 2; noteOnDate++) {
      const index = dateIndex * 2 + noteOnDate
      const type = ['NUTRITION', 'FITNESS', 'HYDRATION'][index % 3]
      const note = makeNote(type, date, index + 1)

      await newNote(user.id, note)
      noteCount++
    }
  }

  console.log(`Created ${noteCount} notes for test_user.`)
}

/**
 * Generates a deterministic sample note object for a given category and date.
 *
 * @param {'NUTRITION' | 'FITNESS' | 'HYDRATION'} type - Note category.
 * @param {string} date - ISO date string (`YYYY-MM-DD`).
 * @param {number} number - Sequential note number appended to the title.
 * @returns {{ date: string, title: string, description: string, type: string, fields: Array<{ title: string, value: string }> }} Generated note payload.
 */
function makeNote(type, date, number) {
  const titles = {
    NUTRITION: ['Meal log', 'Food journal', 'Meal reflection'],
    FITNESS: ['Movement log', 'Workout journal', 'Activity note'],
    HYDRATION: ['Hydration log', 'Fluid check-in', 'Water break'],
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

/**
 * Builds structured template fields matching a specific note category.
 *
 * @param {'NUTRITION' | 'FITNESS' | 'HYDRATION'} type - Note category.
 * @returns {Array<{ title: string, value: string }>} Category-specific field entries.
 */
function makeFields(type) {
  if (type === 'NUTRITION') {
    const meal = faker.helpers.arrayElement([
      {
        type: 'Breakfast', planned: '07:30', actual: '07:40',
        details: 'Oatmeal with blueberries, walnuts, and yogurt',
      },
      {
        type: 'Lunch', planned: '12:00', actual: '12:10',
        details: 'Grilled chicken, brown rice, and roasted vegetables',
      },
      {
        type: 'Dinner', planned: '18:30', actual: '18:45',
        details: 'Baked salmon, sweet potato, and green beans',
      },
      {
        type: 'Snack', planned: '15:00', actual: '15:05',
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
      { title: 'Walked after meal?', value: faker.helpers.arrayElement([
        'No', 'Yes',
      ]) },
    ]
  }

  if (type === 'FITNESS') {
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
