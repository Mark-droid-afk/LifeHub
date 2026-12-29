export const CATS = ['Food', 'Transport', 'Bills', 'Health', 'Shopping', 'Fun', 'Others']

export const TYPES = {
  tx: [
    'Entry',
    [
      ['kind', 'Type', 'select', ['expense', 'income', 'transfer']],
      ['amount', 'Amount (₱)', 'money'],
      ['category', 'Category', 'select', CATS],
      ['other', 'If Others, type it', 'text'],
      ['account', 'Account', 'account'],
      ['to', 'Transfer to', 'account'],
      ['note', 'Note', 'text'],
      ['date', 'Date', 'date'],
      ['repeat', 'Repeats', 'select', ['never', 'monthly']],
      ['photo', 'Receipt photo', 'photo'],
    ],
  ],
  plan: [
    'Plan',
    [
      ['name', 'Title', 'text'],
      ['kind', 'Type', 'select', ['event', 'appointment', 'others']],
      ['other', 'Kind', 'text'],
      ['date', 'Date', 'date'],
    ],
  ],
  split: [
    'Split expense',
    [
      ['name', 'Name', 'text'],
      ['amount', 'Total', 'money'],
      ['people', 'People', 'num'],
      ['paid', 'How many paid', 'num'],
    ],
  ],
  challenge: [
    'Savings challenge',
    [
      ['name', 'Name', 'text'],
      ['amount', 'Save each week', 'money'],
      ['weeks', 'Weeks', 'num'],
      ['done', 'Weeks done', 'num'],
    ],
  ],
  mood: [
    'Mood check-in',
    [
      ['mood', 'Mood', 'select', ['Good', 'Great', 'Okay', 'Low', 'Awful']],
      ['date', 'Date', 'date'],
    ],
  ],
  workout: [
    'Workout',
    [
      ['name', 'Name', 'text'],
      ['sets', 'Sets', 'num'],
      ['reps', 'Reps', 'num'],
      ['weight', 'Weight (kg)', 'num'],
      ['date', 'Date', 'date'],
    ],
  ],
  body: [
    'Body measurement',
    [
      ['weight', 'Weight (kg)', 'num'],
      ['waist', 'Waist (cm)', 'num'],
      ['date', 'Date', 'date'],
    ],
  ],
  prefs: [
    'Reminder settings',
    [
      ['quietFrom', 'Quiet from (hour 0-23)', 'num'],
      ['quietTo', 'Quiet until (hour 0-23)', 'num'],
      ['water', 'Water reminder every (hours, 0 = off)', 'num'],
    ],
  ],
  profile: ['Profile', [['photo', 'Photo', 'photo']]],
  trip: [
    'Trip',
    [
      ['name', 'Trip', 'text'],
      ['km', 'Distance (km)', 'num'],
      ['minutes', 'Minutes', 'num'],
      ['steps', 'Steps', 'num'],
      ['date', 'Date', 'date'],
    ],
  ],
  account: [
    'Account',
    [
      ['name', 'Name', 'text'],
      [
        'kind',
        'Account type',
        'select',
        ['Cash', 'Bank', 'GCash', 'Maya', 'E-wallet', 'Savings', 'Credit card', 'Others'],
      ],
      ['other', 'Type the account', 'text'],
      ['opening', 'Opening balance (₱)', 'money0'],
    ],
  ],
  bill: [
    'Bill',
    [
      ['name', 'Name', 'text'],
      ['amount', 'Amount (₱)', 'money'],
      ['date', 'Due date', 'date'],
      ['repeat', 'Repeats', 'select', ['monthly', 'never']],
    ],
  ],
  goal: [
    'Goal',
    [
      ['name', 'Goal', 'text'],
      ['done', 'Progress so far', 'num'],
      ['target', 'Target', 'num'],
      ['date', 'Deadline', 'date'],
    ],
  ],
  loan: [
    'Loan or payable',
    [
      ['name', 'Name', 'text'],
      ['kind', 'Type', 'select', ['I owe', 'Owed to me']],
      ['amount', 'Total (₱)', 'money'],
      ['paid', 'Paid (₱)', 'money0'],
      ['date', 'Next date', 'date'],
    ],
  ],
  budget: [
    'Budget',
    [
      ['category', 'Category', 'select', CATS],
      ['amount', 'Monthly limit (₱)', 'money'],
    ],
  ],
  task: [
    'Task',
    [
      ['name', 'Task', 'text'],
      ['date', 'Due date', 'date'],
      ['priority', 'Priority', 'select', ['normal', 'high', 'low']],
      ['project', 'Project', 'text'],
      ['repeat', 'Repeats', 'select', ['never', 'daily', 'weekly', 'monthly']],
      ['subtasks', 'Subtasks, one per line', 'area'],
    ],
  ],
  note: [
    'Note or list',
    [
      ['name', 'Title', 'text'],
      ['text', 'Text', 'area'],
    ],
  ],
  habit: [
    'Habit',
    [
      ['name', 'Habit', 'text'],
      [
        'category',
        'Kind',
        'select',
        ['Health', 'Fitness', 'Mind', 'Study', 'Money', 'Home', 'Others'],
      ],
      ['other', 'Type the kind', 'text'],
      [
        'rest',
        'Rest day',
        'select',
        ['none', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      ],
    ],
  ],
  routine: [
    'Routine step',
    [
      ['name', 'Step', 'text'],
      ['time', 'When', 'select', ['morning', 'evening']],
    ],
  ],
  contact: [
    'Emergency contact',
    [
      ['name', 'Name', 'text'],
      ['phone', 'Phone number', 'text'],
    ],
  ],
  meal: [
    'Meal',
    [
      ['name', 'What did you eat?', 'text'],
      ['meal', 'Meal', 'select', ['breakfast', 'lunch', 'dinner', 'snack']],
      ['cost', 'Cost, if bought (₱)', 'money0'],
      ['date', 'Date', 'date'],
    ],
  ],
  sleep: [
    'Sleep',
    [
      ['hours', 'Hours slept', 'num'],
      ['date', 'Date', 'date'],
    ],
  ],
  water: [
    'Water',
    [
      ['glasses', 'Glasses', 'num'],
      ['date', 'Date', 'date'],
    ],
  ],
  exercise: [
    'Exercise',
    [
      [
        'name',
        'Activity',
        'select',
        ['Walk', 'Jog', 'Run', 'Cycle', 'Strength', 'Swim', 'Yoga', 'Other'],
      ],
      ['other', 'Type the activity', 'text'],
      ['km', 'Distance (km)', 'num'],
      ['minutes', 'Minutes', 'num'],
      ['date', 'Date', 'date'],
    ],
  ],
  diary: [
    'Diary entry',
    [
      ['mood', 'Mood', 'select', ['Good', 'Great', 'Okay', 'Low', 'Awful']],
      ['good', 'One good thing', 'text'],
      ['text', 'Dear diary', 'area'],
      ['date', 'Date', 'date'],
      ['photo', 'Photo', 'photo'],
    ],
  ],
  med: [
    'Health record',
    [
      ['name', 'Medicine or appointment', 'text'],
      ['date', 'Date', 'date'],
      ['note', 'Details', 'text'],
    ],
  ],
  birthday: [
    'Birthday',
    [
      ['name', 'Name', 'text'],
      ['date', 'Date', 'date'],
    ],
  ],
}
