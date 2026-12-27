(function(root,factory){const impl=factory();if(typeof module==='object')module.exports=impl;else root.BotDemo=impl})(globalThis,()=>{
"use strict";
const bots={
 tickets:{name:"Служба поддержки",tag:"Заявки и статусы",icon:"🛠",desc:"Создание заявки, роли специалиста и администратора, контроль статуса и оценка.",intro:"Добро пожаловать! Выберите роль. В этом демо все заявки условные; реальные специалисты не уведомляются."},
 weather:{name:"Прогноз погоды",tag:"Города и показатели",icon:"🌤",desc:"Поиск по названию города, температура, ощущение, ветер, облачность и влажность.",intro:"Привет! Напишите название города. Доступны примеры: Воронеж, Москва, Санкт-Петербург, Сочи. Значения условные, не актуальная погода."},
 imei:{name:"Проверка IMEI",tag:"Валидация номера",icon:"📱",desc:"Проверка формата IMEI из 15 цифр и демонстрационный ответ сервиса.",intro:"Пришлите вымышленный 15-значный IMEI (например, 000000000000001). Внешний сервис не вызывается, реальное устройство не проверяется."},
 date:{name:"Помощник общения",tag:"Профиль и сообщения",icon:"💬",desc:"Пошаговое создание анкеты, первое сообщение и советы по переписке.",intro:"Выберите сценарий. Ответы построены на локальных шаблонах — это демонстрация диалогов, а не работа настоящей нейросети."}
};
const roles=["Как пользователь","Как специалист","Как администратор"], problems=["Не могу зайти в почту","Не могу зайти на портал","Не работает компьютер","Очень срочно ничего не работает","Другое"], ticketStatus=["В ожидании","Передана специалисту","В работе","Выполнена"], dateMenu=["/profile","/opener","/message","/date","/gpt"];
const weather={
 "воронеж":[-3,-7,4.2,"Пасмурно",82],"москва":[-5,-9,3.8,"Облачно",76],"санкт-петербург":[1,-3,6.1,"Пасмурно",88],"петербург":[1,-3,6.1,"Пасмурно",88],"сочи":[12,11,2.4,"Малооблачно",68]
};
function create(id){if(!bots[id])throw new Error("Неизвестный бот");return{bot:id,step:"start",role:"",ticket:null,tickets:[],counter:1001,fields:{},mode:"",index:0}}
function reply(text,buttons=[]){return {text,buttons}}
function menu(s){s.step="menu";if(s.role===roles[0])return reply("Выберите проблему или проверьте статус заявки.",[...problems,"Посмотреть статус заявки","Сменить роль"]);
 if(s.role===roles[1])return reply("Меню специалиста: выберите действие.",["Посмотреть свои заявки","Заявку принял","В работе","Заявку выполнил","Сменить роль"]);
 return reply("Меню администратора: управление демонстрационными заявками.",["Посмотреть все заявки","Изменить статус заявки","Посмотреть оценку заявки","Удалить заявку","Сменить роль"]);
}
function start(s){s.step="start";s.role="";s.mode="";s.fields={};s.index=0;if(s.bot==="tickets")return reply(bots.tickets.intro,roles);if(s.bot==="weather")return reply(bots.weather.intro,["Воронеж","Москва","Санкт-Петербург","Сочи"]);if(s.bot==="imei")return reply(bots.imei.intro,["000000000000001","12345"]);return reply(bots.date.intro,dateMenu)}
const ticketList=s=>s.tickets.length?s.tickets.map(t=>`№ ${t.number} · ${t.problem} — ${t.status}${t.grade?' · оценка '+t.grade+'/10':''}`).join("\n"):"Пока нет заявок. Сначала создайте заявку от имени пользователя.";
function support(s,raw){
 if(raw==="Сменить роль")return start(s);
 if(s.step==="start"){if(!roles.includes(raw))return reply("Выберите одну из ролей.",roles);s.role=raw;return menu(s)}
 if(s.step==="menu"){
  if(s.role===roles[0]&&problems.includes(raw)){if(raw==="Другое"){s.step="problem";return reply("Опишите условную проблему. Не вводите персональные данные.",["Не открывается приложение"])}s.ticket={problem:raw};s.step="login";return reply("Введите условный логин пользователя (не пароль).",["demo.user"])}
  if(raw==="Посмотреть статус заявки"||raw==="Посмотреть оценку заявки"||raw==="Удалить заявку"||raw==="Изменить статус заявки"||["Заявку принял","В работе","Заявку выполнил"].includes(raw)){s.action=raw;s.step="number";return reply("Введите номер заявки.",s.tickets.map(t=>String(t.number)))}
  if(raw==="Посмотреть все заявки"||raw==="Посмотреть свои заявки")return reply(ticketList(s),menu(s).buttons);
  return menu(s)}
 if(s.step==="problem"){s.ticket={problem:raw};s.step="login";return reply("Введите условный логин пользователя (не пароль).",["demo.user"])}
 if(s.step==="login"){if(!/^[a-zа-яё0-9._-]{2,36}$/i.test(raw))return reply("Укажите условный логин, например demo.user.",["demo.user"]);const t={number:s.counter++,problem:s.ticket.problem,login:raw,status:ticketStatus[0],grade:null};s.tickets.push(t);s.ticket=null;return reply(`Заявка № ${t.number} создана в демо. Статус: ${t.status}. Перейдите к роли специалиста, чтобы изменить статус.`,menu(s).buttons)}
 if(s.step==="number"){const t=s.tickets.find(t=>String(t.number)===raw);if(!t)return reply("Такой заявки нет. Введите существующий номер.",s.tickets.map(t=>String(t.number)));s.ticket=t;
  if(s.action==="Посмотреть статус заявки"){if(t.status==="Выполнена"&&!t.grade){s.step="grade";return reply(`Заявка № ${t.number} — Выполнена. Оцените работу от 1 до 10.`,Array.from({length:10},(_,i)=>String(i+1)))}return reply(`Статус заявки № ${t.number}: ${t.status}`,menu(s).buttons)}
  if(s.action==="Посмотреть оценку заявки")return reply(t.grade?`Оценка заявки № ${t.number}: ${t.grade}/10`:"Заявку ещё не оценили.",menu(s).buttons);
  if(s.action==="Удалить заявку"){s.step="delete";return reply(`Удалить демонстрационную заявку № ${t.number}?`,["Да","Нет"])}
  if(t.status==="Выполнена")return reply("Нельзя изменить статус выполненной заявки.",menu(s).buttons);
  if(s.action==="Изменить статус заявки"){s.step="status";return reply("Выберите новый статус.",ticketStatus)}
  t.status={"Заявку принял":"Передана специалисту","В работе":"В работе","Заявку выполнил":"Выполнена"}[s.action];return reply(`Заявка № ${t.number}: ${t.status}`+(t.status==="Выполнена"?". Пользователь может поставить оценку.":""),menu(s).buttons)}
 if(s.step==="status"){if(!ticketStatus.includes(raw))return reply("Выберите доступный статус.",ticketStatus);s.ticket.status=raw;return reply(`Статус изменён: № ${s.ticket.number} — ${raw}`,menu(s).buttons)}
 if(s.step==="grade"){if(!/^(?:[1-9]|10)$/.test(raw))return reply("Введите число от 1 до 10.",Array.from({length:10},(_,i)=>String(i+1)));s.ticket.grade=Number(raw);return reply("Спасибо за вашу оценку!",menu(s).buttons)}
 if(s.step==="delete"){if(raw==="Да"){s.tickets=s.tickets.filter(t=>t!==s.ticket);return reply("Демонстрационная заявка удалена.",menu(s).buttons)}if(raw==="Нет")return reply("Удаление отменено.",menu(s).buttons);return reply("Подтвердите удаление.",["Да","Нет"])}
 return menu(s)}
function forecast(raw){const w=weather[raw.toLowerCase().replace(/ё/g,"е")];if(!w)return reply("Не удалось определить город в демо. Попробуйте один из примеров.",["Воронеж","Москва","Санкт-Петербург","Сочи"]);return reply(`🌤 ${raw}\nТемпература: ${w[0]} °C\nОщущается как: ${w[1]} °C\nВетер: ${w[2]} м/с\nОблачность: ${w[3]}\nВлажность: ${w[4]} %\n\nУсловные данные для демонстрации, не реальный прогноз.`,["Воронеж","Москва","Санкт-Петербург","Сочи"])}
function imei(raw){if(!/^\d{15}$/.test(raw))return reply("Некорректный IMEI. Убедитесь, что он состоит из 15 цифр.",["000000000000001"]);return reply("✓ Формат принят: 15 цифр.\n\nПример ответа внешнего API (симуляция):\nМодель: Demo Phone X\nСтатус: условно проверено\n\nДанные не относятся к реальному устройству. Внешний запрос не отправлялся.",["000000000000001","12345"])}
const questionnaires={profile:[["Как вас зовут? (условное имя)","Алекс"],["Чем занимаетесь?","Разработка"],["Сколько вам лет?","30"],["Какие хобби?","Путешествия и музыка"],["Что не нравится в людях?","Неуважение"],["Какова цель знакомства?","Общение и новые знакомства"]],opener:[["Как зовут собеседника? (условное имя)","Саша"],["Сколько лет собеседнику?","30"],["Что вам понравилось в анкете?","Любит путешествия"],["Какое у собеседника увлечение?","Фотография"],["Цель знакомства?","Приятное общение"]]};
function helper(s,raw){
 if(dateMenu.includes(raw)){s.mode=raw.slice(1);s.index=0;s.fields={};if(questionnaires[s.mode])return reply(questionnaires[s.mode][0][0],[questionnaires[s.mode][0][1]]);if(s.mode==="message"){s.step="message";return reply("Введите пример реплики из вымышленной переписки.",["Люблю гулять по вечерам"])}if(s.mode==="date"){s.step="date";return reply("Выберите вымышленного собеседника для литературной ролевой игры.",["Киноактёр Алекс (персонаж)","Музыкант Рэй (персонаж)"])}s.step="gpt";return reply("Задайте вопрос. В демо доступны шаблонные советы, без обращения к ИИ.",["Как начать разговор?"])}
 if(questionnaires[s.mode]){const qs=questionnaires[s.mode];s.fields[s.index++]=raw;if(s.index<qs.length)return reply(qs[s.index][0],[qs[s.index][1]]);const f=s.fields;const text=s.mode==="profile"?`Пример анкеты:\nПривет, я ${f[0]}, мне ${f[2]}. Занимаюсь: ${f[1]}. В свободное время люблю ${f[3]}. Ценю уважение и открытость, ищу ${f[5]}.\n\nТекст создан шаблоном, не ИИ.`:`Пример первого сообщения:\nПривет, ${f[0]}! Заметил(а), что тебе интересны ${f[3]}. Будет здорово познакомиться и узнать, что тебе нравится больше всего.\n\nОцените и отредактируйте сообщение перед самостоятельной отправкой.`;s.mode="";return reply(text,dateMenu)}
 if(s.step==="message"&&s.mode==="message"){s.step="messageOption";return reply("Что нужно придумать?",["Следующее сообщение","Пригласить на встречу"])}
 if(s.step==="messageOption"&&s.mode==="message"){s.mode="";return reply(raw==="Пригласить на встречу"?"Пример: Если тебе удобно, можем как-нибудь встретиться на кофе. Как ты к этому относишься?":"Пример: Звучит интересно! А что тебе больше всего нравится в этом занятии?\n\nПодсказка: задавайте открытые вопросы и уважайте ответ собеседника.",dateMenu)}
 if(s.step==="date"&&s.mode==="date"){s.person=raw;s.step="dateTalk";return reply("Добро пожаловать в вымышленный диалог. Напишите персонажу сообщение.",["Привет! Чем любишь заниматься?"])}
 if(s.step==="dateTalk"&&s.mode==="date"){return reply(`${s.person}: Привет! В свободное время люблю творчество и прогулки. А чем увлекаешься ты?\n(Литературный персонаж, шаблонный ответ.)`,["Расскажи о своих увлечениях",...dateMenu])}
 if(s.mode==="gpt"){s.mode="";return reply("Пример ответа: Начните с короткого открытого вопроса об интересах собеседника. Будьте вежливы и не настаивайте, если человек не хочет отвечать.\n\nЭто шаблонная подсказка, а не ответ GPT.",dateMenu)}
 return reply("Выберите сценарий /profile, /opener, /message, /date или /gpt.",dateMenu)}
function handle(s,input){const raw=String(input??"").trim().slice(0,200);if(!raw)return reply("Введите сообщение.");if(["/start","start","/reset"].includes(raw.toLowerCase())){if(raw.toLowerCase()==="/reset")Object.assign(s,create(s.bot));return start(s)}if(s.bot==="tickets")return support(s,raw);if(s.bot==="weather")return forecast(raw);if(s.bot==="imei")return imei(raw);return helper(s,raw)}
return {bots,create,start,handle};
});
