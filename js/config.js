/* ============================================================
   ВСЁ СОДЕРЖИМОЕ САЙТА — ЗДЕСЬ. Дизайн и анимации менять не нужно:
   замените тексты, ссылки и списки — страница соберётся сама.
   Раздел можно отключить: sections.<имя>: false.
   ============================================================ */
window.SITE={
  lang:'ru',
  type:'LocalBusiness',                       // тип для schema.org (CafeOrCoffeeShop, Store, Dentist…)
  brand:'Название',
  title:'Название — короткое описание бизнеса',
  description:'Описание сайта для поисковиков и соцсетей, 140–160 символов.',
  themeColor:'#2C1E16',

  sections:{hero:true,marquee:true,brew:true,menu:true,stats:true,find:true,final:true,footer:true},
  nav:[{id:'top',label:'Главная'},{id:'menu',label:'Услуги'},{id:'find',label:'Контакты'}],
  navCta:{label:'Связаться',href:'#find'},

  hero:{
    title:'Главный заголовок вашего предложения',
    text:'Короткий абзац: чем занимаетесь, для кого и в чём ваше преимущество.',
    pills:['Преимущество 1','Преимущество 2','Преимущество 3'],
    primary:{label:'Главная кнопка',href:'#find'},
    secondary:{label:'Позвонить',href:'tel:auto'},   // tel:auto берёт номер из find.phone
    badge:'4,8', badgeLabel:'Оценка',
    caption:['Готовим…','Готово'],
    machineLabel:'LOGO'                                // до 8 символов на дисплее кофемашины
  },

  marquee:['Слово один','Слово два','Слово три','Слово четыре'],

  brew:{pill:'Как это работает',title:'От заявки до результата',steps:[
    'Шаг первый: что делает клиент',
    'Шаг второй: что делаете вы',
    'Шаг третий: результат'
  ]},

  menu:{title:'Что мы предлагаем',text:'Короткий текст под заголовком раздела.',items:[
    {icon:'cup', tag:'метка',  title:'Позиция 1',text:'Описание позиции в одно-два предложения.'},
    {icon:'cup', tag:'метка',  title:'Позиция 2',text:'Описание позиции в одно-два предложения.'},
    {icon:'bag', tag:'метка',  title:'Позиция 3',text:'Описание позиции в одно-два предложения.'},
    {icon:'coin',tag:'от 0 ₽', title:'Позиция 4',text:'Описание позиции в одно-два предложения.'},
    {icon:'card',tag:'метка',  title:'Позиция 5',text:'Описание позиции в одно-два предложения.'},
    {icon:'park',tag:'метка',  title:'Позиция 6',text:'Описание позиции в одно-два предложения.'}
  ]},                                                // иконки: cup, bag, coin, card, park, vk, ph

  stats:{title:'Мы в цифрах',text:'Откуда взяты данные.',
    big:{value:4.8,dec:1,unit:'из 5',label:'Оценка клиентов',level:78},   // level — высота «налитого» кофе, %
    items:[
      {value:100,unit:'+',label:'Показатель 1'},
      {value:12,unit:'',label:'Показатель 2'},
      {value:24,unit:'',label:'Показатель 3'},
      {value:5,unit:'',label:'Показатель 4'}
    ]},

  find:{
    title:'Как нас найти',text:'Короткий текст под заголовком.',
    address:{title:'Улица, дом',text:'Этаж, район, город, индекс.'},
    links:[{label:'Открыть на карте',href:'#',primary:true},{label:'Яндекс Карты',href:'#'},{label:'Google Maps',href:'#'}],
    note:'',                                           // мелкая приписка под адресом, можно пусто
    hours:{title:'Часы работы',rows:[['Пн–Пт','09:00–18:00'],['Сб–Вс','выходной']]},
    phone:'+7 (000) 000-00-00', phoneText:'Позвоните или напишите нам.',
    socials:[{label:'ВКонтакте',href:'#',icon:'vk',primary:true},{label:'Отзывы',href:'#'}],
    badges:['Оплата картой','Наличные']
  },

  final:{title:'Призыв к действию',text:'Одно-два предложения, которые подталкивают к действию.',
    primary:{label:'Построить маршрут',href:'#find'},secondary:{label:'Позвонить',href:'tel:auto'}},

  footer:{text:'Название, Город',links:[{label:'Контакты',href:'#find'}]},

  // открыто/закрыто: заполните open (и close), чтобы появились плашки статуса
  hours:{open:null,close:null,tz:'Europe/Moscow'},
  geo:null,                                            // {lat:55.75,lng:37.61} — для schema.org

  // стеклянный стакан на фоне
  cup3d:{enabled:true,blur:9,opacity:.72,speed:.28}
};
