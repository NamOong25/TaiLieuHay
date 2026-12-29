const test1Topics = ['Mô tả tranh', 'Hỏi đáp', 'Hội thoại', 'Bài nói ngắn', 'Hoàn thành câu', 'Hoàn thành đoạn văn', 'Đọc hiểu'];

const ets2022Lessons = (test, rows) => Object.fromEntries(rows.map(([part, section, length]) => {
  const id = `ets-2022-test-${test}-part-${part}${section ? `-phan-${section}` : ''}`;
  const combined = part === '1-2';
  return [id, {
    title: combined ? 'Part 1 & Part 2' : `Part ${part}${section ? ` Phần ${section}` : ''}`,
    topic: combined ? 'Mô tả tranh và hỏi đáp' : test1Topics[part - 1],
    length,
    image: 'ets',
  }];
}));

const ets2022Test1 = ets2022Lessons(1, [
  [1, null, '11:05'],
  [2, null, '34:47'],
  [3, 1, '01:03:28'],
  [3, 2, '01:38:25'],
  [4, 1, '01:12:43'],
  [4, 2, '01:13:56'],
  [5, null, '02:01:24'],
  [6, null, '01:13:07'],
  [7, 1, '01:16:25'],
  [7, 2, '01:18:36'],
  [7, 3, '01:18:09'],
  [7, 4, '56:03'],
  [7, 5, '01:11:21'],
]);
const ets2022Test1Ids = Object.keys(ets2022Test1);

const ets2022Test2 = ets2022Lessons(2, [
  ['1-2', null, '01:21:08'],
  [3, 1, '01:10:50'],
  [3, 2, '01:37:25'],
  [4, null, '01:48:58'],
  [5, null, '01:20:53'],
  [6, null, '01:03:14'],
  [7, 1, '01:11:45'],
  [7, 2, '01:12:48'],
  [7, 3, '01:10:31'],
  [7, 4, '43:00'],
]);
const ets2022Test2Ids = Object.keys(ets2022Test2);

const ets2022Test3 = ets2022Lessons(3, [
  ['1-2', null, '01:04:11'],
  [3, 1, '01:08:08'],
  [3, 2, '01:10:46'],
  [4, 1, '01:40:08'],
  [5, null, '01:24:12'],
  [6, null, '01:04:12'],
  [7, 1, '01:20:18'],
  [7, 2, '01:33:35'],
  [7, 3, '01:08:34'],
  [7, 4, '57:51'],
]);
const ets2022Test3Ids = Object.keys(ets2022Test3);

const ets2022Test4 = ets2022Lessons(4, [
  [1, null, '23:39'],
  [2, null, '39:28'],
  [3, 1, '01:03:34'],
  [3, 2, '01:20:34'],
  [4, 1, '01:02:26'],
  [4, 2, '56:24'],
  [5, null, '01:16:22'],
  [6, null, '42:39'],
  [7, 1, '01:13:58'],
  [7, 2, '01:07:03'],
  [7, 3, '01:23:24'],
  [7, 4, '01:14:44'],
]);
const ets2022Test4Ids = Object.keys(ets2022Test4);

const ets2022Test5 = ets2022Lessons(5, [
  [1, null, '28:57'],
  [2, null, '01:06:12'],
  [3, 1, '01:19:08'],
  [3, 2, '01:14:15'],
  [4, 1, '01:12:27'],
  [4, 2, '01:02:52'],
  [5, null, '01:10:17'],
  [6, null, '47:11'],
  [7, 1, '01:17:35'],
  [7, 2, '01:15:03'],
  [7, 3, '13:59'],
  [7, 4, '01:09:18'],
  [7, 5, '46:17'],
]);
const ets2022Test5Ids = Object.keys(ets2022Test5);

const ets2022Test6 = ets2022Lessons(6, [
  [1, null, '14:59'],
  [2, null, '59:07'],
  [3, 1, '01:11:55'],
  [3, 2, '01:16:00'],
  [4, null, '01:28:50'],
  [5, null, '01:02:50'],
  [6, null, '01:06:51'],
  [7, 1, '01:15:10'],
  [7, 2, '01:21:29'],
  [7, 3, '01:04:38'],
]);
const ets2022Test6Ids = Object.keys(ets2022Test6);

const ets2022Test7 = ets2022Lessons(7, [
  ['1-2', null, '01:02:14'],
  [3, 1, '01:19:10'],
  [3, 2, '01:24:58'],
  [4, 1, '53:55'],
  [4, 2, '01:01:25'],
  [5, 1, '01:18:50'],
  [5, 2, '59:59'],
  [6, null, '01:05:43'],
  [7, 1, '01:14:25'],
  [7, 2, '01:35:38'],
  [7, 3, '01:20:41'],
  [7, 4, '22:42'],
]);
const ets2022Test7Ids = Object.keys(ets2022Test7);

const ets2022Test8 = ets2022Lessons(8, [
  ['1-2', null, '01:04:33'],
  [3, 1, '01:12:40'],
  [3, 2, '01:17:21'],
  [4, 1, '01:01:49'],
  [4, 2, '01:16:18'],
  [5, 1, '01:03:50'],
  [5, 2, '01:19:17'],
  [6, null, '01:06:18'],
  [7, 1, '01:23:38'],
  [7, 2, '01:16:37'],
  [7, 3, '01:17:56'],
  [7, 4, '57:20'],
]);
const ets2022Test8Ids = Object.keys(ets2022Test8);

const ets2022Test9 = ets2022Lessons(9, [
  [1, null, '01:06:39'],
  [2, null, null],
  [3, 1, '01:04:59'],
  [3, 2, '36:54'],
  [4, null, '01:32:23'],
  [5, null, '02:01:01'],
  [6, null, '01:06:56'],
  [7, 1, '01:09:45'],
  [7, 2, '01:22:50'],
  [7, 3, '01:16:14'],
]);
const ets2022Test9Ids = Object.keys(ets2022Test9);

const ets2022Test10 = ets2022Lessons(10, [
  ['1-2', null, '54:49'],
  [3, 1, '01:03:55'],
  [3, 2, '01:18:11'],
  [4, 1, '01:30:15'],
  [5, null, '01:25:16'],
  [6, null, '55:31'],
  [7, 1, '49:45'],
  [7, 2, '01:27:14'],
  [7, 3, '01:04:07'],
]);
const ets2022Test10Ids = Object.keys(ets2022Test10);

const strategyParts = [
  {
    part: 1, title: "Chiến thuật Part 1 – Mô tả tranh", duration: "29 phút",
    description: "Cách quan sát tranh, nghe từ khóa và chọn câu mô tả phù hợp.",
    items: [
      ["18", "Chiến thuật làm bài phần nghe Toeic Part 1", "28:36"],
    ],
  },
  {
    part: 2, title: "Chiến thuật Part 2 – Hỏi đáp", duration: "6 giờ 18 phút",
    description: "Cách nghe và chọn câu trả lời phù hợp cho từng dạng câu hỏi và câu trần thuật.",
    items: [
      ["25", "Câu trần thuật", "08:53"],
      ["24", "Câu hỏi gián tiếp, lựa chọn, đề nghị", "01:23:53"],
      ["23", "Câu hỏi Yes/No, phủ định, câu hỏi đuôi, câu hỏi gián tiếp", "58:46"],
      ["22", "Câu hỏi What, which", "29:02"],
      ["21-1", "Câu hỏi Why", "22:55"],
      ["21", "Câu hỏi How, When", "01:00:18"],
      ["20", "Câu hỏi Who, When, Where", "45:52"],
      ["19", "Video tổng quát chiến thuật nghe Part 2 và các đáp án luôn đúng", "01:07:51"],
    ],
  },
  {
    part: 3, title: "Chiến thuật Part 3 – Hội thoại", duration: "1 giờ 11 phút",
    description: "Cách đọc trước câu hỏi và xác định thông tin cần nghe trong đoạn hội thoại.",
    items: [
      ["26", "Chiến thuật làm bài nghe Toeic Part 3", "01:10:50"],
    ],
  },
  {
    part: 4, title: "Chiến thuật Part 4 – Bài nói ngắn", duration: "1 giờ 49 phút",
    description: "Cách xác định ngữ cảnh và theo dõi thông tin trong bài nói ngắn.",
    items: [
      ["27", "Chiến thuật làm bài nghe Toeic Part 4", "01:48:58"],
    ],
  },
  {
    part: 5, title: "Chiến thuật Part 5 – Hoàn thành câu", duration: "1 giờ 19 phút",
    description: "Cách nhận diện dạng câu hỏi và chọn từ phù hợp để hoàn thành câu.",
    items: [
      ["28", "Chiến thuật làm bài Part 5", "01:18:50"],
    ],
  },
  {
    part: 6, title: "Chiến thuật Part 6 – Hoàn thành đoạn văn", duration: "1 giờ 13 phút",
    description: "Cách dựa vào cấu trúc và ngữ cảnh để điền từ hoặc câu còn thiếu.",
    items: [
      ["29", "Chiến thuật làm bài Part 6", "01:13:07"],
    ],
  },
  {
    part: 7, title: "Chiến thuật Part 7 – Đọc hiểu", duration: "4 giờ 09 phút",
    description: "Cách tìm thông tin, đối chiếu đáp án và xử lý các dạng câu hỏi đọc hiểu thường gặp.",
    items: [
      ["30", "Chiến thuật làm bài Part 7 Toeic P1", "01:21:19"],
      ["31", "Chiến thuật làm bài Part 7 Toeic P2", "01:08:57"],
      ["32", "Các dạng Part 7 trúng tủ bắt buộc phải biết phần 1", "31:46"],
      ["33", "Các dạng Part 7 trúng tủ bắt buộc phải biết phần 2", "01:06:32"],
    ],
  },
];

const strategyCourseId = (part) => `chien-thuat-part-${part}`;
const strategyLessonId = (part, number) => `${strategyCourseId(part)}-bai-${number}`;
const strategyLessons = Object.fromEntries(strategyParts.flatMap(({ part, items }) => {
  const listening = part <= 4;
  return items.map(([number, title, length]) => [strategyLessonId(part, number), {
    title, length, topic: `Part ${part} · ${test1Topics[part - 1]}`,
    group: listening ? 'listening' : 'reading', image: listening ? 'listening' : 'reading',
  }]);
}));
const strategyCourses = strategyParts.map(({ part, title, description, duration, items }) => ({
  id: strategyCourseId(part), title, description, duration, count: items.length,
  lessons: items.map(([number]) => strategyLessonId(part, number)),
}));

export const lessons = {
  ...ets2022Test1,
  ...ets2022Test2,
  ...ets2022Test3,
  ...ets2022Test4,
  ...ets2022Test5,
  ...ets2022Test6,
  ...ets2022Test7,
  ...ets2022Test8,
  ...ets2022Test9,
  ...ets2022Test10,
  ...strategyLessons,
  'on-ngu-phap-bai-4': { title: "Cấu trúc câu đơn - Cụm danh từ", topic: 'Ngữ pháp', group: 'reading', length: '01:22:10', image: 'grammar' },
  'on-ngu-phap-bai-5': { title: "Danh từ", topic: 'Ngữ pháp', group: 'reading', length: '01:30:07', image: 'grammar' },
  'on-ngu-phap-bai-6': { title: "Tính từ", topic: 'Ngữ pháp', group: 'reading', length: '01:21:16', image: 'grammar' },
  'on-ngu-phap-bai-7': { title: "Động từ chia thì chủ động", topic: 'Ngữ pháp', group: 'reading', length: '01:15:08', image: 'grammar' },
  'on-ngu-phap-bai-8': { title: "Động từ chia thì bị động", topic: 'Ngữ pháp', group: 'reading', length: '01:18:11', image: 'grammar' },
  'on-ngu-phap-bai-8-1': { title: "Bài Tập - Động từ chia thì bị động", topic: 'Ngữ pháp', group: 'reading', length: '01:19:55', image: 'grammar' },
  'on-ngu-phap-bai-9': { title: "Sự hòa hợp giữa chủ ngữ và V thì", topic: 'Ngữ pháp', group: 'reading', length: '01:08:20', image: 'grammar' },
  'on-ngu-phap-bai-10': { title: "Tính từ phân từ, mệnh đề phân từ", topic: 'Ngữ pháp', group: 'reading', length: '01:10:28', image: 'grammar' },
  'on-ngu-phap-bai-11': { title: "Trạng từ, đại từ", topic: 'Ngữ pháp', group: 'reading', length: '01:09:12', image: 'grammar' },
  'on-ngu-phap-bai-12': { title: "Giới từ", topic: 'Ngữ pháp', group: 'reading', length: '59:50', image: 'grammar' },
  'on-ngu-phap-bai-13': { title: "Liên từ", topic: 'Ngữ pháp', group: 'reading', length: '01:09:44', image: 'grammar' },
  'on-ngu-phap-bai-14': { title: "So sánh", topic: 'Ngữ pháp', group: 'reading', length: '01:03:50', image: 'grammar' },
  'on-ngu-phap-bai-15': { title: "Câu Điều Kiện", topic: 'Ngữ pháp', group: 'reading', length: '01:13:59', image: 'grammar' },
  'on-ngu-phap-bai-16': { title: "Mệnh Đề Quan Hệ", topic: 'Ngữ pháp', group: 'reading', length: '01:15:52', image: 'grammar' },
  'on-ngu-phap-bai-17': { title: "Rút gọn mệnh đề quan hệ", topic: 'Ngữ pháp', group: 'reading', length: '01:12:33', image: 'grammar' },
  picture: { title: '40 động tác tả người hay gặp', topic: 'Part 1 · Mô tả tranh', group: 'listening', length: '09:30', image: 'study', teacher: 'Cô Thảo Vy' },
  objects: { title: 'Nghe tranh tả vật và không gian', topic: 'Part 1 · Mô tả tranh', group: 'listening', length: '10:45', image: 'study', teacher: 'Cô Thảo Vy' },
  yesno: { title: 'Câu hỏi Yes/No và câu hỏi đuôi', topic: 'Part 2 · Listening', group: 'listening', length: '12:10', image: 'listening', teacher: 'Cô Minh Anh' },
  questions: { title: 'Chiến thuật nghe câu hỏi Wh- và né bẫy đồng âm', topic: 'Part 2 · Listening', group: 'listening', length: '14:25', image: 'listening', teacher: 'Cô Minh Anh', description: 'Nhận diện từ để hỏi ngay ở những giây đầu và loại trừ đáp án lặp âm trong TOEIC Part 2.' },
  keywords: { title: 'Kỹ thuật đọc trước câu hỏi và bắt từ khóa', topic: 'Part 3 · Hội thoại', group: 'listening', length: '16:10', image: 'audio', teacher: 'Cô Minh Anh' },
  notices: { title: 'Thông báo và tin nhắn thoại', topic: 'Part 4 · Bài nói ngắn', group: 'listening', length: '15:00', image: 'audio', teacher: 'Cô Minh Anh' },
  grammar: { title: 'Mẹo phân biệt từ loại và hậu tố trong 5 giây', topic: 'Part 5 · Ngữ pháp', group: 'reading', length: '11:50', image: 'grammar', teacher: 'Thầy Hoàng Nam' },
  reading: { title: 'Cách xử lý đoạn văn đôi và tra chéo thông tin', topic: 'Part 7 · Đọc hiểu', group: 'reading', length: '13:05', image: 'reading', teacher: 'Cô Thảo Vy' },
  ets: { title: 'Chữa chi tiết Test 01 — Listening Full', topic: 'Giải đề ETS 2024', group: 'ets', length: '22:40', image: 'ets', teacher: 'Thầy Hoàng Nam' },
  vocabulary: { title: 'Từ vựng văn phòng và hợp đồng', topic: 'Từ vựng TOEIC', group: 'reading', length: '12:30', image: 'grammar', teacher: 'Thầy Hoàng Nam' },
};

export const courses = [
  { id: 'ets-2022-test-1', title: 'ETS 2022 – Test 1', count: ets2022Test1Ids.length, duration: '15 giờ 09 phút', description: 'Luyện đề ETS TOEIC 2022 theo từng Part.', lessons: ets2022Test1Ids },
  { id: 'foundation', title: 'Nền tảng Nghe & Đọc TOEIC Cấp tốc', level: '450', count: 12, duration: '3 giờ 15 phút', description: 'Hệ thống lại ngữ pháp cốt lõi Part 5 và phản xạ nghe Part 1, Part 2 cho người mới bắt đầu.', lessons: ['picture', 'yesno', 'grammar'] },
  { id: 'ets-2022-test-2', title: 'ETS 2022 – Test 2', count: ets2022Test2Ids.length, duration: '12 giờ 41 phút', description: 'Luyện đề ETS TOEIC 2022 Test 2. Part 1 và Part 2 nằm trong cùng một video.', lessons: ets2022Test2Ids },
  { id: 'ets-2022-test-3', title: 'ETS 2022 – Test 3', count: ets2022Test3Ids.length, duration: '12 giờ 32 phút', description: 'Luyện đề ETS TOEIC 2022 Test 3. Part 1 và Part 2 nằm trong cùng một video.', lessons: ets2022Test3Ids },
  { id: 'ets-2022-test-4', title: 'ETS 2022 – Test 4', count: ets2022Test4Ids.length, duration: '12 giờ 24 phút', description: 'Luyện đề ETS TOEIC 2022 Test 4 theo từng Part.', lessons: ets2022Test4Ids },
  { id: 'ets-2022-test-5', title: 'ETS 2022 – Test 5', count: ets2022Test5Ids.length, duration: '13 giờ 04 phút', description: 'Luyện đề ETS TOEIC 2022 Test 5 theo từng Part.', lessons: ets2022Test5Ids },
  { id: 'ets-2022-test-6', title: 'ETS 2022 – Test 6', count: ets2022Test6Ids.length, duration: '11 giờ 02 phút', description: 'Luyện đề ETS TOEIC 2022 Test 6 theo từng Part.', lessons: ets2022Test6Ids },
  { id: 'ets-2022-test-7', title: 'ETS 2022 – Test 7', count: ets2022Test7Ids.length, duration: '13 giờ 40 phút', description: 'Luyện đề ETS TOEIC 2022 Test 7. Part 1 và Part 2 nằm trong cùng một video.', lessons: ets2022Test7Ids },
  { id: 'ets-2022-test-8', title: 'ETS 2022 – Test 8', count: ets2022Test8Ids.length, duration: '14 giờ 18 phút', description: 'Luyện đề ETS TOEIC 2022 Test 8. Part 1 và Part 2 nằm trong cùng một video.', lessons: ets2022Test8Ids },
  { id: 'ets-2022-test-9', title: 'ETS 2022 – Test 9', count: ets2022Test9Ids.length, duration: '11 giờ 18 phút', description: 'Luyện đề ETS TOEIC 2022 Test 9 theo từng Part. Video Part 2 đang thiếu.', lessons: ets2022Test9Ids },
  { id: 'ets-2022-test-10', title: 'ETS 2022 – Test 10', count: ets2022Test10Ids.length, duration: '10 giờ 29 phút', description: 'Luyện đề ETS TOEIC 2022 Test 10. Part 1 và Part 2 nằm trong cùng một video.', lessons: ets2022Test10Ids },
  ...strategyCourses,
  { id: 'listening', title: 'Làm chủ Listening Part 1–4', level: '550', count: 18, duration: '4 giờ 40 phút', description: 'Luyện nghe hội thoại và bài nói ngắn, nắm vững cách bắt từ khóa và né bẫy phát âm.', lessons: ['picture', 'objects', 'yesno', 'questions', 'keywords', 'notices'] },
  { id: 'grammar', title: 'Ngữ pháp chung', count: 15, duration: '18 giờ 31 phút', description: 'Ôn lại cấu trúc câu, từ loại, thì động từ, câu điều kiện và mệnh đề quan hệ.', lessons: ['on-ngu-phap-bai-4', 'on-ngu-phap-bai-5', 'on-ngu-phap-bai-6', 'on-ngu-phap-bai-7', 'on-ngu-phap-bai-8', 'on-ngu-phap-bai-8-1', 'on-ngu-phap-bai-9', 'on-ngu-phap-bai-10', 'on-ngu-phap-bai-11', 'on-ngu-phap-bai-12', 'on-ngu-phap-bai-13', 'on-ngu-phap-bai-14', 'on-ngu-phap-bai-15', 'on-ngu-phap-bai-16', 'on-ngu-phap-bai-17'] },
  { id: 'reading', title: 'Đọc hiểu Part 7 Tốc độ cao', level: '750', count: 14, duration: '4 giờ 05 phút', description: 'Luyện Skimming & Scanning để xử lý đoạn văn đơn, đôi và ba đoạn trong thời gian giới hạn.', lessons: ['reading'] },
  { id: 'ets', title: 'Giải đề thực chiến ETS 2024', level: '750', count: 20, duration: '7 giờ 30 phút', description: 'Chữa câu hỏi khó trong đề ETS và phân tích các bẫy paraphrase thường gặp.', lessons: ['ets'] },
  { id: 'vocabulary', title: '600 Từ vựng TOEIC Cốt lõi', level: '450', count: 15, duration: '2 giờ 55 phút', description: 'Học từ vựng văn phòng, hợp đồng và tài chính qua ví dụ ngữ cảnh trong video.', lessons: ['vocabulary'] },
];

export const courseGroups = [
  { id: 'toeic-2022', title: 'TOEIC 2022', courseIds: ['ets-2022-test-1', 'ets-2022-test-2', 'ets-2022-test-3', 'ets-2022-test-4', 'ets-2022-test-5', 'ets-2022-test-6', 'ets-2022-test-7', 'ets-2022-test-8', 'ets-2022-test-9', 'ets-2022-test-10'] },
  { id: 'toeic-2023', title: 'TOEIC 2023', courseIds: [] },
  { id: 'chien-thuat-lam-bai', title: 'Chiến Thuật Làm Bài', courseIds: strategyCourses.map(({ id }) => id) },
  { id: 'on-ngu-phap', title: 'Ôn Ngữ Pháp', courseIds: ['grammar'] },
];

