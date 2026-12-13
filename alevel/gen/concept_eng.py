# -*- coding: utf-8 -*-
"""ชุดดัดแปลงภาษาอังกฤษ (แนว A-Level: conversation / reading / text completion / organization) ตัวเลือก 4 ข้อ"""
from concept_common import *

def D(*lines):
    return '<p>' + '<br>'.join(lines) + '</p>'

C1 = D('<b>Nina:</b> Hi Tom, are you coming to the science fair on Saturday?',
       '<b>Tom:</b> I wish I could, but ___(1)___ .',
       '<b>Nina:</b> Oh no. What happened?',
       '<b>Tom:</b> I sprained my ankle at football practice.',
       '<b>Nina:</b> ___(2)___ . Get well soon!')
C2 = D('<b>Clerk:</b> Good afternoon. How can I help you?',
       '<b>Customer:</b> I bought this jacket yesterday, but it\'s too small.',
       '<b>Clerk:</b> ___(3)___ ?',
       '<b>Customer:</b> Yes, here it is.',
       '<b>Clerk:</b> Thank you. Would you like a refund or ___(4)___ ?',
       '<b>Customer:</b> A larger size, please.')
AD = ('<p><b>GREEN CITY BIKE SHARE</b><br>Ride anywhere in the city for only 30 baht per hour!<br>'
      '• Download the GreenBike app and scan the QR code on any bike.<br>'
      '• First 15 minutes FREE for new members.<br>'
      '• Return bikes to any GreenBike station; a 100-baht fee applies if a bike is left outside a station.<br>'
      '• Helmets are available at all stations. Riders under 15 must be accompanied by an adult.</p>')
NEWS = ('<p>A team of marine biologists has reported that coral reefs off the coast of Trang are showing signs of recovery '
        'after a three-year ban on tourist boats. Researchers counted nearly twice as many young corals as they did before the ban. '
        'However, they warn that rising sea temperatures remain a serious threat. "Closing the area helped, but it cannot protect the reef '
        'from a warming ocean," said the lead researcher. The team recommends that the ban continue and that local fishermen be trained to monitor the reef.</p>')
REV = ('<p>I had high hopes for <i>Midnight Garden</i>, the new café on Rama IV Road, and in some ways it did not disappoint. '
       'The interior is stunning, with hanging plants and soft lighting that make it perfect for photos. Unfortunately, the food did not match the décor. '
       'My pasta arrived lukewarm, and the coffee, at 140 baht a cup, tasted no better than what you get at a convenience store. '
       'Come for the atmosphere, but eat before you go.</p>')
TC = ('<p>Sleep is not simply a time when the body shuts down. ___(A)___, it is an active period in which the brain sorts and stores memories. '
      'Students who sleep well after studying often remember more ___(B)___ those who stay up late cramming. '
      'Scientists therefore suggest that a regular sleep schedule is ___(C)___ important as the hours spent reviewing.</p>')
ORG = ('<p>Put sentences (A)–(D) in the most logical order to form a paragraph.<br>'
       '(A) First, it reduces the amount of plastic waste that ends up in the ocean.<br>'
       '(B) Using a reusable water bottle has several benefits.<br>'
       '(C) Finally, many shops now give discounts to customers who bring their own bottles.<br>'
       '(D) Second, it saves money because you do not need to buy bottled water every day.</p>')

E69 = [
 ('Choose the best expression for blank (1).', "I'm afraid I can't make it", ["I'm looking forward to it", "I'll be there early", "that sounds like fun"],
  'คำว่า "I wish I could, but…" ต้องตามด้วยเหตุผลที่ไปไม่ได้', ['ประโยคถัดไป Nina ถามว่าเกิดอะไรขึ้น แสดงว่า Tom ปฏิเสธ', 'can\'t make it = ไปไม่ได้'], C1),
 ('Choose the best expression for blank (2).', "I'm sorry to hear that", ["Congratulations", "That's great news", "Never mind, it's my fault"],
  'การตอบรับข่าวร้ายของอีกฝ่าย', ['Tom ข้อเท้าแพลง จึงแสดงความเห็นใจด้วย I\'m sorry to hear that'], C1),
 ('Choose the best expression for blank (3).', 'Do you have the receipt', ['Do you like the colour', 'Have you worn it before', 'How much did you want to pay'],
  'ดูคำตอบถัดไป "Yes, here it is."', ['ลูกค้ายื่นของให้ สิ่งที่ร้านขอตอนคืนสินค้าคือใบเสร็จ'], C2),
 ('Choose the best expression for blank (4).', 'an exchange', ['a discount', 'a receipt', 'a gift card'],
  'ดูคำตอบ "A larger size, please."', ['ลูกค้าต้องการเปลี่ยนไซซ์ จึงเป็น exchange (เปลี่ยนสินค้า)'], C2),
 ('According to the advertisement, how much does a new member pay for a 75-minute ride?', '30 baht',
  ['0 baht', '45 baht', '60 baht'],
  'อ่านเงื่อนไขราคาให้ครบ', ['15 นาทีแรกฟรี เหลือ 60 นาที', 'คิดชั่วโมงละ 30 บาท จะได้ 30 บาท'], AD),
 ('Which of the following is TRUE according to the advertisement?', 'A 12-year-old may ride if an adult goes with them.',
  ['Riders must bring their own helmets.', 'Bikes must be returned to the station where they were rented.', 'Leaving a bike outside a station is free.'],
  'ตรวจทีละตัวเลือกเทียบกับประกาศ', ['Riders under 15 must be accompanied by an adult ตรงกับตัวเลือกที่ถูก', 'หมวกมีให้ที่สถานี คืนได้ทุกสถานี และจอดนอกสถานีเสีย 100 บาท'], AD),
 ('What is the main idea of the news report?', 'Coral reefs in Trang are recovering after a boat ban, but warming seas are still a threat.',
  ['Tourists are no longer allowed to visit Trang.', 'Fishermen have damaged the coral reefs.', 'Sea temperatures in Trang are decreasing.'],
  'main idea ต้องครอบคลุมทั้งข่าว', ['ข่าวมีทั้งผลดีของการห้ามเรือและคำเตือนเรื่องอุณหภูมิน้ำ'], NEWS),
 ('The word "monitor" in the last sentence is closest in meaning to ___ .', 'watch and check regularly', ['build', 'sell', 'clean completely'],
  'เดาความหมายจากบริบท', ['ชาวประมงถูกฝึกให้ "monitor the reef" คือเฝ้าติดตามดูแนวปะการัง'], NEWS),
 ('What can be inferred from the lead researcher\'s statement?', 'The ban alone is not enough to save the reef.',
  ['The ban should be cancelled.', 'The reef has fully recovered.', 'Tourist boats cause ocean warming.'],
  'inference ต้องมีหลักฐานจากข้อความ', ['"it cannot protect the reef from a warming ocean" แปลว่าการปิดพื้นที่อย่างเดียวไม่พอ'], NEWS),
 ('What is the writer\'s overall opinion of the café?', 'It looks beautiful, but the food and coffee are disappointing.',
  ['It is the best place in town for dinner.', 'It is cheap and delicious.', 'It is too dark to take photos.'],
  'review มักมีทั้งข้อดีและข้อเสีย ดูคำเชื่อม Unfortunately', ['ชมการตกแต่ง แต่ติอาหารอุ่นไม่ร้อนและกาแฟแพงไม่อร่อย'], REV),
 ('What does the writer suggest in the last sentence?', 'Visit the café for its atmosphere, not for a meal.',
  ['Order the pasta.', 'Avoid the café completely.', 'Buy coffee at a convenience store instead of eating.'],
  'ตีความประโยค "eat before you go"', ['ให้มาเพราะบรรยากาศ แต่กินข้าวมาก่อน แปลว่าไม่แนะนำอาหาร'], REV),
 ('Choose the best word for blank (A).', 'Instead', ['Similarly', 'For example', 'As a result'],
  'คำเชื่อมแสดงความขัดแย้ง', ['ประโยคแรกบอกว่าการนอนไม่ใช่การหยุดทำงาน ประโยคต่อมาเสนอความจริงที่ตรงข้าม จึงใช้ Instead'], TC),
 ('Choose the best word for blank (B).', 'than', ['as', 'from', 'to'],
  'โครงสร้างเปรียบเทียบขั้นกว่า', ['more … than …'], TC),
 ('Choose the best word for blank (C).', 'as', ['so', 'more', 'too'],
  'โครงสร้าง as … as', ['as important as = สำคัญพอ ๆ กับ'], TC),
 ('Which is the most logical order of the sentences?', 'B – A – D – C', ['A – B – C – D', 'B – D – A – C', 'C – A – D – B'],
  'หา topic sentence ก่อน แล้วตาม signal words', ['(B) เป็นประโยคใจความ', 'First (A), Second (D), Finally (C)'], ORG),
 ('Choose the sentence that is grammatically correct.', 'If I had more time, I would learn to play the guitar.',
  ['If I have more time, I would learn to play the guitar.', 'If I had more time, I will learn to play the guitar.', 'If I would have more time, I learn to play the guitar.'],
  'Conditional type 2: If + past simple, would + V1', ['สมมติสิ่งที่ไม่จริงในปัจจุบัน']),
 ('"Please keep your voice down. The baby is sleeping." The speaker wants the listener to ___ .', 'speak quietly',
  ['wake the baby up', 'sing a song', 'leave the room immediately'],
  'idiom keep one\'s voice down', ['= พูดเบา ๆ']),
 ('Choose the best response: "Would you mind closing the window?"', "Not at all. I'll do it now.",
  ['Yes, I close it.', 'No, I mind it very much, thank you.', 'Of course I mind.'],
  'Would you mind…? ตอบรับด้วย "Not at all"', ['mind = รังเกียจ ตอบว่าไม่รังเกียจเท่ากับยินดีทำให้']),
]

C3 = D('<b>Ploy:</b> Excuse me, could you tell me how to get to the National Museum?',
       '<b>Man:</b> ___(1)___ . Go straight for two blocks and turn left. It\'s next to the park.',
       '<b>Ploy:</b> Is it far from here?',
       '<b>Man:</b> Not really. ___(2)___ .',
       '<b>Ploy:</b> Great, thanks a lot!')
C4 = D('<b>Ken:</b> I\'m thinking of joining the school band.',
       '<b>Amy:</b> ___(3)___ ! You play the drums really well.',
       '<b>Ken:</b> Thanks, but I\'m worried it will take too much time from studying.',
       '<b>Amy:</b> ___(4)___ . The band only practises on Friday afternoons.')
NOTICE = ('<p><b>NOTICE TO ALL STUDENTS</b><br>The school library will be closed from 10 to 14 March for floor repairs. '
          'Students may return books to the box outside the main office during this period. No late fees will be charged for books due during the closure. '
          'The library will reopen on 17 March with extended hours, 7.30 a.m. – 6.00 p.m., until the end of the exam period.</p>')
ART = ('<p>Many people believe that multitasking makes them more productive. Research, however, suggests the opposite. '
       'When we switch between tasks, the brain needs time to refocus, and these small delays add up. A study at Stanford University found that heavy media multitaskers '
       'performed worse on attention tests than people who usually focus on one thing at a time. Experts recommend "single-tasking": '
       'turning off notifications and working on one task for a set period, such as 25 minutes, before taking a short break.</p>')
TC2 = ('<p>Thailand is one of the world\'s largest exporters of rice. ___(A)___, many Thai farmers still earn low incomes. '
       'One reason is that they often sell their crops to middlemen ___(B)___ set the prices. '
       'Farmers\' cooperatives may help farmers ___(C)___ a fairer share of the profit.</p>')
ORG2 = ('<p>Put sentences (A)–(D) in the most logical order to form a paragraph.<br>'
        '(A) Then, add the noodles and stir for two minutes.<br>'
        '(B) Making pad thai at home is easier than you might think.<br>'
        '(C) Start by frying garlic and tofu in a hot pan.<br>'
        '(D) Serve immediately with lime and crushed peanuts.</p>')

E68 = [
 ('Choose the best expression for blank (1).', 'Sure', ['No, thank you', "I'm not sure, sorry", 'You\'re welcome'],
  'ดูว่าผู้พูดให้ทางต่อ', ['ชายคนนั้นบอกทางทันที จึงตอบรับด้วย Sure'], C3),
 ('Choose the best expression for blank (2).', "It's about a five-minute walk", ['It costs 200 baht', "It's closed on Mondays", 'I have never been there'],
  'Is it far? ถามระยะทาง', ['Not really ต้องตามด้วยระยะที่ใกล้'], C3),
 ('Choose the best expression for blank (3).', "That's a great idea", ["That's a pity", 'I disagree', 'What a shame'],
  'ประโยคหลังชมว่าตีกลองเก่ง แสดงว่าสนับสนุน', ['great idea เข้ากับการเชียร์'], C4),
 ('Choose the best expression for blank (4).', "Don't worry", ['You should quit school', "I'm afraid so", 'Exactly'],
  'Amy ปลอบว่าไม่เสียเวลามาก', ['ประโยคตามมาบอกว่าซ้อมแค่วันศุกร์บ่าย'], C4),
 ('What should a student do with a library book during 10–14 March?', 'Put it in the box outside the main office.',
  ['Keep it until the end of the exam period.', 'Pay a late fee at the office.', 'Return it to the library desk.'],
  'scan หาคำว่า return', ['Students may return books to the box outside the main office'], NOTICE),
 ('Which statement is TRUE according to the notice?', 'The library will stay open later than usual after it reopens.',
  ['The library will close for two weeks.', 'Students will pay fines for late books.', 'The library will reopen on 14 March.'],
  'เทียบรายละเอียดกับประกาศ', ['reopen 17 March with extended hours', 'ปิด 10–14 March คือ 5 วัน ไม่ใช่สองสัปดาห์'], NOTICE),
 ('What is the purpose of the passage?', 'to explain why focusing on one task is better than multitasking',
  ['to advertise a new phone app', 'to describe life at Stanford University', 'to encourage people to take longer breaks'],
  'ดู topic sentence และข้อสรุป', ['เริ่มจากความเชื่อผิด ให้หลักฐานวิจัย แล้วแนะนำ single-tasking'], ART),
 ('The phrase "these small delays add up" means ___ .', 'the short time losses become large when combined',
  ['the brain works faster', 'people forget their tasks', 'the delays disappear quickly'],
  'add up = รวมกันแล้วมาก', ['ความล่าช้าเล็ก ๆ เมื่อรวมกันกลายเป็นเวลามาก'], ART),
 ('According to the passage, which action is recommended?', 'turning off notifications while working',
  ['checking messages every five minutes', 'doing three tasks at the same time', 'working for hours without a break'],
  'หาคำว่า recommend', ['Experts recommend… turning off notifications'], ART),
 ('Choose the best word for blank (A).', 'However', ['Therefore', 'For instance', 'In addition'],
  'ความขัดแย้ง: ส่งออกมากแต่รายได้น้อย', ['ใช้ However'], TC2),
 ('Choose the best word for blank (B).', 'who', ['which', 'whose', 'where'],
  'relative pronoun แทนคน', ['middlemen เป็นคน จึงใช้ who'], TC2),
 ('Choose the best word for blank (C).', 'get', ['getting', 'to getting', 'got'],
  'help + object + V1 (หรือ to V1)', ['help farmers get …'], TC2),
 ('Which is the most logical order of the sentences?', 'B – C – A – D', ['C – A – D – B', 'B – A – C – D', 'D – C – A – B'],
  'topic sentence แล้วตามลำดับขั้นตอน', ['(B) บอกหัวข้อ', 'Start by (C) Then (A) Serve (D)'], ORG2),
 ('Choose the sentence that is grammatically correct.', 'She has lived in Chiang Mai since 2020.',
  ['She lives in Chiang Mai since 2020.', 'She has lived in Chiang Mai for 2020.', 'She is living in Chiang Mai since 2020.'],
  'since + จุดเวลา ใช้ present perfect', ['has lived … since 2020']),
 ('"I\'m all ears." The speaker means that he is ___ .', 'ready to listen carefully', ['very tired', 'not interested', 'hearing badly'],
  'idiom all ears', ['= ตั้งใจฟังเต็มที่']),
 ('Choose the best response: "Thanks so much for helping me move!"', 'No problem. It was my pleasure.',
  ['Yes, you are.', "I'm sorry to hear that.", 'Same to you.'],
  'การตอบรับคำขอบคุณ', ['ตอบได้ทั้ง No problem และ My pleasure']),
]

def build(pid, seed, Q):
    p = Paper(pid, seed)
    for a in Q:
        text, cor, wr, idea, lines = a[:5]
        pas = a[5] if len(a) > 5 else None
        p.mc(text, cor, wr, idea, lines, passage=pas, nopt=4)
    p.save('ดัดแปลงแนวเดียวกับชุดต้นฉบับ (บทสนทนา อ่าน เติมคำ เรียงประโยค)')

build('69-eng', 6931, E69)
build('68-eng', 6831, E68)
