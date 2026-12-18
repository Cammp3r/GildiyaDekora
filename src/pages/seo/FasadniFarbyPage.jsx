import { SeoLandingPage } from './SeoLandingTemplate.jsx'

const faqs = [
  {
    q: 'Яку фасадну фарбу OIKOS обрати?',
    a: 'Для звичайного фасаду — акрилові Archital чи Neoquarz з кварцом, для фасаду з дрібними тріщинами — еластичні Duaflex або Biocompact Elastic, для вологих місць — Biocompact із захистом від цвілі, для старих вапняних будівель — вапняна Pittura alla Calce. Підкажемо під ваш фасад.',
  },
  {
    q: 'Чи потрібна ґрунтовка під фасадну фарбу?',
    a: 'Так, ґрунтовка покращує зчеплення та вирівнює вбирання поверхні. В асортименті OIKOS є акрилові ґрунтовки Blankor і Neokryll та силоксанова Decorsil Primer.',
  },
  {
    q: 'Як захистити бетон і камінь?',
    a: 'Для бетону й каменю є лінійка Betoncryll — зокрема гідрофобне просочення Betoncryll Idrorepellente, що відштовхує воду.',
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

export default function FasadniFarbyPage() {
  return (
    <SeoLandingPage
      title="Фасадні фарби OIKOS — купити у Києві"
      h1="Фасадні фарби OIKOS у Києві"
      description="Фасадні фарби OIKOS у Києві: акрилові, кварцові, силоксанові, еластичні та вапняні фарби, ґрунтовки й захист бетону. Підбір системи під ваш фасад, доставка, консультація."
      keywords="фасадна фарба Київ, купити фасадну фарбу, фасадні фарби OIKOS, силоксанова фасадна фарба, еластична фасадна фарба, фарба для фасаду ціна"
      canonicalPath="/fasadni-farby-kyiv/"
      badge="Офіційний дилер OIKOS в Україні"
      intro="Фасад щодня зазнає дощу, морозу й сонця, тому фарбу для нього обирають під конкретну поверхню. У Гільдії Декора — фасадні фарби та системи OIKOS: від базових акрилових до силоксанових, еластичних і вапняних покриттів."
      productLink="/products/"
      productLinkText="Перейти в каталог OIKOS →"
      sections={[
        {
          heading: 'Акрилові та кварцові фарби',
          text: 'Archital — акрилова фасадна фарба, що захищає від атмосферних впливів. Neoquarz — акрилова фарба з кварцом з високою стійкістю до погоди, Neoquarz Plus — з додатковим захистом від ультрафіолету.',
        },
        {
          heading: 'Силоксанові фарби',
          text: 'Silkos Torino — атласна акрил-силоксанова фарба. Decorsil Firenze і Decorsil Roma — силоксанові фарби з фактурою італійської штукатурки, Veldecor — з оксамитовим матовим виглядом.',
        },
        {
          heading: 'Еластичні фарби та біозахист',
          text: 'Duaflex і Biocompact Elastic перекривають мікротріщини до 1 мм. Biocompact захищає від вологи, цвілі та моху. Elastrong Paint Gum — еластомерна фарба-мастика для швів і тріщин.',
        },
        {
          heading: 'Вапняні системи, ґрунтовки та шпаклівки',
          text: 'Pittura alla Calce — паропроникна вапняна фасадна фарба, Rasatura alla Calce — вапняна шпаклівка. Під фарбування — ґрунтовки Blankor, Neokryll і силоксанова Decorsil Primer.',
        },
      ]}
      faqs={faqs}
      addressBlock
      jsonLd={jsonLd}
    />
  )
}
