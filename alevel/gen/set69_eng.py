# -*- coding: utf-8 -*-
"""ภาษาอังกฤษ ชุดที่ 3: แต่งใหม่ข้อต่อข้อ อิงโครงสร้างข้อสอบ ทปอ. A-Level 2569 (80 ข้อ, 4 ตัวเลือก)"""
from concept_common import *
p = Paper('69-eng', 69503)
def D(sit, *lines): return '<p><i>Situation: ' + sit + '</i><br>' + '<br>'.join(lines) + '</p>'
def P(*xs): return ''.join('<p>' + x + '</p>' for x in xs)
def Q(n, cor, wr, idea, lines, pas, text=None):
    p.mc(text or f'Choose the best answer for blank ({n}).', cor, wr, idea, lines, frm=n, passage=pas, nopt=4)

# ---------- Part I: Short Conversations (1–12) ----------
C1 = D('At a hotel front desk', '<b>Guest:</b> Excuse me, I need to talk about my room.', '<b>Receptionist:</b> Certainly. What seems to be the problem?',
       '<b>Guest:</b> The air conditioner has been making a loud noise all night. ___(1)___ but I could hardly sleep.',
       '<b>Receptionist:</b> I do apologize. ___(2)___ but that is no excuse.', '<b>Guest:</b> I understand. Could I possibly change rooms?',
       '<b>Receptionist:</b> Of course. I will move you to a quieter room and make sure ___(3)___ We will also offer you breakfast free of charge.',
       '<b>Guest:</b> ___(4)___', '<b>Receptionist:</b> Thank you for letting us know.')
Q(1, "I don't usually complain,", ["The room is very cheap,", "I love this hotel's food,", "The weather is nice today,"], 'ประโยคที่ตามด้วย but แสดงความขัดแย้ง', ['"ปกติไม่ค่อยบ่น แต่คืนนี้นอนไม่หลับเลย" สมเหตุสมผลที่สุด'], C1)
Q(2, "We've had some maintenance problems this week,", ["Our hotel has the best rooms in town,", "You should have called us earlier,", "Air conditioners never break here,"], 'การขอโทษแล้วบอกเหตุผล ตามด้วย but that is no excuse', ['ให้เหตุผลว่ามีปัญหาการซ่อมบำรุง แต่ยอมรับว่าไม่ใช่ข้ออ้าง'], C1)
Q(3, 'the new room is checked before you move in.', ['your bill will be doubled.', 'you leave the hotel today.', 'the noise gets louder.'], 'สิ่งที่พนักงานจะทำเพื่อแก้ปัญหา', ['ตรวจห้องใหม่ก่อนย้าย เป็นการรับประกันว่าจะไม่เกิดปัญหาซ้ำ'], C1)
Q(4, 'That is very kind of you. Thank you.', ["I don't want breakfast at all.", 'I will never stay here again.', 'Breakfast is not my problem.'], 'ตอบรับข้อเสนอที่ดี', ['พนักงานตอบกลับว่า Thank you for letting us know แสดงว่าลูกค้าพอใจ'], C1)
C2 = D('At a school canteen', '<b>Nat:</b> Final exams are finally over!', '<b>Ben:</b> I know! What are you going to do during the break?',
       '<b>Nat:</b> I am going to volunteer at an animal shelter in Chiang Mai. ___(5)___', '<b>Ben:</b> I am going to take a short coding course online. I want to build my own app.',
       '<b>Nat:</b> Sounds great. ___(6)___', '<b>Ben:</b> Not yet, but I will search this weekend. ___(7)___',
       '<b>Nat:</b> Maybe I can help you test the app when I come back.', '<b>Ben:</b> That would be awesome! ___(8)___')
Q(5, 'How about you?', ['Where did you volunteer?', 'Have you been to the shelter?', 'Do you know where it is?'], 'ถามกลับเรื่องแผนของอีกฝ่าย', ['Ben ตอบแผนของตนเอง จึงต้องเป็นคำถามกลับ'], C2)
Q(6, 'Have you chosen a course yet?', ['I used to teach coding.', 'You should stop studying.', 'Is the shelter far from here?'], 'ดูคำตอบถัดไป "Not yet"', ['คำถามแบบ Yes-No เกี่ยวกับการเลือกคอร์ส'], C2)
Q(7, "I'll let you know which one I choose.", ['I have already finished the course.', "I don't like computers.", 'I will go to Chiang Mai with you.'], 'ต่อจากการบอกว่าจะหาคอร์สสุดสัปดาห์นี้', ['บอกว่าจะแจ้งให้ทราบ สอดคล้องกับสถานการณ์'], C2)
Q(8, "Let's keep in touch during the break.", ['I will delete the app soon.', 'The break has already ended.', 'Testing apps is not necessary.'], 'ปิดบทสนทนาอย่างเป็นมิตร', ['ทั้งคู่จะพบกันหลังปิดเทอม จึงชวนติดต่อกัน'], C2)
C3 = D('Two friends on the phone', '<b>Mint:</b> Joy, do you have a minute? I really need to talk.', '<b>Joy:</b> Of course, ___(9)___ What happened?',
       '<b>Mint:</b> First, my phone fell into the pool this morning, and I lost all my photos.', '<b>Joy:</b> Oh no!',
       '<b>Mint:</b> Then I went to the bank, but it was closed.', '<b>Joy:</b> Mint, ___(10)___ It is Sunday!',
       '<b>Mint:</b> Right. And ___(11)___ my bike got a flat tire on the way home.', '<b>Joy:</b> What a day! You know what they say, ___(12)___')
Q(9, "I'm all ears.", ["I'm up to my ears.", 'lend me your ear.', 'my ears are burning.'], 'สำนวนที่ใช้บอกว่าพร้อมฟัง', ["I'm all ears = ตั้งใจฟังเต็มที่", "up to my ears = งานล้นมือ"], C3)
Q(10, 'banks are closed today.', ['you are late again.', 'the bank opens at night.', 'you have a full day.'], 'เหตุผลที่ธนาคารปิด', ['Joy บอกว่าวันนี้วันอาทิตย์ ธนาคารจึงปิด'], C3)
Q(11, 'to make matters worse,', ['to put it another way,', 'to spell it out,', 'on the bright side,'], 'เล่าเรื่องร้ายเพิ่มขึ้นอีก', ['to make matters worse = ที่แย่ไปกว่านั้น'], C3)
Q(12, 'when it rains, it pours.', ['every cloud has a silver lining.', "it's raining cats and dogs.", 'save for a rainy day.'], 'สำนวนเรื่องเคราะห์ซ้ำกรรมซัด', ['When it rains, it pours = เรื่องร้ายมักมาพร้อมกัน'], C3)
# ---------- Part II: Long Conversation (13–20) ----------
L1 = D('A tour guide on the first day of a trip',
       '<b>Guide:</b> Good morning, everyone. ___(13)___ Today we will visit three temples in the old city. (The guide talks about the temples for 30 minutes.) ___(14)___ you know the history of the area, do you have any questions?',
       '<b>Tourist 1:</b> Yes, what time is lunch?', '<b>Guide:</b> (annoyed) Please ask questions about the temples. Either ___(15)___ or let me continue.',
       '<b>Tourist 2:</b> Excuse me, but are we going to the beach today?', '<b>Guide:</b> The beach? We are not going to the beach. Well, ___(16)___',
       '<b>Tourist 2:</b> But our tickets say "Island Tour".', '<b>Guide:</b> ___(17)___ You must have read it wrong!',
       '<b>Tourist 2:</b> Here, please look. "Island Tour, Bus 7".', '<b>Guide:</b> (reading) ___(18)___ this is Bus 5. ___(19)___ you are on the wrong bus.',
       '<b>Tourist 2:</b> Oh no! I am so sorry. ___(20)___')
Q(13, 'Without further ado,', ['On the other hand,', 'Insofar as,', 'To say the least,'], 'เริ่มบรรยายทันที', ['without further ado = โดยไม่ชักช้า ใช้ก่อนเข้าเรื่อง'], L1)
Q(14, 'Now that', ['Otherwise', 'Unless', 'As long as'], 'now that = ในเมื่อ', ['ในเมื่อรู้ประวัติแล้ว มีคำถามไหม'], L1)
Q(15, 'stick to the point', ['go with the flow', 'mind your own business', 'draw the line'], 'ไกด์ต้องการคำถามที่ตรงประเด็น', ['stick to the point = อยู่ในประเด็น'], L1)
Q(16, 'all in due time.', ['play it by ear.', 'look on the bright side.', 'at any rate.'], 'ไกด์บอกว่าทุกอย่างมีเวลาของมัน', ['all in due time = เดี๋ยวก็ถึงเวลา'], L1)
Q(17, 'Indeed.', ['Bravo.', 'Splendid.', 'Congratulations.'], 'ยืนยันด้วยน้ำเสียงไม่พอใจ', ['Indeed ใช้ยืนยันความคิดของตน ข้ออื่นเป็นการชื่นชม'], L1)
Q(18, 'Hold on,', ['Take it or leave it,', 'Out of the blue,', 'Once upon a time,'], 'ไกด์เพิ่งสังเกตเห็นความผิดพลาด', ['Hold on = เดี๋ยวก่อน ใช้เมื่อหยุดคิด'], L1)
Q(19, 'In other words,', ['To compare and contrast,', 'In addition,', 'For instance,'], 'สรุปความหมายของสิ่งที่เพิ่งพูด', ['รถคันนี้คือคันที่ 5 แปลว่าคุณขึ้นผิดคัน'], L1)
Q(20, 'Could you help me find Bus 7?', ['I hope you enjoy the beach.', 'I will stay on this bus all day.', 'Your temples are boring.'], 'ปิดสถานการณ์อย่างเหมาะสม', ['เมื่อรู้ว่าขึ้นรถผิด ควรขอความช่วยเหลือ'], L1)
# ---------- Part I Reading: Advertisements (21–26) ----------
A1 = P('<b>THE QUIET CORNER — Co-working Café</b><br>Need a calm place to study or work?<br>• Fast Wi-Fi and power outlets at every seat<br>'
       '• Silent zone on the 2nd floor — no phone calls, please<br>• Students: 20% off all drinks with a valid ID (Mon–Fri)<br>• Open daily 7 a.m.–10 p.m.')
Q(21, 'To attract people who need a calm place to work or study.', ["To announce the café's new menu.", 'To sell laptops and phones.', 'To hire new staff for the café.'], 'จุดประสงค์ของโฆษณา', ['หัวเรื่องและบริการเน้นที่นั่งทำงานเงียบ ๆ'], A1, 'What is the main purpose of this advertisement?')
Q(22, 'A student buying a drink on Saturday', ['A student buying a drink on Tuesday', 'A student buying a drink on Friday', 'A student buying a drink on Monday'], 'ส่วนลดใช้วันจันทร์ถึงศุกร์', ['วันเสาร์ไม่ได้ส่วนลด'], A1, 'Who will NOT get the student discount?')
Q(23, 'making a phone call on the 2nd floor', ['charging a laptop', 'using the Wi-Fi', 'studying at 9 p.m.'], 'อ่านกฎของร้าน', ['ชั้น 2 เป็น silent zone ห้ามโทรศัพท์'], A1, 'Which of the following is NOT allowed in the café?')
A2 = P('<b>GREEN RIDE Electric Scooter Rental</b><br>Explore the old town the clean way!<br>• 50 baht for the first 30 minutes, 2 baht per minute after that<br>'
       '• Helmets provided free of charge<br>• Riders must be 18+ and hold a driving licence<br>• Return the scooter to any GREEN RIDE station')
Q(24, '90 baht', ['50 baht', '70 baht', '100 baht'], 'คำนวณจากเงื่อนไขราคา', ['50 นาที คือ 30 นาทีแรก 50 บาท', 'อีก 20 นาที × 2 บาท จะได้ 40 บาท', 'รวม 90 บาท'], A2, 'How much does a 50-minute ride cost?')
Q(25, 'A 17-year-old student with a school ID', ['A 25-year-old tourist with a driving licence', 'A 40-year-old teacher with a driving licence', 'A 19-year-old student with a driving licence'], 'อ่านคุณสมบัติผู้เช่า', ['ต้องอายุ 18 ปีขึ้นไปและมีใบขับขี่'], A2, 'Who CANNOT rent a scooter?')
Q(26, 'environmentally friendly', ['cheap and fast', 'traditional', 'dangerous'], 'คำว่า clean way', ['สกูตเตอร์ไฟฟ้า ไม่ปล่อยไอเสีย จึงเป็นมิตรต่อสิ่งแวดล้อม'], A2, 'The phrase "the clean way" suggests that the scooters are ___ .')
# ---------- Part II: Product Review (27–32) ----------
R1 = P('<b>Review: AeroBook 14 Laptop</b>',
       'After using the AeroBook 14 for a month, I can say it is one of the lightest laptops I have ever carried — just 1.1 kg. The battery easily lasts a full day of classes, and the screen is sharp and bright, even outdoors.',
       'However, the laptop is not perfect. The keyboard feels shallow, so long typing sessions can be tiring. It also has only two USB ports, which means I often need an adapter. At 32,900 baht, it is not cheap either.',
       'Overall, the AeroBook 14 is a great choice for students who move around a lot, but heavy gamers or video editors should look for something more powerful.')
Q(27, "To give an opinion on the laptop's strengths and weaknesses", ['To advertise a new computer shop', 'To explain how to build a laptop', 'To compare ten different laptops'], 'จุดประสงค์ของรีวิว', ['มีทั้งข้อดีและข้อเสีย แล้วสรุปความเห็น'], R1, 'What is the main purpose of this review?')
Q(28, 'The keyboard is uncomfortable for long typing.', ['The battery dies quickly.', 'The screen is too dark outdoors.', 'The laptop is very heavy.'], 'ข้อเสียที่ผู้เขียนกล่าว', ['keyboard feels shallow, long typing can be tiring'], R1, 'Which is a weakness mentioned by the writer?')
Q(29, 'a university student who carries a laptop all day', ['a professional video editor', 'a gamer who plays new games', 'a person who needs many USB ports'], 'ดูข้อสรุปท้ายรีวิว', ['เหมาะกับนักศึกษาที่เดินทางบ่อย'], R1, 'The AeroBook 14 is most suitable for ___ .')
Q(30, 'not very deep', ['very expensive', 'very strong', 'brightly coloured'], 'เดาความหมายจากบริบท', ['shallow keyboard = แป้นกดตื้น'], R1, 'The word "shallow" in paragraph 2 is closest in meaning to ___ .')
Q(31, 'needs extra equipment to connect more devices', ['never uses USB devices', 'bought two laptops', 'returned the laptop'], 'ผลของการมี USB เพียง 2 ช่อง', ['ต้องใช้ adapter เพิ่ม'], R1, 'Because the laptop has only two USB ports, the writer ___ .')
Q(32, 'balanced', ['angry', 'humorous', 'uninterested'], 'น้ำเสียงของรีวิว', ['ชมและติอย่างมีเหตุผล จึงเป็นกลาง'], R1, "What is the writer's tone?")
# ---------- Part III: News Report (33–38) ----------
N1 = P('<b>Heatwave pushes schools to change timetables</b>',
       '(1) Several provinces in northern Thailand have shortened school days this week after temperatures rose above 43°C, the highest recorded in a decade.',
       '(2) Officials said outdoor activities, including physical education and morning assemblies, would be moved indoors or cancelled until temperatures fall.',
       '(3) Doctors warned that children are especially vulnerable to heatstroke because their bodies cool down less efficiently than those of adults. Parents were advised to make sure children drink water regularly.',
       '(4) Climate scientists say heatwaves of this intensity are likely to become more frequent, and they urged the government to invest in better-ventilated classrooms and shaded play areas.')
Q(33, 'Schools changed their schedules because of extreme heat.', ['A new school opened in northern Thailand.', 'Doctors went on strike during a heatwave.', 'The government banned physical education.'], 'ใจความหลักของข่าว', ['พาดหัวและย่อหน้าแรกบอกว่าโรงเรียนปรับตารางเพราะอากาศร้อนจัด'], N1, 'What is the news report mainly about?')
Q(34, 'morning assemblies', ['mathematics lessons', 'school lunches', 'final examinations'], 'scan ย่อหน้า 2', ['outdoor activities including PE and morning assemblies'], N1, 'According to paragraph 2, which activity may be cancelled?')
Q(35, "Children's bodies do not cool down as well as adults'.", ['Children do not like drinking water.', 'Children play outside more than adults.', 'Children are taller than adults.'], 'เหตุผลในย่อหน้า 3', ['their bodies cool down less efficiently'], N1, 'Why are children at higher risk of heatstroke?')
Q(36, 'easily harmed', ['very strong', 'well protected', 'quickly bored'], 'vulnerable', ['vulnerable = เปราะบาง เสี่ยงต่ออันตราย'], N1, 'The word "vulnerable" in paragraph 3 is closest in meaning to ___ .')
Q(37, 'Heatwaves like this one will probably happen more often.', ['The heatwave will end tomorrow.', 'Schools should close permanently.', 'Air pollution caused the heatwave.'], 'ความเห็นของนักวิทยาศาสตร์', ['likely to become more frequent'], N1, 'What do climate scientists predict?')
Q(38, 'Improving school buildings to cope with heat', ['Building more swimming pools', 'Cancelling all classes in summer', 'Buying more school buses'], 'ข้อเสนอแนะในย่อหน้า 4', ['better-ventilated classrooms and shaded play areas'], N1, 'What is suggested as a long-term solution?')
# ---------- Part IV: Visuals (39–44) ----------
V1 = ('<p><b>Visual 1</b> Number of visitors to five national parks in 2025 (fictional data, thousand people)</p>'
      '<table class="vt"><tr><th>Park</th><th>Thai visitors</th><th>Foreign visitors</th></tr>'
      '<tr><td>Park A</td><td>820</td><td>410</td></tr><tr><td>Park B</td><td>560</td><td>95</td></tr><tr><td>Park C</td><td>300</td><td>290</td></tr>'
      '<tr><td>Park D</td><td>450</td><td>60</td></tr><tr><td>Park E</td><td>700</td><td>140</td></tr></table>')
Q(39, 'Park D', ['Park B', 'Park C', 'Park E'], 'หาค่าน้อยที่สุดในคอลัมน์ Foreign', ['Park D มี 60 พันคน น้อยที่สุด'], V1, 'Which park had the lowest number of foreign visitors?')
Q(40, 'Park C', ['Park A', 'Park B', 'Park E'], 'เทียบผลต่างของสองคอลัมน์', ['Park C ต่างกันเพียง 10 พันคน'], V1, 'In which park were the numbers of Thai and foreign visitors the closest?')
Q(41, 'Park E', ['Park B', 'Park C', 'Park D'], 'หาจำนวนที่คูณ 5 แล้วได้ 700', ['Park A ต่างชาติ 410 ไม่ใช่', 'Park E ต่างชาติ 140 × 5 = 700 เท่ากับคนไทยของ Park E', 'โจทย์ถามจำนวนคนไทยเป็น 5 เท่าของต่างชาติ'], V1,
  'In which park was the number of Thai visitors exactly five times the number of foreign visitors?')
V2 = ('<p><b>Visual 2</b> How students in one school usually travel to school (fictional survey, N = 1,200)</p>'
      '<table class="vt"><tr><th>Mode</th><th>All students</th><th>Boys</th><th>Girls</th></tr>'
      '<tr><td>Bus</td><td>35%</td><td>30%</td><td>40%</td></tr><tr><td>Parents\' car</td><td>28%</td><td>24%</td><td>32%</td></tr>'
      '<tr><td>Motorcycle</td><td>22%</td><td>31%</td><td>13%</td></tr><tr><td>Bicycle or walking</td><td>15%</td><td>15%</td><td>15%</td></tr></table>')
Q(42, 'Motorcycle', ['Bus', "Parents' car", 'Bicycle or walking'], 'เรียงค่าในคอลัมน์ All students', ['35, 28, 22, 15 ลำดับที่ 3 คือ Motorcycle'], V2, 'Which mode of travel is the third most common among all students?')
Q(43, '37%', ['22%', '50%', '63%'], 'บวกเปอร์เซ็นต์', ['Motorcycle 22% + Bicycle or walking 15% = 37%'], V2, 'What is the combined percentage of all students who travel by motorcycle or by bicycle or walking?')
Q(44, '18%', ['9%', '13%', '31%'], 'หาผลต่างชายกับหญิง', ['Motorcycle ชาย 31% หญิง 13% ต่างกัน 18%'], V2, 'What is the difference between the percentage of boys and girls who travel by motorcycle?')
# ---------- Part V: General Articles (45–60) ----------
G1 = P('Many people believe that good listeners simply stay quiet while others talk. In fact, effective listening is an active process. Good listeners show attention through eye contact, nodding, and short responses such as "I see" or "Go on." '
       'These signals encourage speakers to share more and make them feel valued.',
       'Listening styles also differ across cultures. In some countries, interrupting with questions shows interest, while in others it is considered rude. '
       'Long silences may be comfortable in Finland or Japan, but in the United States they can make people feel awkward. Understanding these differences can prevent misunderstandings in international workplaces.',
       'Finally, technology has changed how we listen. Many people check their phones during conversations, a habit called "phubbing." Studies suggest that even placing a phone on the table can reduce the quality of a conversation, because it signals that the listener may be distracted at any moment.')
Q(45, 'Listening is an active skill that is shaped by behaviour, culture, and technology.', ['Phones should be banned in offices.', 'People in Finland are the best listeners.', 'Good listeners never ask questions.'], 'main idea ครอบคลุมทุกย่อหน้า', ['ย่อหน้า 1 การฟังเชิงรุก ย่อหน้า 2 วัฒนธรรม ย่อหน้า 3 เทคโนโลยี'], G1, 'What is the main idea of the article?')
Q(46, 'make the speaker feel encouraged and valued', ['end the conversation quickly', 'show that the listener disagrees', 'replace the need to listen'], 'หน้าที่ของสัญญาณการฟัง', ['These signals encourage speakers… make them feel valued'], G1, 'According to paragraph 1, signals such as nodding ___ .')
Q(47, 'Interrupting with questions can be polite in some cultures.', ['Silence is uncomfortable everywhere.', 'Americans enjoy long silences.', 'Japanese people never stay silent.'], 'ข้อมูลในย่อหน้า 2', ['interrupting with questions shows interest in some countries'], G1, 'Which statement is TRUE according to paragraph 2?')
Q(48, 'using a phone instead of paying attention to the person you are with', ['taking photos of friends', 'calling someone loudly', 'buying a new phone often'], 'นิยามจากบริบท', ['checking phones during conversations'], G1, 'The term "phubbing" refers to ___ .')
Q(49, 'Even a phone that is not being used can affect a conversation.', ['Phones improve conversations.', 'Only old people practise phubbing.', 'People listen better with phones on the table.'], 'อนุมานจากย่อหน้า 3', ['even placing a phone on the table can reduce the quality'], G1, 'What can be inferred from paragraph 3?')
Q(50, 'to inform readers about different aspects of listening', ['to sell communication courses', 'to criticize Finnish culture', 'to tell a personal story'], 'จุดประสงค์ผู้เขียน', ['เป็นบทความให้ความรู้ ไม่ได้ขายของหรือเล่าเรื่องส่วนตัว'], G1, "What is the writer's purpose?")
G2 = P('Urban farming is growing quickly in crowded cities. On rooftops in Bangkok, Singapore, and Tokyo, residents now grow vegetables in raised beds and hydroponic systems that use water instead of soil. '
       'Supporters say these farms reduce the distance food travels, cut packaging waste, and give city dwellers fresh produce.',
       'Critics, however, point out that urban farms produce only a small share of what cities eat. Rooftop space is limited, and setting up hydroponic systems can be expensive. '
       'Some experts argue that the real value of urban farming is not the amount of food it produces but its educational role: it teaches people, especially children, where food comes from.',
       'Despite these debates, several city governments now offer tax reductions to buildings that install green roofs, hoping to cool the city and improve air quality at the same time.')
Q(51, 'They grow plants in water instead of soil.', ['They need large fields.', 'They use only rainwater.', 'They are cheap to install.'], 'นิยาม hydroponic', ['systems that use water instead of soil'], G2, 'What is true about hydroponic systems?')
Q(52, 'cutting packaging waste', ['producing all of a city\'s food', 'raising the price of vegetables', 'using more land'], 'ประโยชน์ตามผู้สนับสนุน', ['reduce distance, cut packaging waste, fresh produce'], G2, 'Which benefit of urban farming is mentioned by supporters?')
Q(53, 'Urban farms cannot feed a whole city.', ['Urban farms are illegal.', 'Rooftops are too cold for plants.', 'Children dislike vegetables.'], 'ข้อโต้แย้งของฝ่ายค้าน', ['produce only a small share of what cities eat'], G2, 'What is one criticism of urban farming?')
Q(54, 'helping people understand where food comes from', ['earning large profits', 'replacing supermarkets', 'reducing taxes'], 'ความเห็นของผู้เชี่ยวชาญบางคน', ['educational role'], G2, 'According to some experts, the real value of urban farming is ___ .')
Q(55, 'to cool cities and improve air quality', ['to sell more vegetables', 'to build taller buildings', 'to reduce the number of farmers'], 'ย่อหน้าสุดท้าย', ['hoping to cool the city and improve air quality'], G2, 'Why do some governments give tax reductions for green roofs?')
Q(56, 'Despite', ['Because of', 'Due to', 'Thanks to'], 'คำเชื่อมขัดแย้ง', ['ย่อหน้าสุดท้ายเริ่มด้วย Despite these debates'], G2, 'Which word introduces a contrast in paragraph 3?')
G3 = P('Sleep researchers have found that teenagers\' body clocks naturally shift later during adolescence. As a result, many teens are not sleepy until around 11 p.m. and find it difficult to wake up early. '
       'When schools start at 7:30 a.m., students may lose one or two hours of sleep every night.',
       'In 2016, several school districts in the United States moved their start times to 8:30 a.m. or later. Studies afterward reported fewer car accidents involving teen drivers, better attendance, and slightly higher grades. '
       'Not everyone welcomed the change, though. Some parents complained that later start times made it harder to arrange transport, and sports teams had less time to practise after school.')
Q(57, "Teenagers' body clocks shift later during adolescence.", ['Teenagers are lazy.', 'Teenagers sleep too much.', 'Teenagers prefer studying at night.'], 'สาเหตุทางชีววิทยา', ['body clocks naturally shift later'], G3, 'Why do many teenagers find it hard to wake up early?')
Q(58, 'fewer car accidents involving teen drivers', ['longer sports practice', 'easier transport for parents', 'earlier bedtimes'], 'ผลดีที่รายงาน', ['fewer car accidents, better attendance, higher grades'], G3, 'Which result was reported after schools started later?')
Q(59, 'Arranging transport became more difficult for some families.', ['Students became sleepier.', 'Grades fell sharply.', 'Teachers refused to work.'], 'ผลเสีย', ['harder to arrange transport'], G3, 'What problem did some parents mention?')
Q(60, 'present research and different reactions to later school start times', ['argue that schools should close', 'describe how to become a sleep researcher', 'advertise a sleep app'], 'จุดประสงค์', ['ให้ข้อมูลงานวิจัย และความเห็นทั้งสองฝ่าย'], G3, 'The purpose of the article is to ___ .')
# ---------- Section III Part I: Text Completion (61–75) ----------
T1 = P('Volunteering is often seen as a way to help others, but it also benefits the volunteers themselves. People who volunteer regularly report stronger social networks and a sense of purpose ___(61)___ them motivated. '
       'A retired teacher who tutors children at a community library ___(62)___ sharing knowledge but also staying mentally active.',
       '___(63)___ volunteering is not always easy. Some volunteers take on too many responsibilities and become exhausted. A study of hospital volunteers found that some felt energized by their work, ___(64)___ others felt emotionally drained. '
       'This suggests that volunteering should be a ___(65)___ choice, made with an awareness of one\'s own limits.')
for n, cor, wr, idea, ln in [
    (61, 'that keeps', ['keeps', 'are kept', 'that are kept'], 'relative clause ขยาย a sense of purpose', ['ต้องมี that และกริยาเอกพจน์ active']),
    (62, 'is not only', ['not only is', 'only is not', 'is only not'], 'โครงสร้าง not only … but also', ['A retired teacher is not only sharing … but also staying']),
    (63, 'However,', ['Therefore,', 'Moreover,', 'For example,'], 'ย่อหน้าที่สองพูดถึงด้านลบ', ['ขัดแย้งกับย่อหน้าแรก จึงใช้ However']),
    (64, 'while', ['unlike', 'despite', 'because'], 'เชื่อมสองประโยคที่ตรงข้ามกัน', ['while + clause แสดงการเปรียบเทียบตรงข้าม']),
    (65, 'personal', ['person', 'personally', 'personality'], 'ต้องการคำคุณศัพท์หน้าคำนาม choice', ['personal เป็น adjective'])]:
    Q(n, cor, wr, idea, ln, T1)
T2 = P('Microplastics — tiny plastic pieces smaller than 5 millimetres — have now been found in oceans, soil, and even human blood. Scientists first noticed the problem in the 2000s, and the amount ___(66)___ steadily since then. '
       'A study of tap water in 14 countries found microplastics in more than 80 percent of samples, ___(67)___ that the problem is global.',
       'Experts suggest several sources, including synthetic clothing, car tyres, and broken-down plastic bottles, ___(68)___ washing a single fleece jacket can release thousands of fibres. '
       '___(69)___ researchers believe filters in washing machines could reduce this pollution. Until better solutions are available, people are encouraged to ___(70)___ their use of single-use plastics.')
for n, cor, wr, idea, ln in [
    (66, 'has increased', ['increased', 'was increasing', 'increases'], 'since then ใช้ present perfect', ['the amount has increased since then']),
    (67, 'suggesting', ['suggested', 'to suggest', 'suggests'], 'participle clause แสดงผล', ['…, suggesting that… = ซึ่งบ่งชี้ว่า']),
    (68, 'and', ['so that', 'unless', 'although'], 'เพิ่มข้อมูลสนับสนุน', ['เชื่อมรายละเอียดเพิ่มเติม']),
    (69, 'Some', ['Any', 'Much', 'Every'], 'quantifier หน้าคำนามพหูพจน์', ['Some researchers believe']),
    (70, 'reduce', ['reduction', 'reducing', 'reduced'], 'encouraged to + V1', ['to reduce'])]:
    Q(n, cor, wr, idea, ln, T2)
T3 = P('Thai street food has become famous around the world. In 2017, a street-food cook in Bangkok ___(71)___ a Michelin star, surprising many food critics. '
       'Her crab omelette, cooked over a charcoal stove, ___(72)___ customers who wait for hours.',
       'The success of street food, ___(73)___, has created challenges. As tourist numbers grow, some city areas have introduced rules to keep pavements clear. '
       'Vendors argue that these rules threaten their ___(74)___. Finding a balance between tradition and order will be ___(75)___ for the city in the years ahead.')
for n, cor, wr, idea, ln in [
    (71, 'was awarded', ['awarded', 'has awarded', 'is awarding'], 'passive voice อดีต', ['cook ได้รับรางวัล ใช้ was awarded']),
    (72, 'attracts', ['attract', 'attracting', 'is attracted'], 'ประธานเอกพจน์ปัจจุบัน', ['Her crab omelette … attracts customers']),
    (73, 'however', ['therefore', 'for example', 'in addition'], 'ความสำเร็จนำมาซึ่งปัญหา', ['ขัดแย้งกับประโยคก่อน']),
    (74, 'livelihood', ['live', 'lively', 'alive'], 'ต้องการคำนาม', ['livelihood = อาชีพเลี้ยงชีพ']),
    (75, 'a key challenge', ['a key challenging', 'key challenge', 'the challenged key'], 'คำนามนับได้เอกพจน์ต้องมี article', ['will be a key challenge'])]:
    Q(n, cor, wr, idea, ln, T3)
# ---------- Part II: Paragraph Organization (76–80) ----------
def ORG(n, sents, cor, wr, ln):
    t = 'Choose the best order of statements A–D to form a logical paragraph.<br>' + '<br>'.join(f'{k}. {v}' for k, v in sents)
    p.mc(t, cor, wr, 'หา topic sentence ก่อน แล้วตามคำเชื่อมและการอ้างถึง', ln, frm=n, nopt=4)
ORG(76, [('A', 'The most serious type is a major earthquake, which can destroy buildings and requires emergency evacuation.'),
         ('B', 'Earthquakes are usually classified into three levels according to their strength.'),
         ('C', 'A moderate earthquake may crack walls and cause objects to fall, so people should take cover under a table.'),
         ('D', 'The weakest level is a minor earthquake, which most people hardly notice.')], 'B–D–C–A', ['A–B–C–D', 'B–A–C–D', 'D–C–A–B'],
    ['B เป็นประโยคใจความ', 'เรียงจากอ่อนไปรุนแรง D, C, A'])
ORG(77, [('A', 'Living in a city and living in the countryside each have their own advantages.'),
         ('B', 'City life offers convenient transport, more job opportunities, and access to hospitals and universities.'),
         ('C', 'In the end, the better choice depends on a person\'s career, family needs, and lifestyle.'),
         ('D', 'Life in the countryside, on the other hand, provides cleaner air, lower living costs, and a slower pace.')], 'A–B–D–C', ['B–C–D–A', 'C–D–A–B', 'D–A–B–C'],
    ['A เปิดประเด็น', 'B เมือง D ชนบท (on the other hand)', 'C ปิดด้วย In the end'])
ORG(78, [('A', 'People with good time-management skills plan their tasks and set clear priorities.'),
         ('B', 'For instance, a student who plans revision weeks in advance is less likely to panic before exams.'),
         ('C', 'Because of this, they usually feel less stressed and finish their work on time.'),
         ('D', 'Time management is one of the most valuable skills a student can develop.')], 'D–A–C–B', ['A–B–C–D', 'D–B–C–A', 'B–D–A–C'],
    ['D ประโยคใจความ', 'A อธิบายทักษะ C ผลลัพธ์ (Because of this) B ตัวอย่าง (For instance)'])
ORG(79, [('A', 'Then, the seeds are dried in the sun for about a week.'),
         ('B', 'Coffee production begins with picking ripe, red coffee cherries.'),
         ('C', 'Finally, the dried beans are roasted to develop their flavour.'),
         ('D', 'Next, the fruit is removed to separate the seeds, which we call coffee beans.')], 'B–D–A–C', ['B–A–D–C', 'D–B–C–A', 'A–C–B–D'],
    ['ลำดับขั้นตอน begins with, Next, Then, Finally'])
ORG(80, [('A', 'This lack of sleep weakens the immune system, making the body less able to fight infections.'),
         ('B', 'As a result, students may fall ill more often during exam periods.'),
         ('C', 'Because they are busy, they often get far fewer hours of sleep than they need.'),
         ('D', 'Many students stay up late studying before important exams.')], 'D–C–A–B', ['C–A–B–D', 'D–B–C–A', 'C–D–A–B'],
    ['D สถานการณ์ C ผลคือนอนน้อย A ภูมิคุ้มกันลด B จึงป่วยบ่อย'])
p.save('ชุดแต่งใหม่ อิงโครงสร้างข้อสอบ ทปอ. ปี 2569 (80 ข้อ)', n=3)
