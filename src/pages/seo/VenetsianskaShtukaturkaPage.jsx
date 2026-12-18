import { SeoLandingPage } from './SeoLandingTemplate.jsx'

const faqs = [
  {
    q: 'Яку венеціанську штукатурку OIKOS обрати?',
    a: 'Для класичного глянцевого мармуру — Marmorino Naturale або Stucco Romano, для золотистих відблисків — Aureum, для глибокого венеціанського ефекту — Duca di Venezia, для фактури каменю — Travertino Romano. Підкажемо варіант під ваш інтерʼєр.',
  },
  {
    q: 'Чи потрібно захищати венеціанську штукатурку?',
    a: 'Так, зазвичай поверх неї наносять захисне покриття або віск — наприклад, Cera per Stucco, Protettivo per Stucco e Marmorino чи Finitura Autolucidante для Marmorino Naturale. Це додає блиску й захищає поверхню.',
  },
  {
    q: 'Чи наносите ви венеціанську штукатурку?',
    a: 'Так. Гільдія Декора — сертифікований аплікатор OIKOS, наносимо венеціанську штукатурку у Києві та області. Консультація безкоштовна.',
  },
]

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.q,
    acceptedAnswer: { '@type': 'Answer', text: faq.a },
  })),
}

export default function VenetsianskaShtukaturkaPage() {
  return (
    <SeoLandingPage
      title="Венеціанська штукатурка OIKOS — купити у Києві"
      h1="Венеціанська штукатурка OIKOS у Києві"
      description="Венеціанська штукатурка OIKOS у Києві: Marmorino Naturale, Stucco Romano, Aureum, Duca di Venezia, Travertino Romano. Продаж, захисні покриття та нанесення від сертифікованого аплікатора."
      keywords="венеціанська штукатурка Київ, купити венеціанську штукатурку, венеціанська штукатурка OIKOS, марморино, Marmorino Naturale, Stucco Romano, нанесення венеціанської штукатурки"
      canonicalPath="/venetsianska-shtukaturka-kyiv/"
      badge="Офіційний дилер і сертифікований аплікатор OIKOS"
      intro="Венеціанська штукатурка створює на стіні ефект полірованого мармуру або натурального каменю. У Гільдії Декора — італійські штукатурки OIKOS на основі натурального вапна, захисні покриття до них і нанесення нашими майстрами."
      productLink="/products/"
      productLinkText="Перейти в каталог OIKOS →"
      sections={[
        {
          heading: 'Marmorino Naturale та Stucco Romano',
          text: 'Marmorino Naturale — штукатурка з натурального вапна з мармуровим пилом, що дає матовий або глянцевий ефект мармуру. Stucco Romano — штукатурка на основі білого вапна в давньоримській традиції.',
        },
        {
          heading: 'Aureum і Duca di Venezia',
          text: 'Aureum — штукатурка на натуральному вапні із золотистими відблисками, від глянцевої до матової поверхні. Duca di Venezia — венеційська декоративна фарба з глибоким ефектом і широкою палітрою відтінків.',
        },
        {
          heading: 'Raffaello Decorstucco і Travertino Romano',
          text: 'Raffaello Decorstucco — класична штукатурка на натуральному вапні з глянцевим, напівглянцевим або матовим фінішем. Travertino Romano відтворює фактуру натурального травертину.',
        },
        {
          heading: 'Захист і нанесення',
          text: 'Для захисту та блиску використовують віск Cera per Stucco, Protettivo per Stucco e Marmorino або дзеркальне покриття Finitura Autolucidante. Ми сертифікований аплікатор OIKOS і можемо нанести штукатурку «під ключ».',
        },
      ]}
      faqs={faqs}
      addressBlock
      jsonLd={jsonLd}
    />
  )
}
