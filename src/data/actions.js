// What the manager can do after speaking. cost keys: front, house, kitchen, maint
// (staff points), linen, food, money. fx is the change in guest satisfaction.

export const ACTIONS = {
  welcome: [
    { id: 'escort', label: 'Walk the guest to the room', cost: { front: 1 }, fx: 0.8 },
    { id: 'drink', label: 'Serve a welcome drink', cost: { food: 1 }, fx: 0.5 },
    { id: 'key', label: 'Hand over the key only', cost: {}, fx: -1 },
  ],
  booking: [
    { id: 'email', label: 'Send a full confirmation now', cost: { front: 1 }, fx: 0.8 },
    { id: 'offer', label: 'Give a small booking discount', cost: { money: 150 }, fx: 0.5 },
    { id: 'note', label: 'Leave a note for later', cost: {}, fx: -1.5 },
  ],
  room: [
    { id: 'send', label: 'Send housekeeping with fresh linen', cost: { house: 1, linen: 1 }, fx: 0.8 },
    { id: 'credit', label: 'Offer a room credit', cost: { money: 280 }, fx: 0.6 },
    { id: 'wait', label: 'Ask the guest to wait', cost: {}, fx: -2.5 },
  ],
  repair: [
    { id: 'tech', label: 'Send a technician', cost: { maint: 1 }, fx: 0.8 },
    { id: 'move', label: 'Prepare another room', cost: { house: 1, linen: 1 }, fx: 0.5 },
    { id: 'discount', label: 'Take money off the bill', cost: { money: 350 }, fx: 0.3 },
    { id: 'later', label: 'Leave it until tomorrow', cost: {}, fx: -3 },
  ],
  dining: [
    { id: 'serve', label: 'Serve the table at once', cost: { kitchen: 1, food: 1 }, fx: 0.8 },
    { id: 'partner', label: 'Order from a partner kitchen', cost: { money: 250 }, fx: 0.4 },
    { id: 'wait', label: 'Ask the table to wait', cost: {}, fx: -2 },
  ],
  concierge: [
    { id: 'map', label: 'Prepare a marked map', cost: { front: 1 }, fx: 0.8 },
    { id: 'taxi', label: 'Pay for a short taxi ride', cost: { money: 200 }, fx: 0.6 },
    { id: 'none', label: 'Let the guest manage alone', cost: {}, fx: -1 },
  ],
  complaint: [
    { id: 'follow', label: 'Follow up in person', cost: { front: 1, money: 100 }, fx: 0.8 },
    { id: 'recover', label: 'Prepare a better room', cost: { house: 1, linen: 1 }, fx: 0.6 },
    { id: 'refund', label: 'Refund part of the stay', cost: { money: 400 }, fx: 0.6 },
    { id: 'later', label: 'Promise to look into it later', cost: {}, fx: -3 },
  ],
  billing: [
    { id: 'review', label: 'Go through the bill together', cost: { front: 1 }, fx: 0.8 },
    { id: 'waive', label: 'Waive one small charge', cost: { money: 180 }, fx: 0.5 },
    { id: 'later', label: 'Email the details later', cost: {}, fx: -2 },
  ],
  vip: [
    { id: 'team', label: 'Assign a personal team', cost: { front: 1, house: 1 }, fx: 1.5 },
    { id: 'basket', label: 'Send a gift basket', cost: { food: 2, money: 200 }, fx: 1 },
    { id: 'standard', label: 'Give the standard service', cost: {}, fx: -1.5 },
  ],
};

export const DEPTS = [
  { id: 'front', label: 'Front desk' },
  { id: 'house', label: 'Housekeeping' },
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'maint', label: 'Maintenance' },
];

export const UPGRADES = [
  { id: 'floor', label: 'New guest floor', detail: 'Adds 3 rooms', cost: 4800, max: 3 },
  { id: 'restaurant', label: 'Garden restaurant', detail: 'Earns 70 more per sold room', cost: 3200, max: 1 },
  { id: 'spa', label: 'Pool and spa', detail: 'Satisfaction +1.5 every night', cost: 3800, max: 1 },
  { id: 'workshop', label: 'Workshop', detail: '1 extra maintenance point a day', cost: 2200, max: 1 },
  { id: 'laundry', label: 'Laundry', detail: 'Linen costs half price', cost: 2000, max: 1 },
  { id: 'training', label: 'Training room', detail: '2 language hints a day', cost: 2600, max: 1 },
];

export const PRICES = [
  { id: 'low', label: 'Value', base: 850, demand: 0.18, tips: 1, risk: 1, crowd: 1.25, plan: 'Fill the house', note: 'More guests, busier rush hour' },
  { id: 'mid', label: 'Standard', base: 1000, demand: 0, tips: 1, risk: 1, crowd: 1, plan: 'Steady day', note: 'Balanced and safe' },
  { id: 'high', label: 'Premium', base: 1300, demand: -0.26, tips: 1.6, risk: 2, crowd: 0.9, plan: 'Luxury day', note: 'Bigger tips, but mistakes cost double' },
];

export const EVENTS = [
  { id: 'calm', title: 'A quiet morning', text: 'No special news. It is a good day to prepare carefully.' },
  { id: 'bus', title: 'Tour group in town', text: 'A tour group is looking for rooms, so demand is higher today.', demand: 0.15 },
  { id: 'rain', title: 'Heavy rain', text: 'Linen dries slowly, so fresh linen is more expensive today.', linen: 1.5 },
  { id: 'harvest', title: 'Good harvest', text: 'Local farmers have plenty to sell, so food is cheaper today.', food: 0.6 },
  { id: 'holiday', title: 'Public holiday', text: 'More people are travelling, but supplies cost a little more.', demand: 0.12, food: 1.2, linen: 1.2 },
  { id: 'road', title: 'Road repairs', text: 'The main road is partly closed, so fewer guests can reach us.', demand: -0.12 },
];

export const RIVALS = [
  { name: 'Riverside Grand', score: 905 },
  { name: 'Northgate Suites', score: 814 },
  { name: 'Palm Court House', score: 688 },
  { name: 'Coral Bay Inn', score: 541 },
];

export const GIFTS = [
  { id: 'cash', label: '฿300 thank you note', money: 300 },
  { id: 'jackpot', label: '฿600 from a happy guest', money: 600 },
  { id: 'photo', label: 'A glowing photo review', rep: 2 },
  { id: 'post', label: 'A viral travel post', rep: 4 },
  { id: 'linen', label: '4 sets of fresh linen', linen: 4 },
  { id: 'food', label: 'A basket of fresh food', food: 4 },
];
