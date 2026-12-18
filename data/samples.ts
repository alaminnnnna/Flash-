export interface SampleText {
  id: string;
  title: string;
  language: string;
  summary: string;
  text: string;
}

export const SAMPLE_TEXTS: SampleText[] = [
  {
    id: 'sample-english',
    title: 'The Mechanics of Calm Focus',
    language: 'English',
    summary: 'Short essay on how eye fixation removes saccadic fatigue.',
    text: `Every time you read a printed page, your eyes perform hundreds of tiny, rapid jumps called saccades. Between each jump, your gaze pauses briefly on a cluster of letters for about 200 to 250 milliseconds. Nearly a third of your reading time is spent simply moving your eyes from word to word and sweeping back to the start of the next line.

Rapid Serial Visual Presentation removes eye movement entirely. By flashing one word at a time at a single fixed position, your visual cortex can focus purely on recognition and meaning. Even more helpful is the Optimal Recognition Point: the slightly left-of-center letter where the eye naturally locks onto a word's shape.

When that focal letter stays anchored on the exact same vertical axis, your brain decodes unfamiliar terms, numbers like 1,440 or 2026, and long sentences without losing rhythm. Natural pauses at commas, semicolons, and paragraph breaks give working memory room to breathe, turning speed reading from a frantic race into calm, sustained comprehension.`,
  },
  {
    id: 'sample-bangla',
    title: 'গতিশীল পাঠ ও মনোযোগের শিল্প',
    language: 'বাংলা',
    summary: 'বাংলা যুক্তাক্ষর ও বিরামচিহ্নসহ দ্রুত পঠনের একটি সংক্ষিপ্ত অনুচ্ছেদ।',
    text: `মানুষের মস্তিষ্ক যখন কোনো লেখা পড়ে, তখন চোখ এক শব্দ থেকে অন্য শব্দে দ্রুত লাফিয়ে চলে। এই চোখের নড়াচড়া আমাদের পঠনগতির একটি বড় অংশ নষ্ট করে দেয়। অথচ প্রতিটি শব্দের ঠিক একটি নির্দিষ্ট অক্ষরে দৃষ্টি স্থির রাখলে মস্তিষ্ক অনেক দ্রুত অর্থ অনুধাবন করতে পারে।

বাংলা ভাষার ক্ষেত্রে যুক্তাক্ষর ও স্বরচিহ্নগুলো অক্ষুণ্ণ রাখা অত্যন্ত জরুরি। বিজ্ঞান, শিক্ষা, কিংবা সাহিত্যের জটিল শব্দগুলো যদি ভেঙে না গিয়ে অখণ্ড রূপে চোখের সামনে ভেসে ওঠে, তবে পড়ার ছন্দ বজায় থাকে।

বিরামচিহ্ন যেমন কমা, দাঁড়ি এবং অনুচ্ছেদের বিরতি আমাদের চিন্তাকে গুছিয়ে নেওয়ার সুযোগ দেয়। ধীরস্থির মনোযোগের সাথে অনুশীলন করলে প্রতিদিন কয়েক হাজার শব্দ সহজেই পড়ে ফেলা সম্ভব।`,
  },
  {
    id: 'sample-classic',
    title: 'Walden — Where I Lived (Thoreau)',
    language: 'Classic',
    summary: 'Public domain prose excerpt by Henry David Thoreau.',
    text: `I went to the woods because I wished to live deliberately, to front only the essential facts of life, and see if I could not learn what it had to teach, and not, when I came to die, discover that I had not lived. I did not wish to live what was not life, living is so dear; nor did I wish to practise resignation, unless it was quite necessary.

I wanted to live deep and suck out all the marrow of life, to live so sturdily and Spartan-like as to put to rout all that was not life, to cut a broad swath and shave close, to drive life into a corner, and reduce it to its lowest terms.

Our life is frittered away by detail. An honest man has hardly need to count more than his ten fingers, or in extreme cases he may add his ten toes, and lump the rest. Simplicity, simplicity, simplicity! I say, let your affairs be as two or three, and not a hundred or a thousand.`,
  },
];
