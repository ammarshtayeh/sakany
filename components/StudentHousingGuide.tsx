import { ArrowRight } from "lucide-react";

const steps = [
  {
    title: "ابحث وقارن",
    desc: "تصفح سكنات الشباب والطالبات في نابلس وقارن الصور والخدمات والسعر.",
    step: "01",
  },
  {
    title: "اتصل مباشرة",
    desc: "تواصل مع صاحب السكن عبر الواتساب أو الهاتف من غير وسيط.",
    step: "02",
  },
  {
    title: "عاين واحجز",
    desc: "شوف السكن على الأرض، وبعدها كمّل الحجز مع المالك.",
    step: "03",
  },
];

const reviews = [
  {
    name: "أحمد منصور",
    major: "هندسة حاسوب",
    text: "أفضل منصة وفرت علي تعب البحث في شوارع رفيديا. الصور مطابقة تماماً للواقع والتعامل كان جداً راقي.",
  },
  {
    name: "سارة العبد",
    major: "طب بشري",
    text: "كطالبة مغتربة، كان يهمني جداً عامل الأمان. سكنو ساعدتني ألاقي سكن مريح وقريب جداً من المجمع الطبي.",
  },
  {
    name: "محمد خالد",
    major: "حقوق",
    text: "سهولة التواصل مع أصحاب السكنات ميزة خرافية. حجزت سكني وأنا لسا في البيت قبل ما يبدأ الفصل.",
  },
];

const questions = [
  {
    q: "هل التصفح والتواصل مجاني للطلاب؟",
    a: "نعم. تصفح السكن والتواصل مع صاحبه مجاني للطلاب.",
  },
  {
    q: "كيف أتأكد أن الصور مطابقة للواقع؟",
    a: "فريق سكنو يعاين ويصوّر أغلب السكنات المعروضة قبل النشر.",
  },
  {
    q: "هل يوجد سكن قريب من الحرم الجديد؟",
    a: "نعم. في سكنات على شارع تونس والأكاديمية، قريبة من الحرم الجديد لجامعة النجاح.",
  },
];

export default function StudentHousingGuide() {
  return (
    <div className="border-t border-border bg-slate-50">
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-5 lg:px-6">
        <h2 className="mb-1 text-2xl font-bold text-slate-900">كيف تلاقي سكنك</h2>
        <p className="mb-4 max-w-2xl text-sm font-semibold text-slate-600">
          ثلاث خطوات لسكن الطلاب في نابلس، من البحث لحد الحجز.
        </p>
        <div className="grid gap-3 md:grid-cols-3">
          {steps.map((item) => (
            <article key={item.step} className="rounded-2xl border border-border bg-white p-4">
              <p className="mb-2 text-sm font-bold text-primary">{item.step}</p>
              <h3 className="mb-1 text-lg font-bold text-slate-900">{item.title}</h3>
              <p className="text-sm font-semibold leading-relaxed text-slate-600">{item.desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-5 lg:px-6">
        <h2 className="mb-4 text-2xl font-bold text-slate-900">ماذا يقول الطلاب</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {reviews.map((item) => (
            <article key={item.name} className="rounded-2xl border border-border bg-white p-4">
              <p className="mb-3 text-sm font-semibold leading-relaxed text-slate-700">“{item.text}”</p>
              <p className="text-sm font-bold text-slate-900">{item.name}</p>
              <p className="text-xs font-semibold text-slate-500">{item.major}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-10 sm:px-5">
        <h2 className="mb-3 text-2xl font-bold text-slate-900">أسئلة الطلاب</h2>
        <div className="space-y-2">
          {questions.map((item) => (
            <details key={item.q} className="rounded-xl border border-border bg-white px-4 py-3">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-slate-900">
                {item.q}
                <ArrowRight size={16} className="shrink-0" />
              </summary>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-slate-600">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
