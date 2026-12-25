import { useLanguage } from '../language.jsx';

export default function About() {
  const { language } = useLanguage();
  const content = language === 'hi'
    ? { title: 'हमारे बारे में', intro: 'भारत दृष्टि भारत और दुनिया की महत्वपूर्ण खबरों को सरल, उपयोगी और जिम्मेदार तरीके से प्रस्तुत करने वाला डिजिटल समाचार मंच है।', mission: 'हमारा उद्देश्य', text: 'हम पाठकों तक समय पर समाचार, तस्वीरें, वीडियो, शॉर्ट्स और स्थानीय अपडेट पहुँचाना चाहते हैं। सभी प्रकाशित सामग्री संपादकीय टीम द्वारा प्रबंधित की जाती है।' }
    : { title: 'About Us', intro: 'Bharat Drishti is a digital news platform that presents important news from India and around the world in a clear, useful, and responsible way.', mission: 'Our mission', text: 'We aim to bring readers timely news, images, videos, shorts, and local updates. All published content is managed by the editorial team.' };
  return <section className="mx-auto max-w-3xl"><h1 className="border-b-4 border-brand pb-2 text-3xl font-extrabold text-navy">{content.title}</h1><p className="mt-6 text-xl leading-relaxed">{content.intro}</p><h2 className="mt-8 text-2xl font-bold text-navy">{content.mission}</h2><p className="mt-3 leading-relaxed">{content.text}</p></section>;
}
