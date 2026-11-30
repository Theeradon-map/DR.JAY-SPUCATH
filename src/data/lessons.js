// All English content lives here. To add a situation, copy one block, give it a
// new id, and add it to a lesson. {hotel} is replaced with the player's hotel name.
//
// type: choice | gap | listen | match | order      (choice may set map: true)
// skill: vocabulary | grammar | politeness | listening
// act: the group of follow up actions in src/data/actions.js

const o = (t, s, why, th) => ({ t, s, why, th });

export const LESSONS = [
  {
    id: 'checkin',
    title: 'Greeting and check-in',
    th: 'การต้อนรับและเช็กอิน',
    goal: 'Welcome guests and complete a check-in politely.',
    phrase: 'May I have your name, please?',
    vocab: [
      ['reservation', 'การจอง'],
      ['passport', 'หนังสือเดินทาง'],
      ['registration card', 'ใบลงทะเบียนเข้าพัก'],
      ['luggage', 'กระเป๋าเดินทาง'],
      ['key card', 'คีย์การ์ด'],
      ['deposit', 'เงินมัดจำ'],
    ],
    situations: [
      {
        id: 'c1', type: 'choice', skill: 'politeness', act: 'welcome', guest: 'Anke Fischer', from: 'Germany',
        line: 'Good evening. I have a reservation under the name Fischer.',
        options: [
          o('Good evening, and welcome to {hotel}. Let me find your reservation.', 1, 'A greeting, a welcome and an offer to help: a complete opening.', 'ทักทาย ต้อนรับ และเสนอช่วยเหลือครบถ้วน'),
          o('Fischer, yes. You are on my list, so give me your passport first.', 0.4, 'Clear, but "give me" is a command. Use "May I see your passport?"', 'เข้าใจได้ แต่ "give me" เป็นคำสั่ง ควรใช้ "May I see...?"'),
          o('What do you want? The booking office is the one that keeps the names.', 0, '"What do you want?" sounds rude. Say "How may I help you?"', '"What do you want?" หยาบคาย ควรใช้ "How may I help you?"'),
        ],
      },
      {
        id: 'c2', type: 'gap', skill: 'vocabulary', act: 'welcome', guest: 'Diego Romero', from: 'Mexico',
        line: 'Sure, I am ready to check in. Which document do you need?',
        before: 'May I see your', after: ', please? I need it to confirm your nationality.',
        accept: ['passport'], hint: 'p _ _ _ _ _ _ t',
        why: 'A passport shows identity and nationality.', th: 'passport คือหนังสือเดินทางที่ระบุตัวตนและสัญชาติ',
      },
      {
        id: 'c3', type: 'listen', skill: 'listening', act: 'welcome', guest: 'Grace Walker', from: 'Canada',
        script: 'Hello, I am checking in. My name is Walker. That is W, A, L, K, E, R. I booked a sea view room for three nights, and I would like a late breakfast, please.',
        fields: [
          { label: 'Surname', answer: 'walker' },
          { label: 'Nights', options: ['2', '3', '13'], answer: '3' },
          { label: 'Room type', options: ['Garden view', 'City view', 'Sea view'], answer: 'Sea view' },
        ],
        why: 'Repeat names and numbers back to the guest to confirm them.', th: 'ควรทวนชื่อและตัวเลขกับแขกเพื่อยืนยัน',
      },
      {
        id: 'c4', type: 'choice', skill: 'grammar', act: 'room', guest: 'Kenji Watanabe', from: 'Japan',
        line: 'I know it is only ten in the morning, but can I have my room now?',
        options: [
          o("I'm afraid your room isn't ready yet. Would you like to leave your luggage with us?", 1, '"I\'m afraid" softens bad news, and "Would you like to" makes a polite offer.', '"I\'m afraid" ทำให้ข่าวร้ายนุ่มนวล และ "Would you like to" ใช้เสนอความช่วยเหลือ'),
          o("I'm sorry, your room don't ready yet. Would you like leave your luggage with us?", 0.4, 'Say "isn\'t ready" and "would you like TO leave".', 'ต้องใช้ "isn\'t ready" และ "would you like to leave"'),
          o('Check-in is at two. Please read your booking and come back at the right time.', 0.1, 'Correct grammar, but it blames the guest and offers no help.', 'ไวยากรณ์ถูก แต่ตำหนิแขกและไม่เสนอทางช่วย'),
        ],
      },
      {
        id: 'c5', type: 'order', skill: 'politeness', act: 'welcome', guest: 'Sophie Laurent', from: 'France',
        line: 'Good afternoon, I would like to check in.',
        prompt: 'Put the check-in steps in the right order.',
        items: ['Good afternoon. Welcome to {hotel}.', 'May I have your name, please?', 'So that is a double room for two nights. Is that correct?', 'Could you fill in this registration card, please?', 'Here is your key card. Enjoy your stay.'],
        why: 'Greet, identify, confirm, register, then hand over the key.', th: 'ทักทาย ถามชื่อ ยืนยันการจอง ลงทะเบียน แล้วมอบกุญแจ',
      },
    ],
  },
  {
    id: 'booking',
    title: 'Reservations by telephone',
    th: 'การรับจองทางโทรศัพท์',
    goal: 'Answer calls and take accurate booking details.',
    phrase: 'Could you hold the line, please?',
    vocab: [
      ['available', 'ว่าง'],
      ['fully booked', 'ห้องเต็ม'],
      ['twin room', 'ห้องเตียงคู่แยก'],
      ['hold the line', 'ถือสายรอ'],
      ['confirm', 'ยืนยัน'],
      ['rate per night', 'ราคาต่อคืน'],
    ],
    situations: [
      {
        id: 'b1', type: 'choice', skill: 'politeness', act: 'booking', guest: 'Incoming call', from: 'Telephone', phone: true,
        line: 'The telephone rings. It is 9 a.m. How do you answer?',
        options: [
          o('Good morning, {hotel}. How may I help you?', 1, 'Greeting, hotel name and offer to help: the standard telephone opening.', 'ทักทาย บอกชื่อโรงแรม และเสนอช่วยเหลือ คือรูปแบบมาตรฐาน'),
          o('Hello, you are speaking with the hotel. Who are you and what is it about?', 0.2, '"Who are you?" is too direct. Use "May I ask who is calling?"', '"Who are you?" ตรงเกินไป ควรใช้ "May I ask who is calling?"'),
          o('Yes, hello, {hotel} here, speak please.', 0.4, 'You gave the name, but "speak please" is not natural English.', 'บอกชื่อโรงแรมแล้ว แต่ "speak please" ไม่เป็นธรรมชาติ'),
        ],
      },
      {
        id: 'b2', type: 'listen', skill: 'listening', act: 'booking', guest: 'Oliver Grant', from: 'United Kingdom', phone: true,
        script: 'Hi, I would like to book a twin room from the fifteenth to the eighteenth of May. There will be two adults and one child. My surname is Grant. G, R, A, N, T.',
        fields: [
          { label: 'Surname', answer: 'grant' },
          { label: 'Room', options: ['Single', 'Double', 'Twin'], answer: 'Twin' },
          { label: 'Arrival', options: ['5 May', '15 May', '50 May'], answer: '15 May' },
          { label: 'Guests', options: ['2 adults', '2 adults, 1 child', '1 adult, 2 children'], answer: '2 adults, 1 child' },
        ],
        why: 'Listen for the stress: fifTEENth (15th) but FIFtieth (50th).', th: 'สังเกตเสียงหนัก fifTEENth (15) ต่างจาก FIFtieth (50)',
      },
      {
        id: 'b3', type: 'gap', skill: 'vocabulary', act: 'booking', guest: 'Mei Lin Tan', from: 'Singapore', phone: true,
        line: 'My sister and I would like to share, but we need two separate beds.',
        before: 'Certainly. I can offer you a', after: 'room with two separate beds.',
        accept: ['twin'], hint: 't _ _ n',
        why: 'A twin room has two single beds. A double room has one large bed.', th: 'twin คือสองเตียงแยก ส่วน double คือเตียงใหญ่เตียงเดียว',
      },
      {
        id: 'b4', type: 'choice', skill: 'grammar', act: 'booking', guest: 'Lucas Andrade', from: 'Brazil', phone: true,
        line: 'Do you have a room for Saturday the fourteenth?',
        options: [
          o("I'm afraid we are fully booked on Saturday, but we have a room on Sunday. Would that suit you?", 1, 'Polite bad news plus an alternative keeps the booking alive.', 'แจ้งข่าวร้ายอย่างสุภาพพร้อมเสนอทางเลือก'),
          o('I am sorry, Saturday is full booking, but Sunday we are have a room. Is it suit you?', 0.4, 'Say "fully booked", "we have" and "Does it suit you?"', 'ต้องใช้ "fully booked", "we have" และ "Does it suit you?"'),
          o("No, we haven't got anything on that date. You should have called us much earlier.", 0, 'It blames the caller and offers no alternative.', 'ตำหนิผู้โทรและไม่เสนอทางเลือก'),
        ],
      },
      {
        id: 'b5', type: 'choice', skill: 'grammar', act: 'booking', guest: 'Priya Nair', from: 'India', phone: true,
        line: 'Could you check whether my airport transfer is confirmed?',
        options: [
          o('Certainly. Could you hold the line while I check, please?', 1, '"Could you hold the line" is the polite telephone phrase.', '"Could you hold the line" เป็นสำนวนโทรศัพท์ที่สุภาพ'),
          o('Certainly. Can you wait the phone while I am check, please?', 0.4, 'Say "hold the line" and "while I check".', 'ต้องใช้ "hold the line" และ "while I check"'),
          o("Just a second. I don't really know, but I think that it is probably fine.", 0.1, 'Guessing is risky. Check first, then answer.', 'ไม่ควรเดา ต้องตรวจสอบก่อนตอบ'),
        ],
      },
    ],
  },
  {
    id: 'rooms',
    title: 'Rooms and housekeeping',
    th: 'ห้องพักและงานแม่บ้าน',
    goal: 'Name room items and respond to room requests.',
    phrase: 'I will have that sent up right away.',
    vocab: [
      ['blanket', 'ผ้าห่ม'],
      ['pillowcase', 'ปลอกหมอน'],
      ['toiletries', 'ของใช้ในห้องน้ำ'],
      ['wardrobe', 'ตู้เสื้อผ้า'],
      ['tap', 'ก๊อกน้ำ'],
      ['make up the room', 'ทำความสะอาดห้อง'],
    ],
    situations: [
      {
        id: 'r1', type: 'match', skill: 'vocabulary', act: 'room', guest: 'Training request', from: 'Housekeeping team',
        line: 'New staff need help. Match each room item to its use.',
        pairs: [['towel', 'You dry your body with it'], ['iron', 'You press clothes with it'], ['safe', 'You lock valuables in it'], ['kettle', 'You boil water in it'], ['hanger', 'You hang a shirt on it']],
        why: 'These items are requested most often by guests.', th: 'เป็นของใช้ที่แขกถามหาบ่อย',
      },
      {
        id: 'r2', type: 'choice', skill: 'politeness', act: 'room', guest: 'Room 204', from: 'Housekeeping round',
        line: 'You knock on the door of room 204. The guest may be inside. What do you say?',
        options: [
          o('Housekeeping. May I come in to make up your room?', 1, 'Announce yourself, then ask permission.', 'แจ้งว่าเป็นใคร แล้วขออนุญาต'),
          o('Housekeeping. I come in now to make up the room, yes?', 0.4, 'You announced yourself, but use "May I come in?"', 'แจ้งตัวแล้ว แต่ควรใช้ "May I come in?"'),
          o("Hello, is anybody there? I'm opening the door because I have to clean quickly.", 0.1, 'Never enter before the guest agrees.', 'ห้ามเข้าก่อนแขกอนุญาต'),
        ],
      },
      {
        id: 'r3', type: 'gap', skill: 'vocabulary', act: 'room', guest: 'Ingrid Solberg', from: 'Norway',
        line: 'I was cold in bed last night. Could I have something warm?',
        before: 'Of course. I will send an extra', after: 'for your bed right away.',
        accept: ['blanket', 'duvet', 'quilt'], hint: 'b _ _ _ _ _ t',
        why: 'A blanket keeps you warm in bed. "Duvet" and "quilt" are also correct.', th: 'blanket คือผ้าห่ม จะใช้ duvet หรือ quilt ก็ได้',
      },
      {
        id: 'r4', type: 'listen', skill: 'listening', act: 'room', guest: 'Hassan Karim', from: 'United Arab Emirates', phone: true,
        script: 'Hello, this is room three one six. Could you bring two more pillows and some bottled water, please? We are going out now, so please come after half past five.',
        fields: [
          { label: 'Room', options: ['306', '316', '360'], answer: '316' },
          { label: 'Items', options: ['2 pillows and water', '2 towels and water', '2 pillows and tea'], answer: '2 pillows and water' },
          { label: 'Time', options: ['After 4:30', 'After 5:15', 'After 5:30'], answer: 'After 5:30' },
        ],
        why: '"Half past five" is 5:30. Room numbers are often read one digit at a time.', th: '"Half past five" คือ 5:30 และเลขห้องมักอ่านทีละตัว',
      },
      {
        id: 'r5', type: 'choice', skill: 'grammar', act: 'repair', guest: 'Tom Bradley', from: 'Australia',
        line: 'There is no hot water in my shower.',
        options: [
          o("I'm sorry about that. I'll send someone to fix it right away.", 1, '"I\'ll send" makes a promise at the moment of speaking.', '"I\'ll send" ใช้ให้คำมั่นขณะพูด'),
          o("I'm sorry about that. I sending someone for fix it right away.", 0.4, 'Use "I\'ll send someone TO fix it".', 'ต้องใช้ "I\'ll send someone to fix it"'),
          o("That's strange. Everybody else has hot water, so are you using it correctly?", 0, 'Do not question the guest. Apologise and act.', 'อย่าตั้งข้อสงสัยกับแขก ให้ขอโทษและแก้ไข'),
        ],
      },
    ],
  },
  {
    id: 'dining',
    title: 'Restaurant service',
    th: 'การบริการร้านอาหาร',
    goal: 'Seat guests, take orders and handle food needs.',
    phrase: 'Are you ready to order?',
    vocab: [
      ['starter', 'อาหารเรียกน้ำย่อย'],
      ['main course', 'อาหารจานหลัก'],
      ['allergic to', 'แพ้ (อาหาร)'],
      ['well done', 'สุกมาก'],
      ['vegetarian', 'มังสวิรัติ'],
      ['bill', 'ใบเรียกเก็บเงิน'],
    ],
    situations: [
      {
        id: 'd1', type: 'choice', skill: 'politeness', act: 'dining', guest: 'Emma Novak', from: 'Czechia',
        line: 'Hello. We do not have a booking.',
        options: [
          o("Good evening. That's no problem. A table for how many, please?", 1, 'Warm, reassuring and to the point.', 'อบอุ่น ให้ความมั่นใจ และตรงประเด็น'),
          o('Good evening. No booking is OK. How many people you are?', 0.4, 'Say "How many people are there?" or "For how many?"', 'ต้องใช้ "How many people are there?" หรือ "For how many?"'),
          o('You should really have booked, because we are very busy at this time. Sit there.', 0, 'It criticises the guest and ends with a command.', 'ตำหนิแขกและจบด้วยคำสั่ง'),
        ],
      },
      {
        id: 'd2', type: 'listen', skill: 'listening', act: 'dining', guest: 'Mark Sullivan', from: 'Ireland',
        script: 'I will start with the mushroom soup. For my main course, I would like the grilled fish with rice, not chips. And to drink, a glass of sparkling water with no ice, please.',
        fields: [
          { label: 'Starter', options: ['Chicken soup', 'Mushroom soup', 'Green salad'], answer: 'Mushroom soup' },
          { label: 'Main course', options: ['Grilled fish, rice', 'Grilled fish, chips', 'Fried rice'], answer: 'Grilled fish, rice' },
          { label: 'Drink', options: ['Still water', 'Sparkling water, ice', 'Sparkling water, no ice'], answer: 'Sparkling water, no ice' },
        ],
        why: 'Repeat the order to the guest, especially words such as "not" and "no".', th: 'ทวนรายการกับแขก โดยเฉพาะคำปฏิเสธ not และ no',
      },
      {
        id: 'd3', type: 'choice', skill: 'vocabulary', act: 'dining', guest: 'Chloe Martin', from: 'Belgium',
        line: 'I am allergic to peanuts. Is the green curry safe for me?',
        options: [
          o('Let me check the ingredients with the chef before you order.', 1, 'Allergies are serious. Check before you answer.', 'การแพ้อาหารอันตราย ต้องตรวจสอบก่อนตอบ'),
          o("I think it's safe, because most of our guests enjoy the green curry.", 0, 'Other guests enjoying it does not make it safe.', 'แขกคนอื่นชอบ ไม่ได้แปลว่าปลอดภัย'),
          o('I will tell the chef to make the taste not spicy for you.', 0.1, '"Allergic" is about a dangerous reaction, not spice.', 'allergic คือการแพ้ ไม่เกี่ยวกับความเผ็ด'),
        ],
      },
      {
        id: 'd4', type: 'gap', skill: 'grammar', act: 'dining', guest: 'Peter Johansson', from: 'Sweden',
        line: 'I would like the steak, please.',
        before: 'Certainly. How would you like your steak', after: ': rare, medium or well done?',
        accept: ['cooked', 'done', 'prepared'], hint: 'c _ _ _ _ d',
        why: '"Would like something + past participle": how would you like it cooked?', th: 'โครงสร้าง would like + กรรม + V3 เช่น like it cooked',
      },
      {
        id: 'd5', type: 'order', skill: 'politeness', act: 'dining', guest: 'Yuna Park', from: 'South Korea',
        line: 'We would like to have dinner here tonight.',
        prompt: 'Put the restaurant phrases in the right order.',
        items: ['Let me show you to your table.', 'Here is the menu. Would you like a drink first?', 'Are you ready to order?', 'How is everything with your meal?', 'Here is your bill. Thank you for dining with us.'],
        why: 'Seat, offer, take the order, check back, then present the bill.', th: 'พาไปโต๊ะ ให้เมนู รับออร์เดอร์ ถามความพอใจ แล้วจึงส่งบิล',
      },
    ],
  },
  {
    id: 'concierge',
    title: 'Directions and concierge',
    th: 'การบอกทางและให้ข้อมูล',
    goal: 'Give directions and recommend places.',
    phrase: 'Go straight and take the first left.',
    vocab: [
      ['go straight', 'ตรงไป'],
      ['next to', 'ติดกับ'],
      ['opposite', 'ตรงข้าม'],
      ['on the corner', 'ตรงหัวมุม'],
      ['recommend', 'แนะนำ'],
      ['sightseeing', 'การเที่ยวชม'],
    ],
    situations: [
      {
        id: 'g1', type: 'choice', map: true, skill: 'vocabulary', act: 'concierge', guest: 'Maria Costa', from: 'Portugal',
        line: 'Excuse me, how do I get to the pharmacy?',
        options: [
          o("Go straight along Palm Road and take the first left. It's next to the bank.", 1, 'The first left is Lotus Street, and the pharmacy is beside the bank.', 'เลี้ยวซ้ายแรกคือ Lotus Street ร้านยาอยู่ติดธนาคาร'),
          o("Go straight along Palm Road and take the second left. It's next to the bank.", 0.2, 'The second left is Temple Street. Check the map again.', 'ซ้ายที่สองคือ Temple Street ลองดูแผนที่อีกครั้ง'),
          o("Go straight along Palm Road and take the first right. It's opposite the market.", 0, 'The first right leads to the market, not the pharmacy.', 'ขวาแรกไปตลาด ไม่ใช่ร้านยา'),
        ],
      },
      {
        id: 'g2', type: 'choice', map: true, skill: 'grammar', act: 'concierge', guest: 'Ivan Petrov', from: 'Bulgaria',
        line: 'Could you tell me the way to the museum?',
        options: [
          o('Take the second left onto Temple Street. The museum is on your right.', 1, 'Correct route, with "on your right".', 'เส้นทางถูก และใช้ "on your right" ถูกต้อง'),
          o('Take second left to Temple Street. The museum is in your right.', 0.5, 'The route is right, but say "the second left" and "on your right".', 'เส้นทางถูก แต่ต้องใช้ "the second left" และ "on your right"'),
          o('Take the second right onto Temple Street. The museum is on your left.', 0, 'The second right leads to the clinic.', 'ขวาที่สองจะไปคลินิก'),
        ],
      },
      {
        id: 'g3', type: 'gap', map: true, skill: 'vocabulary', act: 'concierge', guest: 'Nadia Haddad', from: 'Jordan',
        line: 'Where exactly is the market?',
        before: 'It is on Lotus Street, directly across from the post office. In one word, it is', after: 'the post office.',
        accept: ['opposite', 'facing'], hint: 'o _ _ _ _ _ _ e',
        why: '"Opposite" means across from. Do not say "opposite of" for places.', th: 'opposite แปลว่าตรงข้าม ไม่ต้องใช้ of กับสถานที่',
      },
      {
        id: 'g4', type: 'choice', skill: 'politeness', act: 'concierge', guest: 'Daniel Kim', from: 'United States',
        line: 'We have one free evening. What should we do?',
        options: [
          o("I'd recommend the night market. Would you like me to mark it on the map?", 1, 'A clear suggestion plus an offer of help.', 'แนะนำชัดเจนพร้อมเสนอช่วยเหลือ'),
          o('You must go to the night market. All tourists must see it, so go there.', 0.4, '"Must" is too strong. Use "I\'d recommend" or "You could".', '"must" แรงเกินไป ใช้ "I\'d recommend" หรือ "You could"'),
          o("There are many places in town. It's all on the internet if you look for it.", 0.1, 'Not helpful. A concierge gives a recommendation.', 'ไม่ช่วยแขก พนักงานควรให้คำแนะนำ'),
        ],
      },
      {
        id: 'g5', type: 'listen', skill: 'listening', act: 'concierge', guest: 'Helen Moore', from: 'New Zealand', phone: true,
        script: 'I need a taxi to the airport tomorrow morning. My flight leaves at nine forty, so I would like to leave the hotel at a quarter past six. There are four of us with five suitcases.',
        fields: [
          { label: 'Pick up time', options: ['5:45', '6:15', '6:45'], answer: '6:15' },
          { label: 'Passengers', options: ['4', '5', '9'], answer: '4' },
          { label: 'Suitcases', options: ['4', '5', '6'], answer: '5' },
        ],
        why: '"A quarter past six" is 6:15. Do not confuse the flight with the pick up.', th: '"A quarter past six" คือ 6:15 อย่าสับสนกับเวลาเครื่องบิน',
      },
    ],
  },
  {
    id: 'complaints',
    title: 'Handling complaints',
    th: 'การรับมือข้อร้องเรียน',
    goal: 'Listen, apologise, solve the problem and follow up.',
    phrase: "I'm terribly sorry for the inconvenience.",
    vocab: [
      ['inconvenience', 'ความไม่สะดวก'],
      ['apologise', 'ขอโทษ'],
      ['out of order', 'ใช้งานไม่ได้'],
      ['noisy', 'เสียงดัง'],
      ['technician', 'ช่างเทคนิค'],
      ['compensate', 'ชดเชย'],
    ],
    situations: [
      {
        id: 'p1', type: 'order', skill: 'politeness', act: 'complaint', guest: 'Robert Hughes', from: 'United Kingdom',
        line: 'I am very unhappy with my room!',
        prompt: 'Put the complaint steps in the right order.',
        items: ['Could you tell me what happened?', "I'm terribly sorry about that.", "I'll move you to a better room now.", "I'll call you this evening to make sure all is well."],
        why: 'Listen, apologise, solve, then follow up.', th: 'รับฟัง ขอโทษ แก้ปัญหา แล้วติดตามผล',
      },
      {
        id: 'p2', type: 'choice', skill: 'politeness', act: 'repair', guest: 'Amira Saleh', from: 'Egypt',
        line: "Excuse me, the air conditioner in my room isn't working.",
        options: [
          o("I'm terribly sorry for the inconvenience. I'll send a technician right away.", 1, 'A sincere apology followed by immediate action.', 'ขอโทษอย่างจริงใจและลงมือทันที'),
          o("OK, I understand it. Wait in the room and maybe a person will come.", 0.3, 'No apology, and "maybe" does not reassure the guest.', 'ไม่มีคำขอโทษ และ "maybe" ไม่สร้างความมั่นใจ'),
          o("It was working this morning when we checked it, so that can't be our problem.", 0, 'Never deny the problem or blame the guest.', 'อย่าปฏิเสธปัญหาหรือโทษแขก'),
        ],
      },
      {
        id: 'p3', type: 'choice', skill: 'grammar', act: 'complaint', guest: 'Julia Weber', from: 'Austria',
        line: 'The people next door were so noisy that I could not sleep.',
        options: [
          o('I do apologise. I can move you to a quieter room on the top floor.', 1, '"Do apologise" adds emphasis, and "quieter" is the correct comparative.', '"do apologise" เน้นความจริงใจ และ "quieter" เป็นขั้นกว่าที่ถูกต้อง'),
          o('I am apologise. I can move you to a more quiet room in the top floor.', 0.4, 'Say "I apologise", "quieter" and "on the top floor".', 'ต้องใช้ "I apologise", "quieter" และ "on the top floor"'),
          o('I understand, but we cannot control other guests. Earplugs are sold outside.', 0.1, 'Good grammar, but it offers no real solution.', 'ไวยากรณ์ดี แต่ไม่ได้แก้ปัญหา'),
        ],
      },
      {
        id: 'p4', type: 'gap', skill: 'grammar', act: 'complaint', guest: 'Carlos Mendez', from: 'Spain',
        line: 'I have been waiting for my luggage for forty minutes.',
        before: 'I apologise', after: 'the delay. Your luggage is on its way now.',
        accept: ['for'], hint: 'f _ r',
        why: 'Apologise FOR something, apologise TO someone.', th: 'apologise for + เรื่อง ส่วน apologise to + คน',
      },
      {
        id: 'p5', type: 'listen', skill: 'listening', act: 'repair', guest: 'Fiona Clarke', from: 'Scotland', phone: true,
        script: 'This is Fiona Clarke in room five oh two. The television is out of order, and the bathroom light keeps flashing. I have a video meeting at eight, so could someone come before half past seven?',
        fields: [
          { label: 'Room', options: ['502', '512', '520'], answer: '502' },
          { label: 'Problems', options: ['TV and bathroom light', 'TV and bedroom light', 'Tap and bathroom light'], answer: 'TV and bathroom light' },
          { label: 'Deadline', options: ['7:30', '8:00', '8:30'], answer: '7:30' },
        ],
        why: '"Five oh two" is 502. "Out of order" means not working.', th: '"Five oh two" คือ 502 และ "out of order" คือใช้งานไม่ได้',
      },
    ],
  },
  {
    id: 'checkout',
    title: 'Billing and check-out',
    th: 'การคิดเงินและเช็กเอาต์',
    goal: 'Explain the bill, take payment and say goodbye.',
    phrase: 'How would you like to pay?',
    vocab: [
      ['receipt', 'ใบเสร็จรับเงิน'],
      ['charge', 'ค่าใช้จ่าย'],
      ['minibar', 'มินิบาร์'],
      ['refund', 'คืนเงิน'],
      ['late check-out', 'เช็กเอาต์ล่าช้า'],
      ['feedback', 'ความคิดเห็น'],
    ],
    situations: [
      {
        id: 'o1', type: 'choice', skill: 'politeness', act: 'billing', guest: 'Laura Bianchi', from: 'Italy',
        line: 'I would like to check out, please. Room 108.',
        options: [
          o('Certainly. How was your stay with us?', 1, 'It confirms the request and invites feedback.', 'ตอบรับและชวนให้แขกแสดงความคิดเห็น'),
          o('Yes. Are your stay good or not good?', 0.4, 'Say "How was your stay?"', 'ต้องใช้ "How was your stay?"'),
          o('Room 108. First give me back the key, and then you can pay the bill over there.', 0.2, 'Use polite requests such as "May I have your key card?"', 'ใช้ประโยคขอร้อง เช่น "May I have your key card?"'),
        ],
      },
      {
        id: 'o2', type: 'choice', skill: 'grammar', act: 'billing', guest: 'Ahmed Rashid', from: 'Qatar',
        line: 'There is a minibar charge here, but I did not take anything.',
        options: [
          o("I'm sorry about that. I'll remove the charge and print a new bill.", 1, 'Apologise, correct it and confirm the next step.', 'ขอโทษ แก้ไข และบอกขั้นตอนถัดไป'),
          o("I'm sorry about that. I will removing the charge and print the new bill.", 0.4, 'After "will", use the base verb: "will remove".', 'หลัง will ใช้กริยาช่องหนึ่ง "will remove"'),
          o('Our system shows two drinks, so somebody in your room must have taken them.', 0, 'Do not accuse the guest.', 'อย่ากล่าวหาแขก'),
        ],
      },
      {
        id: 'o3', type: 'listen', skill: 'listening', act: 'billing', guest: 'Night auditor', from: 'Accounts office', phone: true,
        script: 'Here are the details for room two one nine. Three nights at one thousand two hundred and fifty baht per night, plus three hundred and thirty baht for laundry. The guest is paying by credit card.',
        fields: [
          { label: 'Room', options: ['209', '219', '290'], answer: '219' },
          { label: 'Rate per night', options: ['1,215 baht', '1,250 baht', '2,150 baht'], answer: '1,250 baht' },
          { label: 'Laundry', options: ['313 baht', '330 baht', '333 baht'], answer: '330 baht' },
          { label: 'Payment', options: ['Cash', 'Credit card', 'Bank transfer'], answer: 'Credit card' },
        ],
        why: 'Thirty (30) is stressed on the first syllable, thirteen (13) on the second.', th: 'THIRty (30) เน้นพยางค์แรก ส่วน thirTEEN (13) เน้นพยางค์หลัง',
      },
      {
        id: 'o4', type: 'gap', skill: 'vocabulary', act: 'billing', guest: 'Hannah Becker', from: 'Switzerland',
        line: 'I have paid. My company needs proof of the payment.',
        before: 'Of course. Here is your', after: ', which shows the amount you have paid.',
        accept: ['receipt'], hint: 'r _ _ _ _ _ t',
        why: 'You pay a bill, and then you get a receipt. The "p" is silent.', th: 'จ่าย bill แล้วจึงได้ receipt และตัว p ไม่ออกเสียง',
      },
      {
        id: 'o5', type: 'choice', skill: 'politeness', act: 'vip', guest: 'Victoria Lang', from: 'Travel magazine', vip: true,
        line: 'I write hotel reviews. My flight is late. Could I keep my room until four?',
        options: [
          o("I'd be delighted to arrange a late check-out until four at no extra charge.", 1, 'Warm, formal and specific: ideal for an important guest.', 'อบอุ่น เป็นทางการ และชัดเจน'),
          o('No problem! You can stay how long you want, four or five, whatever is OK.', 0.4, 'Friendly, but too casual and not specific. Say "as long as you want".', 'เป็นมิตรแต่ไม่เป็นทางการและไม่ชัดเจน'),
          o('The rule says twelve for everyone, but for a good review we can think about it.', 0, 'Never ask for something in return for a good review.', 'ห้ามขอรีวิวดีเป็นข้อแลกเปลี่ยน'),
        ],
      },
    ],
  },
];

export const SITUATIONS = Object.fromEntries(LESSONS.flatMap((l) => l.situations.map((s) => [s.id, { ...s, lesson: l.id }])));
export const SKILLS = ['vocabulary', 'grammar', 'politeness', 'listening'];
