import mongoose from 'mongoose';
import News from '../models/News.js';
import { connectDB } from '../config/db.js';
const places = [['India','Uttar Pradesh','Maharajganj','महाराजगंज'],['India','Uttar Pradesh','Gorakhpur','गोरखपुर'],['India','Delhi','','दिल्ली'],
 ['India','Maharashtra','','महाराष्ट्र'],['India','Bihar','','बिहार'],['India','Rajasthan','','राजस्थान'],['India','','','भारत'],['Japan','','','जापान'],['United Kingdom','','','ब्रिटेन'],['USA','','','अमेरिका']];
const topics = [['Politics','जनसंवाद कार्यक्रम की घोषणा'],['Crime','साइबर सुरक्षा अभियान शुरू'],['Business','कारोबार मेले की तैयारी'],['Sports','युवा खेल प्रतियोगिता'],
 ['Technology','डिजिटल सेवा केंद्र का परीक्षण'],['Entertainment','सांस्कृतिक महोत्सव की तैयारी'],['Education','पुस्तकालय विस्तार पर चर्चा'],['Health','स्वास्थ्य शिविर की योजना']];
await connectDB();
await News.init();
await News.deleteMany({ isDemo: true });
await News.insertMany(Array.from({ length: 80 }, (_, i) => {
  const [country, state, district, place] = places[i % 10];
  const [category, line] = topics[(i + Math.floor(i / 10)) % 8];
  return { title: `[डेमो] ${place}: ${line}`, slug: `demo-${i + 1}`, summary: 'काल्पनिक नमूना समाचार, वास्तविक घटना नहीं।',
    content: `DEMO / SAMPLE\n\n${place} की यह खबर केवल परीक्षण के लिए है। इसमें बताया गया कार्यक्रम वास्तविक नहीं है।`,
    featuredImage: `https://picsum.photos/seed/bd${i}/640/400`, category, country, state, district, author: 'डेमो डेस्क', language: 'hi',
    status: 'published', isDemo: true, publishedAt: new Date(Date.now() - i * 36e5), isBreaking: i < 6, isTrending: i % 7 === 0, isFeatured: i % 9 === 0 };
}));
console.log('Seeded 80 demo articles');
await mongoose.disconnect();
