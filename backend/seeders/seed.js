import mongoose from 'mongoose';
import News from '../models/News.js';
import { connectDB } from '../config/db.js';
const places = [['India','Uttar Pradesh','Maharajganj','Maharajganj','महाराजगंज'],['India','Uttar Pradesh','Gorakhpur','Gorakhpur','गोरखपुर'],['India','Delhi','','Delhi','दिल्ली'],
 ['India','Maharashtra','','Maharashtra','महाराष्ट्र'],['India','Bihar','','Bihar','बिहार'],['India','Rajasthan','','Rajasthan','राजस्थान'],['India','','','India','भारत'],['Japan','','','Japan','जापान'],['United Kingdom','','','United Kingdom','ब्रिटेन'],['USA','','','United States','अमेरिका']];
const topics = [['Politics','public dialogue programme announced','जनसंवाद कार्यक्रम की घोषणा'],['Crime','cyber safety campaign begins','साइबर सुरक्षा अभियान शुरू'],['Business','trade fair preparations underway','कारोबार मेले की तैयारी'],['Sports','youth sports competition announced','युवा खेल प्रतियोगिता'],
 ['Technology','digital service centre pilot launched','डिजिटल सेवा केंद्र का परीक्षण'],['Entertainment','cultural festival preparations begin','सांस्कृतिक महोत्सव की तैयारी'],['Education','library expansion plan discussed','पुस्तकालय विस्तार पर चर्चा'],['Health','community health camp planned','स्वास्थ्य शिविर की योजना']];
await connectDB();
await News.init();
await News.deleteMany({ isDemo: true });
await News.insertMany(Array.from({ length: 40 }, (_, i) => {
  const [country, state, district, placeEn, placeHi] = places[i % 10];
  const [category, lineEn, lineHi] = topics[(i + Math.floor(i / 10)) % 8];
  const common = { featuredImage: `https://picsum.photos/seed/ct${i}/640/400`, category, country, state, district, status: 'published', isDemo: true, publishedAt: new Date(Date.now() - i * 36e5), isBreaking: i < 6, isTrending: i % 7 === 0, isFeatured: i % 9 === 0 };
  return [
    { ...common, title: `[Demo] ${placeEn}: ${lineEn}`, slug: `demo-en-${i + 1}`, summary: 'Sample news for demonstration purposes only. This is not a real event.', content: `DEMO / SAMPLE\n\nThis ${placeEn} report is sample content for testing CT News. The event described is fictional.`, author: 'CT News Desk', language: 'en' },
    { ...common, title: `[डेमो] ${placeHi}: ${lineHi}`, slug: `demo-hi-${i + 1}`, summary: 'काल्पनिक नमूना समाचार, वास्तविक घटना नहीं।', content: `डेमो / नमूना\n\n${placeHi} की यह खबर केवल CT News के परीक्षण के लिए है। इसमें बताया गया कार्यक्रम वास्तविक नहीं है।`, author: 'CT News डेस्क', language: 'hi' },
  ];
}).flat());
console.log('Seeded 80 bilingual demo articles');
await mongoose.disconnect();
