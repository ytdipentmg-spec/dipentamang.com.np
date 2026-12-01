import { QuestionItem } from '../types/index.ts';

export const WRITING_SETS_1_TO_20: QuestionItem[] = [
  // ==========================================
  // SET 1
  // ==========================================
  {
    id: 'wrt_s1_p1_1',
    skill: 'writing',
    setNumber: 1,
    part: 1,
    questionNumber: 1,
    promptTitle: 'Writing Part 1: Job Application',
    stimulusText: 'Job Ad Context:\nRe: Assistant Cook\nDescription: A busy local restaurant is looking for an Assistant Cook to join the kitchen team. Duties include food preparation, keeping the kitchen clean, and assisting the head chef. No previous professional experience is required, but a passion for cooking and a willingness to learn are essential.',
    promptText: "Reply to this ad to apply for the job:\n• say why you are interested in applying\n• explain why you think you'd be great at this job\n• ask for an interview\n\nRequirement: Write at least 50 words.",
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 1 Part 1'
  },
  {
    id: 'wrt_s1_p2_1',
    skill: 'writing',
    setNumber: 1,
    part: 2,
    questionNumber: 1,
    promptTitle: 'Writing Part 2: Customer Service Response',
    stimulusText: 'Customer Message Context:\nTo: Customer Service\nFrom: Mark\nMessage: Hi, I booked a room at your hotel for this weekend, but due to an emergency, I have to cancel my stay. Your website says bookings are non-refundable, but this situation is completely unexpected. Could I please get a full refund or at least move my booking to next month?',
    promptText: 'Reply to Mark:\n• apologize and explain the hotel cancellation policy\n• explain what alternative options or partial refund you can offer\n• try to persuade the customer to reschedule rather than cancel completely\n\nRequirement: Write at least 50 words.',
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 1 Part 2'
  },

  // ==========================================
  // SET 2
  // ==========================================
  {
    id: 'wrt_s2_p1_1',
    skill: 'writing',
    setNumber: 2,
    part: 1,
    questionNumber: 1,
    promptTitle: 'Writing Part 1: Job Application',
    stimulusText: 'Job Ad Context:\nRe: Sales Assistant\nDescription: A popular clothing store downtown is looking for a friendly and energetic Sales Assistant. Responsibilities include greeting customers, managing the cash register, and keeping the shop floor tidy. Good communication skills are a must.',
    promptText: "Reply to this ad to apply for the job:\n• say why you are interested in applying\n• explain why you think you'd be great at this job\n• ask for an interview\n\nRequirement: Write at least 50 words.",
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 2 Part 1'
  },
  {
    id: 'wrt_s2_p2_1',
    skill: 'writing',
    setNumber: 2,
    part: 2,
    questionNumber: 1,
    promptTitle: 'Writing Part 2: Customer Service Response',
    stimulusText: 'Customer Message Context:\nTo: Customer Service\nFrom: Sarah\nMessage: Hello, I ordered a winter jacket from your online store last week, but when it arrived today, the zipper was broken and there is a stain on the sleeve. I am very disappointed and want a full refund immediately.',
    promptText: 'Reply to Sarah:\n• apologize and acknowledge the issue with the product\n• explain how she can return the item for a replacement or full refund\n• offer a discount code for her next purchase to keep her as a customer\n\nRequirement: Write at least 50 words.',
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 2 Part 2'
  },

  // ==========================================
  // SET 3
  // ==========================================
  {
    id: 'wrt_s3_p1_1',
    skill: 'writing',
    setNumber: 3,
    part: 1,
    questionNumber: 1,
    promptTitle: 'Writing Part 1: Job Application',
    stimulusText: 'Job Ad Context:\nRe: Receptionist\nDescription: A modern dental clinic is seeking a polite and organized Receptionist. The role involves welcoming patients, answering phone calls, and scheduling appointments. Basic computer skills and a warm personality are required.',
    promptText: "Reply to this ad to apply for the job:\n• say why you are interested in applying\n• explain why you think you'd be great at this job\n• ask for an interview\n\nRequirement: Write at least 50 words.",
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 3 Part 1'
  },
  {
    id: 'wrt_s3_p2_1',
    skill: 'writing',
    setNumber: 3,
    part: 2,
    questionNumber: 1,
    promptTitle: 'Writing Part 2: Customer Service Response',
    stimulusText: "Customer Message Context:\nTo: Customer Service\nFrom: David\nMessage: Hi, I visited your restaurant last night for my anniversary, and our main courses took over an hour to arrive. On top of that, the food was cold. We had a terrible experience and I don't think we should pay the service charge on our bill.",
    promptText: 'Reply to David:\n• apologize for the long wait and the poor quality of the food\n• explain what you will do to resolve the issue with his bill\n• invite him back with a complimentary dinner to make up for the bad experience\n\nRequirement: Write at least 50 words.',
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 3 Part 2'
  },

  // ==========================================
  // SET 4
  // ==========================================
  {
    id: 'wrt_s4_p1_1',
    skill: 'writing',
    setNumber: 4,
    part: 1,
    questionNumber: 1,
    promptTitle: 'Writing Part 1: Job Application',
    stimulusText: 'Job Ad Context:\nRe: Event Helper\nDescription: A local community center is looking for energetic Event Helpers for an upcoming weekend music festival. Tasks include setting up chairs, guiding visitors, and handing out information brochures.',
    promptText: "Reply to this ad to apply for the job:\n• say why you are interested in applying\n• explain why you think you'd be great at this job\n• ask for an interview\n\nRequirement: Write at least 50 words.",
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 4 Part 1'
  },
  {
    id: 'wrt_s4_p2_1',
    skill: 'writing',
    setNumber: 4,
    part: 2,
    questionNumber: 1,
    promptTitle: 'Writing Part 2: Customer Service Response',
    stimulusText: "Customer Message Context:\nTo: Customer Service\nFrom: Emma\nMessage: Hello, I want to cancel my gym membership. I haven't used the facilities in months because of my work schedule, but I was still charged the monthly fee yesterday. Please cancel my account and refund yesterday's payment.",
    promptText: 'Reply to Emma:\n• apologize for any frustration regarding the membership billing\n• explain the contract cancellation terms and how the refund can be processed\n• persuade her to freeze her membership instead of canceling entirely\n\nRequirement: Write at least 50 words.',
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 4 Part 2'
  },

  // ==========================================
  // SET 5
  // ==========================================
  {
    id: 'wrt_s5_p1_1',
    skill: 'writing',
    setNumber: 5,
    part: 1,
    questionNumber: 1,
    promptTitle: 'Writing Part 1: Job Application',
    stimulusText: 'Job Ad Context:\nRe: Tour Guide Assistant\nDescription: A travel agency organizing city walking tours is looking for a Tour Guide Assistant. You will help manage tourist groups, share interesting local history facts, and ensure everyone stays safe and on schedule.',
    promptText: "Reply to this ad to apply for the job:\n• say why you are interested in applying\n• explain why you think you'd be great at this job\n• ask for an interview\n\nRequirement: Write at least 50 words.",
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 5 Part 1'
  },
  {
    id: 'wrt_s5_p2_1',
    skill: 'writing',
    setNumber: 5,
    part: 2,
    questionNumber: 1,
    promptTitle: 'Writing Part 2: Customer Service Response',
    stimulusText: "Customer Message Context:\nTo: Customer Service\nFrom: Michael\nMessage: Hi, I tried to book two train tickets on your app this morning, but the system crashed right after my card was charged. I didn't receive any confirmation email, but the money left my account. Please fix this or give me a refund.",
    promptText: 'Reply to Michael:\n• apologize for the technical glitch with the booking app\n• explain how you are checking the transaction and issuing the tickets or refund\n• suggest a reliable way to secure his booking for his upcoming trip\n\nRequirement: Write at least 50 words.',
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 5 Part 2'
  },

  // ==========================================
  // SET 6
  // ==========================================
  {
    id: 'wrt_s6_p1_1',
    skill: 'writing',
    setNumber: 6,
    part: 1,
    questionNumber: 1,
    promptTitle: 'Writing Part 1: Job Application',
    stimulusText: 'Job Ad Context:\nRe: Library Assistant\nDescription: The city public library is hiring a Library Assistant to help organize books, assist visitors with finding resources, and manage the front desk. A love for reading and quiet environments is preferred.',
    promptText: "Reply to this ad to apply for the job:\n• say why you are interested in applying\n• explain why you think you'd be great at this job\n• ask for an interview\n\nRequirement: Write at least 50 words.",
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 6 Part 1'
  },
  {
    id: 'wrt_s6_p2_1',
    skill: 'writing',
    setNumber: 6,
    part: 2,
    questionNumber: 1,
    promptTitle: 'Writing Part 2: Customer Service Response',
    stimulusText: 'Customer Message Context:\nTo: Customer Service\nFrom: Lisa\nMessage: Hello, my electricity bill this month is twice as high as usual, even though I was away on vacation for two weeks. There must be an error with the meter reading. Please check this immediately and reduce my bill.',
    promptText: 'Reply to Lisa:\n• apologize for her concern regarding the high bill amount\n• explain how you will investigate the meter reading or send a technician\n• offer a temporary extension on her payment due date while the issue is resolved\n\nRequirement: Write at least 50 words.',
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 6 Part 2'
  },

  // ==========================================
  // SET 7
  // ==========================================
  {
    id: 'wrt_s7_p1_1',
    skill: 'writing',
    setNumber: 7,
    part: 1,
    questionNumber: 1,
    promptTitle: 'Writing Part 1: Job Application',
    stimulusText: 'Job Ad Context:\nRe: Customer Support Trainee\nDescription: A fast-growing tech company is looking for a Customer Support Trainee to answer emails and chat messages from users. Full training is provided, but patience and clear writing skills are essential.',
    promptText: "Reply to this ad to apply for the job:\n• say why you are interested in applying\n• explain why you think you'd be great at this job\n• ask for an interview\n\nRequirement: Write at least 50 words.",
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 7 Part 1'
  },
  {
    id: 'wrt_s7_p2_1',
    skill: 'writing',
    setNumber: 7,
    part: 2,
    questionNumber: 1,
    promptTitle: 'Writing Part 2: Customer Service Response',
    stimulusText: 'Customer Message Context:\nTo: Customer Service\nFrom: Robert\nMessage: Hi, I bought a new smartphone from your website three days ago, but the battery drains completely within two hours. This is unacceptable for a brand new phone. I want to return it for a different brand.',
    promptText: 'Reply to Robert:\n• apologize for the defective smartphone battery\n• explain the warranty replacement process and how to send the phone back free of charge\n• persuade him to try an exchange for the same model, highlighting its great features\n\nRequirement: Write at least 50 words.',
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 7 Part 2'
  },

  // ==========================================
  // SET 8
  // ==========================================
  {
    id: 'wrt_s8_p1_1',
    skill: 'writing',
    setNumber: 8,
    part: 1,
    questionNumber: 1,
    promptTitle: 'Writing Part 1: Job Application',
    stimulusText: 'Job Ad Context:\nRe: Cafe Barista\nDescription: A cozy neighborhood coffee shop is seeking a cheerful Barista. Duties include making coffee, serving pastries, and maintaining a clean counter area. Experience is a plus, but training will be given.',
    promptText: "Reply to this ad to apply for the job:\n• say why you are interested in applying\n• explain why you think you'd be great at this job\n• ask for an interview\n\nRequirement: Write at least 50 words.",
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 8 Part 1'
  },
  {
    id: 'wrt_s8_p2_1',
    skill: 'writing',
    setNumber: 8,
    part: 2,
    questionNumber: 1,
    promptTitle: 'Writing Part 2: Customer Service Response',
    stimulusText: "Customer Message Context:\nTo: Customer Service\nFrom: Anna\nMessage: Hello, during my stay at your hotel last weekend, I left my gold necklace in the bedside drawer. When I called to check, housekeeping said they couldn't find it. I am extremely upset about this lack of security.",
    promptText: 'Reply to Anna:\n• apologize for the distress caused by the missing item\n• explain that you are launching a thorough investigation with the housekeeping staff\n• offer compensation or assistance through hotel insurance if the item is not recovered\n\nRequirement: Write at least 50 words.',
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 8 Part 2'
  },

  // ==========================================
  // SET 9
  // ==========================================
  {
    id: 'wrt_s9_p1_1',
    skill: 'writing',
    setNumber: 9,
    part: 1,
    questionNumber: 1,
    promptTitle: 'Writing Part 1: Job Application',
    stimulusText: 'Job Ad Context:\nRe: Office Administrator\nDescription: A real estate office is looking for an organized Office Administrator. Tasks include managing files, answering client emails, and organizing office supplies. Good computer skills are required.',
    promptText: "Reply to this ad to apply for the job:\n• say why you are interested in applying\n• explain why you think you'd be great at this job\n• ask for an interview\n\nRequirement: Write at least 50 words.",
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 9 Part 1'
  },
  {
    id: 'wrt_s9_p2_1',
    skill: 'writing',
    setNumber: 9,
    part: 2,
    questionNumber: 1,
    promptTitle: 'Writing Part 2: Customer Service Response',
    stimulusText: "Customer Message Context:\nTo: Customer Service\nFrom: James\nMessage: Hi, I ordered a birthday gift for my daughter two weeks ago with express shipping, and it still hasn't arrived. Her birthday was yesterday! I want a full refund for the delayed delivery.",
    promptText: 'Reply to James:\n• apologize for the shipping delay that ruined the birthday surprise\n• explain why the delivery courier experienced problems\n• refund the shipping fee and offer a discount voucher for future orders\n\nRequirement: Write at least 50 words.',
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 9 Part 2'
  },

  // ==========================================
  // SET 10
  // ==========================================
  {
    id: 'wrt_s10_p1_1',
    skill: 'writing',
    setNumber: 10,
    part: 1,
    questionNumber: 1,
    promptTitle: 'Writing Part 1: Job Application',
    stimulusText: 'Job Ad Context:\nRe: Fitness Centre Assistant\nDescription: A local sports club is hiring a Fitness Centre Assistant. Duties include welcoming members, keeping gym equipment clean, and helping organize fitness classes. An interest in health and fitness is preferred.',
    promptText: "Reply to this ad to apply for the job:\n• say why you are interested in applying\n• explain why you think you'd be great at this job\n• ask for an interview\n\nRequirement: Write at least 50 words.",
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 10 Part 1'
  },
  {
    id: 'wrt_s10_p2_1',
    skill: 'writing',
    setNumber: 10,
    part: 2,
    questionNumber: 1,
    promptTitle: 'Writing Part 2: Customer Service Response',
    stimulusText: "Customer Message Context:\nTo: Customer Service\nFrom: Claire\nMessage: Hello, I booked a personal training session for yesterday, but the trainer didn't show up. I waited for 30 minutes. This is a complete waste of my time, and I want my money back.",
    promptText: 'Reply to Claire:\n• apologize for the trainer missing the appointment due to an unexpected emergency\n• explain how you can reschedule the session free of charge\n• offer a free additional training session as an apology\n\nRequirement: Write at least 50 words.',
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 10 Part 2'
  },

  // ==========================================
  // SET 11
  // ==========================================
  {
    id: 'wrt_s11_p1_1',
    skill: 'writing',
    setNumber: 11,
    part: 1,
    questionNumber: 1,
    promptTitle: 'Writing Part 1: Job Application',
    stimulusText: 'Job Ad Context:\nRe: Museum Shop Assistant\nDescription: The city history museum is looking for a Shop Assistant to sell souvenirs, handle cash transactions, and provide information to visitors about museum exhibits.',
    promptText: "Reply to this ad to apply for the job:\n• say why you are interested in applying\n• explain why you think you'd be great at this job\n• ask for an interview\n\nRequirement: Write at least 50 words.",
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 11 Part 1'
  },
  {
    id: 'wrt_s11_p2_1',
    skill: 'writing',
    setNumber: 11,
    part: 2,
    questionNumber: 1,
    promptTitle: 'Writing Part 2: Customer Service Response',
    stimulusText: 'Customer Message Context:\nTo: Customer Service\nFrom: Thomas\nMessage: Hi, I booked a double room with a sea view at your resort, but when I checked in, my window looked out at the parking lot. This is not what I paid for. Please move me to a proper room immediately.',
    promptText: 'Reply to Thomas:\n• apologize for the room assignment error at check-in\n• explain that you can upgrade him to a sea-view room starting tonight\n• offer a complimentary breakfast for the duration of his stay to make up for the mistake\n\nRequirement: Write at least 50 words.',
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 11 Part 2'
  },

  // ==========================================
  // SET 12
  // ==========================================
  {
    id: 'wrt_s12_p1_1',
    skill: 'writing',
    setNumber: 12,
    part: 1,
    questionNumber: 1,
    promptTitle: 'Writing Part 1: Job Application',
    stimulusText: 'Job Ad Context:\nRe: Delivery Coordinator\nDescription: An online grocery store is seeking a Delivery Coordinator to help manage driver schedules and track customer orders. Good organizational and communication skills are required.',
    promptText: "Reply to this ad to apply for the job:\n• say why you are interested in applying\n• explain why you think you'd be great at this job\n• ask for an interview\n\nRequirement: Write at least 50 words.",
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 12 Part 1'
  },
  {
    id: 'wrt_s12_p2_1',
    skill: 'writing',
    setNumber: 12,
    part: 2,
    questionNumber: 1,
    promptTitle: 'Writing Part 2: Customer Service Response',
    stimulusText: 'Customer Message Context:\nTo: Customer Service\nFrom: Rachel\nMessage: Hello, my laptop was sent to your repair center three weeks ago for a simple screen fix. Every time I call, I am told it will be ready tomorrow. I need my laptop for work and want it returned fixed today.',
    promptText: 'Reply to Rachel:\n• apologize for the lengthy delay in repairing her laptop\n• explain the technical reason for the delay with replacement parts\n• offer a temporary replacement laptop while hers is finished\n\nRequirement: Write at least 50 words.',
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 12 Part 2'
  },

  // ==========================================
  // SET 13
  // ==========================================
  {
    id: 'wrt_s13_p1_1',
    skill: 'writing',
    setNumber: 13,
    part: 1,
    questionNumber: 1,
    promptTitle: 'Writing Part 1: Job Application',
    stimulusText: 'Job Ad Context:\nRe: Social Media Coordinator\nDescription: A local youth charity is looking for a Social Media Coordinator to help manage their Instagram and Facebook pages, create engaging posts, and promote community events.',
    promptText: "Reply to this ad to apply for the job:\n• say why you are interested in applying\n• explain why you think you'd be great at this job\n• ask for an interview\n\nRequirement: Write at least 50 words.",
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 13 Part 1'
  },
  {
    id: 'wrt_s13_p2_1',
    skill: 'writing',
    setNumber: 13,
    part: 2,
    questionNumber: 1,
    promptTitle: 'Writing Part 2: Customer Service Response',
    stimulusText: 'Customer Message Context:\nTo: Customer Service\nFrom: Kevin\nMessage: Hi, my flight scheduled for tomorrow morning was canceled by your airline with very little notice. The next available flight is two days later, which ruins my holiday plans. I demand compensation and a full refund.',
    promptText: 'Reply to Kevin:\n• apologize for the flight cancellation caused by bad weather conditions\n• explain the compensation and accommodation options available to him\n• persuade him to accept a rebooked flight with free travel vouchers\n\nRequirement: Write at least 50 words.',
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 13 Part 2'
  },

  // ==========================================
  // SET 14
  // ==========================================
  {
    id: 'wrt_s14_p1_1',
    skill: 'writing',
    setNumber: 14,
    part: 1,
    questionNumber: 1,
    promptTitle: 'Writing Part 1: Job Application',
    stimulusText: 'Job Ad Context:\nRe: Warehouse Assistant\nDescription: A book distribution center is looking for a Warehouse Assistant to help pack boxes, sort incoming shipments, and keep the inventory organized. Reliability and physical fitness are important.',
    promptText: "Reply to this ad to apply for the job:\n• say why you are interested in applying\n• explain why you think you'd be great at this job\n• ask for an interview\n\nRequirement: Write at least 50 words.",
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 14 Part 1'
  },
  {
    id: 'wrt_s14_p2_1',
    skill: 'writing',
    setNumber: 14,
    part: 2,
    questionNumber: 1,
    promptTitle: 'Writing Part 2: Customer Service Response',
    stimulusText: 'Customer Message Context:\nTo: Customer Service\nFrom: Sophie\nMessage: Hello, I ordered a red dress from your online store, but today I received a blue pair of shoes instead. This is a huge mistake and I need the correct item delivered before my party this Saturday.',
    promptText: 'Reply to Sophie:\n• apologize for sending the wrong item from the warehouse\n• explain how you will arrange an express delivery for the correct dress\n• tell her she can keep the shoes as a gesture of goodwill for the mistake\n\nRequirement: Write at least 50 words.',
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 14 Part 2'
  },

  // ==========================================
  // SET 15
  // ==========================================
  {
    id: 'wrt_s15_p1_1',
    skill: 'writing',
    setNumber: 15,
    part: 1,
    questionNumber: 1,
    promptTitle: 'Writing Part 1: Job Application',
    stimulusText: 'Job Ad Context:\nRe: Junior Accountant\nDescription: A financial services firm is looking for a Junior Accountant to assist with bookkeeping, data entry, and organizing receipts. Basic math skills and attention to detail are required.',
    promptText: "Reply to this ad to apply for the job:\n• say why you are interested in applying\n• explain why you think you'd be great at this job\n• ask for an interview\n\nRequirement: Write at least 50 words.",
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 15 Part 1'
  },
  {
    id: 'wrt_s15_p2_1',
    skill: 'writing',
    setNumber: 15,
    part: 2,
    questionNumber: 1,
    promptTitle: 'Writing Part 2: Customer Service Response',
    stimulusText: 'Customer Message Context:\nTo: Customer Service\nFrom: Daniel\nMessage: Hi, I noticed a hidden monthly fee of $15 on my bank statement that I never agreed to when I opened my savings account. Please refund all these charges and close this fee immediately.',
    promptText: "Reply to Daniel:\n• apologize for the confusion regarding the account service fees\n• explain the terms of the account tier he selected and how the fees apply\n• offer to switch him to a free basic account and refund the last month's fee\n\nRequirement: Write at least 50 words.",
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 15 Part 2'
  },

  // ==========================================
  // SET 16
  // ==========================================
  {
    id: 'wrt_s16_p1_1',
    skill: 'writing',
    setNumber: 16,
    part: 1,
    questionNumber: 1,
    promptTitle: 'Writing Part 1: Job Application',
    stimulusText: 'Job Ad Context:\nRe: Community Center Assistant\nDescription: A neighborhood community center is seeking an Assistant to help run daily programs, greet visitors, and answer questions about local activities. Friendly communication skills are essential.',
    promptText: "Reply to this ad to apply for the job:\n• say why you are interested in applying\n• explain why you think you'd be great at this job\n• ask for an interview\n\nRequirement: Write at least 50 words.",
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 16 Part 1'
  },
  {
    id: 'wrt_s16_p2_1',
    skill: 'writing',
    setNumber: 16,
    part: 2,
    questionNumber: 1,
    promptTitle: 'Writing Part 2: Customer Service Response',
    stimulusText: 'Customer Message Context:\nTo: Customer Service\nFrom: Laura\nMessage: Hello, I rented a car from your agency last week, and when I returned it, I was charged an extra cleaning fee because of a few sand particles on the floor mats. I think this charge is unfair and want it canceled.',
    promptText: "Reply to Laura:\n• apologize for the dispute over the extra cleaning fee\n• explain the rental car company's policy on vehicle cleanliness upon return\n• offer a partial refund of the fee to resolve the complaint amicably\n\nRequirement: Write at least 50 words.",
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 16 Part 2'
  },

  // ==========================================
  // SET 17
  // ==========================================
  {
    id: 'wrt_s17_p1_1',
    skill: 'writing',
    setNumber: 17,
    part: 1,
    questionNumber: 1,
    promptTitle: 'Writing Part 1: Job Application',
    stimulusText: 'Job Ad Context:\nRe: Pet Grooming Assistant\nDescription: A busy pet salon is looking for a Grooming Assistant to help wash dogs, dry their coats, and keep the workstations clean. A love for animals and patience are required.',
    promptText: "Reply to this ad to apply for the job:\n• say why you are interested in applying\n• explain why you think you'd be great at this job\n• ask for an interview\n\nRequirement: Write at least 50 words.",
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 17 Part 1'
  },
  {
    id: 'wrt_s17_p2_1',
    skill: 'writing',
    setNumber: 17,
    part: 2,
    questionNumber: 1,
    promptTitle: 'Writing Part 2: Customer Service Response',
    stimulusText: "Customer Message Context:\nTo: Customer Service\nFrom: Oliver\nMessage: Hi, I ordered catering from your company for a family party yesterday, and the food arrived two hours late. Most of my guests had already eaten snacks and weren't hungry. I want a partial refund for this terrible service.",
    promptText: 'Reply to Oliver:\n• apologize for the severe delay in the catering delivery due to unexpected traffic\n• explain what caused the logistical failure\n• offer a 50% refund on the total bill and a voucher for your restaurant\n\nRequirement: Write at least 50 words.',
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 17 Part 2'
  },

  // ==========================================
  // SET 18
  // ==========================================
  {
    id: 'wrt_s18_p1_1',
    skill: 'writing',
    setNumber: 18,
    part: 1,
    questionNumber: 1,
    promptTitle: 'Writing Part 1: Job Application',
    stimulusText: 'Job Ad Context:\nRe: Garden Centre Assistant\nDescription: A local garden nursery is seeking an Assistant to water plants, arrange displays, and help customers choose flowers and gardening tools. An interest in plants is a plus.',
    promptText: "Reply to this ad to apply for the job:\n• say why you are interested in applying\n• explain why you think you'd be great at this job\n• ask for an interview\n\nRequirement: Write at least 50 words.",
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 18 Part 1'
  },
  {
    id: 'wrt_s18_p2_1',
    skill: 'writing',
    setNumber: 18,
    part: 2,
    questionNumber: 1,
    promptTitle: 'Writing Part 2: Customer Service Response',
    stimulusText: 'Customer Message Context:\nTo: Customer Service\nFrom: Chloe\nMessage: Hello, I bought a wooden bookshelf from your furniture store, and when we opened the box, one of the main panels was cracked. This is very disappointing. Please send someone to pick it up and give me my money back.',
    promptText: 'Reply to Chloe:\n• apologize for the damaged furniture piece delivered to her home\n• explain how free home pickup and replacement can be scheduled this week\n• persuade her to accept a replacement panel plus a free assembly service\n\nRequirement: Write at least 50 words.',
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 18 Part 2'
  },

  // ==========================================
  // SET 19
  // ==========================================
  {
    id: 'wrt_s19_p1_1',
    skill: 'writing',
    setNumber: 19,
    part: 1,
    questionNumber: 1,
    promptTitle: 'Writing Part 1: Job Application',
    stimulusText: 'Job Ad Context:\nRe: Sports Club Assistant\nDescription: A tennis and badminton club is looking for an Assistant to manage court bookings, rent out equipment, and help keep the clubhouse clean. Good customer service skills are necessary.',
    promptText: "Reply to this ad to apply for the job:\n• say why you are interested in applying\n• explain why you think you'd be great at this job\n• ask for an interview\n\nRequirement: Write at least 50 words.",
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 19 Part 1'
  },
  {
    id: 'wrt_s19_p2_1',
    skill: 'writing',
    setNumber: 19,
    part: 2,
    questionNumber: 1,
    promptTitle: 'Writing Part 2: Customer Service Response',
    stimulusText: "Customer Message Context:\nTo: Customer Service\nFrom: Nathan\nMessage: Hi, my annual magazine subscription renewed automatically yesterday without my permission, and my credit card was charged $120. I didn't want to renew. Please cancel the subscription and refund my money immediately.",
    promptText: 'Reply to Nathan:\n• apologize for any confusion regarding the automatic renewal policy\n• explain the cancellation steps and how the refund will be transferred back to his card\n• offer a discounted quarterly plan if he changes his mind\n\nRequirement: Write at least 50 words.',
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 19 Part 2'
  },

  // ==========================================
  // SET 20
  // ==========================================
  {
    id: 'wrt_s20_p1_1',
    skill: 'writing',
    setNumber: 20,
    part: 1,
    questionNumber: 1,
    promptTitle: 'Writing Part 1: Job Application',
    stimulusText: 'Job Ad Context:\nRe: Data Entry Assistant\nDescription: An educational software company is looking for a Data Entry Assistant to input student information and test scores into a digital database. Good typing speed and accuracy are required.',
    promptText: "Reply to this ad to apply for the job:\n• say why you are interested in applying\n• explain why you think you'd be great at this job\n• ask for an interview\n\nRequirement: Write at least 50 words.",
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 20 Part 1'
  },
  {
    id: 'wrt_s20_p2_1',
    skill: 'writing',
    setNumber: 20,
    part: 2,
    questionNumber: 1,
    promptTitle: 'Writing Part 2: Customer Service Response',
    stimulusText: 'Customer Message Context:\nTo: Customer Service\nFrom: Megan\nMessage: Hello, I signed up for an online photography course on your platform last week, but the video lectures keep freezing and won\'t play properly. This is unwatchable, so I want to cancel my enrollment and get a full refund.',
    promptText: 'Reply to Megan:\n• apologize for the video streaming issues on the platform\n• explain that the technical team has fixed the server bug causing the freeze\n• offer a free bonus module and extended course access to persuade her to stay\n\nRequirement: Write at least 50 words.',
    minWords: 50,
    inQuest: true,
    active: true,
    sourceTrace: 'Writing Question Bank Set 20 Part 2'
  }
];
