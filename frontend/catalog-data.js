const test1Topics = ['Mô tả tranh', 'Hỏi đáp', 'Hội thoại', 'Bài nói ngắn', 'Hoàn thành câu', 'Hoàn thành đoạn văn', 'Đọc hiểu'];

const ets2022Test1 = Object.fromEntries([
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
].map(([part, section, length]) => {
  const id = `ets-2022-test-1-part-${part}${section ? `-phan-${section}` : ''}`;
  return [id, {
    title: `Part ${part}${section ? ` Phần ${section}` : ''}`,
    topic: test1Topics[part - 1],
    length,
    image: 'ets',
  }];
}));

const ets2022Test1Ids = Object.keys(ets2022Test1);

export const lessons = {
  ...ets2022Test1,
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
  { id: 'listening', title: 'Làm chủ Listening Part 1–4', level: '550', count: 18, duration: '4 giờ 40 phút', description: 'Luyện nghe hội thoại và bài nói ngắn, nắm vững cách bắt từ khóa và né bẫy phát âm.', lessons: ['picture', 'objects', 'yesno', 'questions', 'keywords', 'notices'] },
  { id: 'grammar', title: 'Ngữ pháp & Từ vựng Part 5–6', level: '550', count: 16, duration: '3 giờ 50 phút', description: 'Tổng hợp các chủ điểm ngữ pháp thường gặp gồm từ loại, thì động từ và mệnh đề quan hệ.', lessons: ['grammar', 'vocabulary'] },
  { id: 'reading', title: 'Đọc hiểu Part 7 Tốc độ cao', level: '750', count: 14, duration: '4 giờ 05 phút', description: 'Luyện Skimming & Scanning để xử lý đoạn văn đơn, đôi và ba đoạn trong thời gian giới hạn.', lessons: ['reading'] },
  { id: 'ets', title: 'Giải đề thực chiến ETS 2024', level: '750', count: 20, duration: '7 giờ 30 phút', description: 'Chữa câu hỏi khó trong đề ETS và phân tích các bẫy paraphrase thường gặp.', lessons: ['ets'] },
  { id: 'vocabulary', title: '600 Từ vựng TOEIC Cốt lõi', level: '450', count: 15, duration: '2 giờ 55 phút', description: 'Học từ vựng văn phòng, hợp đồng và tài chính qua ví dụ ngữ cảnh trong video.', lessons: ['vocabulary'] },
];

export const courseGroups = [
  { id: 'toeic-2022', title: 'TOEIC 2022', courseIds: ['ets-2022-test-1'] },
  { id: 'toeic-2023', title: 'TOEIC 2023', courseIds: [] },
  { id: 'chien-thuat-lam-bai', title: 'Chiến Thuật Làm Bài', courseIds: ['foundation', 'listening', 'reading'] },
  { id: 'on-ngu-phap', title: 'Ôn Ngữ Pháp', courseIds: ['grammar'] },
];

export const featuredLessons = [
  ['listening', 'questions'], ['grammar', 'grammar'], ['listening', 'keywords'],
  ['reading', 'reading'], ['ets', 'ets'], ['listening', 'picture'],
];
