(()=>{
'use strict';
const root=document.getElementById('advisor');
const $=id=>root.querySelector('#'+id);
const modal=$('dlg'), view=$('screen'), original=view.innerHTML;
let state=0,mode='in',editText='',when='',docState=0,hasCall=true;
const initialWhen='2026-12-15T11:00';
const initialNote='Обсудили гарантию по контракту и охват зарплатным проектом. Клиент уточнит срок предоставления гарантии.';
const row=(x,y)=>'<div class="row"><b>'+x+'</b><p>'+y+'</p></div>';
const detail=(x,y,key)=>'<button class="row btnrow" data-detail="'+key+'"><span><b>'+x+'</b><p>'+y+'</p></span><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg></button>';
const btn=(s,f,c='primary')=>'<button class="'+c+'" data-action="'+f+'">'+s+'</button>';
const light=(s,f)=>btn(s,f,'secondary');
const back=(s,k)=>light(s,'show:'+k);
const small=s=>'<p class="smallnote">'+s+'</p>';
const caution=s=>'<p class="caution">'+s+'</p>';
const badge=(icon,txt,cls='good')=>'<span class="'+cls+'"><span class="stateicon">'+icon+'</span>'+txt+'</span>';
const pop=(t,c,tag='Макет · Вымышленные данные')=>{
  $('tag').textContent=tag;
  $('inner').innerHTML='<h3 tabindex="-1" id="modalTitle">'+t+'</h3>'+c;
  if(!modal.open)modal.showModal();
  $('modalTitle').focus({preventScroll:true});modal.scrollTop=0;
};
const closeD=()=>modal.close();
function resetDemo(){
  if(modal.open) closeD();
  state=0;mode='in';editText=initialNote;when=initialWhen;docState=0;hasCall=true;
  pendingMode=null;selectMode('in');openCard();root.focus({preventScroll:true});root.scrollIntoView({block:'start'});
}
// The previous example stays intact if a visitor cancels the scenario.
let pendingMode=null;
modal.addEventListener('close',()=>{ pendingMode=null });
function selectMode(k){
  mode=k;
  ['incoming','outgoing','search'].forEach((id,i)=>{
    const on=k===['in','out','find'][i];
    $(id).classList.toggle('active',on);$(id).setAttribute('aria-pressed',String(on))
  });
}
function choose(k){
  pendingMode=k;
  if(k==='in')pop('Входящий вызов','<p>+7 (000) 000-00-16 связан с двумя карточками. Уточните у собеседника юридическое лицо и ИНН. Нельзя зачитывать варианты.</p>'+btn('ООО «Меридиан Форм» / 0101','verify')+light('ООО «Форма Доставка» / 0103','blocked'));
  if(k==='out')pop('Плановый звонок',row('Меридиан Форм, ИНН 0000000101','Основание контакта в этом примере — запрос клиента о гарантии. Номер и право связаться по запросу проверены.')+btn('Подготовить досье','openCard'));
  if(k==='find'){
    pop('Поиск компании','<p>Учебная база содержит две записи. Введите 0000000101 или 0000000103.</p><label>ИНН юридического лица<input type="text" inputmode="numeric" id="tin" value="0000000101" maxlength="10" autocomplete="off"></label><p id="hint" role="status"></p>'+btn('Найти компанию','findOrg'));
    $('tin').addEventListener('keydown',e=>{if(e.key==='Enter')findOrg()});
  }
}
function findOrg(){
  const v=$('tin').value.trim();
  if(v==='0000000101')openCard();
  else if(v==='0000000103')blocked();
  else $('hint').textContent='Совпадений нет. Попробуйте ИНН 0000000101 или 0000000103.';
}
function verify(){
  pop('Проверка представителя',row('Выбрано ООО «Меридиан Форм»','Сверьте личность и право представителя на запрошенную операцию по процедуре банка. Разрешение на просмотр у сотрудника проверяется отдельно.')+btn('Проверка пройдена','openCard')+light('Не подтверждено','blocked'));
}
function blocked(){
  pop('Досье закрыто','<p>Для выбранной компании не подтверждено право на просмотр или не завершена проверка. Сведения о счетах скрыты.</p>'+btn('Назад к выбору','retry'));
}
function openCard(){
  if(pendingMode){selectMode(pendingMode);pendingMode=null}
  view.innerHTML=original;if(modal.open)closeD();hasCall=mode==='in';
  if(mode!=='in'){
    $('callIcon').innerHTML=mode==='out'?'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m16 8 6-6"/><path d="M22 8V2h-6"/><path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/></svg>':'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></svg>';
    $('callMode').textContent=mode==='out'?'До исходящего звонка':'Поиск по ИНН';
    $('number').textContent=mode==='out'?'Запрос клиента':'0000000101';
    $('verified').innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg> Доступ советника проверен';
    $('actlabel').textContent=mode==='out'?'Подготовка к звонку':'Последнее обращение';
    $('ask').textContent=mode==='out'?'Подготовьте вопросы о гарантии':'Клиент выиграл закупку';
    $('why').textContent='10 декабря директор сообщила о победе в закупке. Уточните срок, сумму и требования заказчика к гарантии.';
    $('later').textContent='Перед раскрытием сведений подтвердите личность и полномочия представителя.';
    $('voiceBtn').innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2a9 9 0 0 1 9 9"/><path d="M13 6a5 5 0 0 1 5 5"/><path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/></svg> Пример звонка'
  }
  statusUpdate();
}
function show(k){
 
  switch(k){
    case 'accounts':
      pop('Расчётный счёт',row('Рублёвый счёт •••• 0416','Открыт 10.02.2025. РКО активно. Остаток на 13.12.2026 в 10:00 по Уфе — 2,3 млн ₽.')+
      row('Поступления за ноябрь 2026 года','18,4 млн ₽ на счёт в Альфа-Банке. Обороты компании в других банках здесь не видны.')+
      row('Примеры последних поступлений','30.11 — 1,3 млн ₽ за поставку мебели. 27.11 — 850 тыс. ₽ по договору поставки.')+
      row('Ограничения и операции','Сведения об ограничениях нужно сверить в банковской системе на момент операции. В этом окне показана только сводка.')+
      small('Источник — данные счёта в банке. Сумма поступлений за месяц и годовая выручка рассчитаны за разные периоды.')+back('Все продукты','products'));break;
    case 'company':
      pop('Компания и отчётность',row('ООО «Меридиан Форм»','ИНН 0000000101. Основной ОКВЭД 31.01 — производство мебели для офисов и предприятий торговли. Дополнительный ОКВЭД 46.47.')+
      row('212 млн ₽ за 2025 год','Годовая выручка по отчётности компании в СПАРК. Обновление от 10.12.2026. Сведения за 2026 год требуют уточнения.')+
      row('Деловые риски','Данные об арбитражных делах в текущей выборке неполны. Перед решением проверьте актуальные сведения.')+
      small('Регистрационные данные — ЕГРЮЛ на 10.12.2026. Сведения СПАРК доступны в пределах лицензии и прав сотрудника.')+
      btn('Показать связи','show:group'));break;
    case 'products':
      pop('Счета и продукты',detail('РКО активно','Счёт •••• 0416. Поступления за ноябрь — 18,4 млн ₽.','accounts')+
      detail('Зарплатный проект активен','37 из 84 сотрудников получают зарплату через банк.','payroll')+
      detail('Торговый эквайринг подключён','Две торговые точки. Проверить статусы терминалов.','acquiring')+
      detail('Кредиты и заявки','История банка, статус заявки и доступ к кредитному процессу.','credit')+
      detail('Гарантия по контракту','Клиент обратился за консультацией. Заявка пока не подана.','docs')+
      detail('Факторинг и лизинг','По факторингу записей нет. Доступ к данным о лизинге ограничен.','finance')+
      small('Портфель SFA и продуктовые реестры на 13.12.2026. Дату расчёта показателя можно посмотреть в его описании.'));break;
    case 'finance':
      pop('Факторинг и лизинг',row('Факторинг','В доступной выборке записей нет. Это не исключает договоров в других организациях.')+
      row('Лизинг','Сведения о лизинге в портфеле закрыты для этой роли. Проверить действующие обязательства по этой карточке нельзя.')+
      back('Все продукты','products'));break;
    case 'acquiring':
      pop('Торговый эквайринг',row('Две точки продаж','Договор действует с 01.03.2025. Два терминала в работе, сведения обновлены 12.12.2026.')+
      row('Интернет-эквайринг','По реестру эквайринга на 12.12.2026 у этого юридического лица договор отсутствует.')+
      row('Уместный вопрос','Если компания планирует принимать оплату на сайте, уточните, как сейчас платят дистанционные покупатели.')+back('Все продукты','products'));break;
    case 'payroll':
      pop('Охват зарплатным проектом','<div class="digits"><span><b>84</b>сотрудника</span><span><b class="good">37</b>в проекте</span><span><b class="warn">47</b>вне проекта</span></div>'+
      '<div class="twoparts" role="img" aria-label="В проекте 44 процента сотрудников"><div style="width:44.047619%"></div></div>'+
      row('44% сотрудников получают зарплату через банк','На 01.12.2026 в ООО «Меридиан Форм» работали 84 человека по данным клиента. Реестр проекта за ту же дату охватывает 37 сотрудников из этого же состава.')+
      row('Как рассчитаны 47 человек','84 − 37 = 47. Сопоставлены одно юридическое лицо, дата и состав работников. Использованы сводные данные без имён. При расхождении дат или состава расчёт нужно скрыть.')+
      row('Что уточнить с разрешения клиента','«Как получают зарплату остальные сотрудники? Есть ли у компании потребность изменить порядок выплат?»')+
      small('Спрос на расширение проекта нужно уточнить. Они могут пользоваться другими услугами банка.')+back('Все продукты','products'));break;
    case 'group':
      pop('Группа и возможные связи', '<p><b>1 из 2 компаний</b> с подтверждённым участием Анны Ветровой не обслуживается в банке. Доли по ЕГРЮЛ на 10.12.2026, статус по реестру отношений на 12.12.2026.</p>'+
      row('70% · ООО «Меридиан Форм»','ИНН 0000000101. Ветрова — участник и генеральный директор. Подключены РКО, эквайринг и зарплатный проект.')+
      row('60% · ООО «Меридиан Сбыт»','ИНН 0000000102. По реестру банк не обслуживает компанию. Контакт возможен только при наличии отдельного основания.')+
      row('Общий номер · ООО «Форма Доставка»','ИНН 0000000103. РКО не найдено в неполной выборке. Общий номер сам по себе не подтверждает участие.')+
      row('Общий директор · ООО «Контур Сборка»','ИНН 0000000104. Прав на просмотр данных об обслуживании нет. Общий контроль не доказан.')+
      small('Последние две связи исключены из расчёта. Бенефициара проверяют по анкете банка. Данные других компаний нельзя раскрывать без проверки полномочий по каждой из них.'));break;
    case 'credit':
      pop('Кредиты и заявки в Loan MB',
      row('13.12.2026 · Гарантия по контракту','В SFA есть обращение. Заявка на гарантию пока не подана. Кредитное решение не принято.')+
      row('11.12.2026 · Отдельная кредитная заявка','Рассматривается заявка на пополнение оборотных средств. БКИ от 11.12.26 · доступ по кредитной заявке. Для просмотра отчёта нужны специальные права.')+
      btn('Перейти в кредитный процесс','show:access')+
      row('18.08.2026 · Овердрафт','Отказ по заявке. В Loan MB указана причина — недостаточный объём подтверждённых поступлений за оценочный период. Видимость причины зависит от роли. Старое решение к новой заявке не переносится.')+
      row('01.10.2025 · Кредит на оборотные средства','Кредит 4 млн ₽ одобрен и выдан. Погашен 12.05.2026. Данные о закрытии подтверждены кредитной системой.')+
      row('ВКЛ и НКЛ','В доступных данных нет записей о действующих кредитных линиях. Сводка не подтверждает отсутствие других обязательств.')+
      small('Пример истории по данным Loan MB и SFA на 13.12.2026. Глубину и состав интеграции нужно проверить в банке.')+
      back('Все продукты','products'));break;
    case 'access':
      pop('Проверка доступа к БКИ',row('Назначение проверки','Кредитная заявка ООО «Меридиан Форм» на пополнение оборотных средств. Это отдельный процесс, не связанный с консультацией по гарантии.')+
      row('Что проверяет система','Роль специалиста и допуск к заявке, цель обращения, правовое основание и действительность согласия, когда оно требуется. Банк отдельно проверяет договор с бюро и допустимый состав данных.')+
      caution('В макете доступен только пример уже полученного отчёта. Звонок не запускает запрос в БКИ.')+
      btn('Пример с доступом','granted')+light('Нет допуска','denied')+back('Назад к заявкам','credit'),'Кредитный процесс · Вне пилота');break;
    case 'knowledge':
      pop('Что уточнить по гарантии?',row('Пример ответа','Уточните назначение гарантии, сумму, срок предоставления и требования к тексту. Условия выпуска определяет профильное подразделение.')+
      row('Учебная статья АБУК, п. 2.1','«Первичное обращение по гарантии», редакция от 10.12.2026. Источник вымышлен. В реальном процессе нужен действующий документ.')+
      btn('Показать фрагмент','show:source'));break;
    case 'source':
      pop('Учебная статья, п. 2.1','<p>«Для подготовки запроса укажите назначение гарантии и сумму. Уточните дату предоставления и запросите требования заказчика к формулировкам».</p><p>В этом макете условия и статья вымышлены.</p>'+btn('Вернуться к ответу','show:knowledge'));break;
    case 'docs':
      if(docState){show('received');return}
      pop('Документы по гарантии',row('Есть в деле','Карточка организации актуальна. Для этого примера повторное использование разрешено.')+
      row('Запросить через интернет-банк','Нужны требования заказчика. В ранее полученной копии приложения отсутствует страница со сроками.')+
      row('Клиент увидит причину','«Пришлите, пожалуйста, приложение целиком. В предыдущем файле нет страницы со сроками. Повторно заполнять данные компании не нужно».')+
      btn('Имитировать получение','show:received'));break;
    case 'received':
      docState=1;
      pop('Проверка комплекта',row('Приложение получено','Страницы на месте. Специалист должен проверить содержание, подписи и применимость документа к заявке.')+
      row('Дальнейший маршрут','После проверки комплект и идентификатор обращения получит профильная команда. Заявка пока не отправлена.'));break;
    case 'plan':
      pop('План советника',row('13 декабря · ООО «Меридиан Форм»','Обращение по гарантии. Нужно уточнить требования заказчика.')+
      (state===2?row('Напоминание в календаре',date(-15)+' по Уфе. Напоминание установлено для советника.')+
      row('Задача № 185 в SFA',date()+' по Уфе. Перезвонить по гарантии. Звонок ещё предстоит.'):
      state===1?row('Идёт сверка задачи','Заметка в SFA подтверждена. Напоминание ждёт номера задачи. Повторная запись заблокирована.'):
      row('Ближайшее действие','В SFA пока нет подтверждённой задачи. Согласуйте с клиентом время следующего контакта.'))+
      btn(state?'Открыть результат':'К итогу разговора','startVoice'));break;
  }
}
function creditReport(granted){
  const tag='Кредитный процесс · Вне пилота';
  if(!granted){
    pop('Отчёт недоступен',row('Просмотр заблокирован','В примере не подтверждены полномочия по этой заявке. Данные отчёта скрыты. Новый запрос не выполняется.')+back('Назад к заявкам','credit'),tag);return
  }
  pop('Сведения БКИ от 11.12.2026',row(badge('<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>','Проверки пройдены в макете'),'Допущенный кредитный специалист открыл данные по действующей заявке ООО «Меридиан Форм». На 13.12.2026 отчёту два дня. Пригодность проверяют по правилам конкретного процесса.')+
  row('Действующий кредит · Остаток 1,2 млн ₽','На дату отчёта по этому кредиту текущей просрочки нет. Погашенный в мае кредит 4 млн ₽ в остаток не входит.')+
  row('Лизинг · Сведений нет','Пропуск в отчёте не подтверждает отсутствие обязательств или просрочек по лизингу.')+
  row('Нагрузку нужно сверить','Проверьте состав обязательств, платежи, даты обновления и возможные дубли по другим допустимым источникам.')+
  caution('Сводка действует только в рамках кредитной заявки. Она не используется для продаж и не содержит решения по кредиту.')+back('Назад к заявкам','credit'),tag)
}
function startVoice(){
 if(state){receipt();return}
 if(!hasCall){
  pop('Сначала подтвердите контакт',row('Пока нет состоявшегося разговора','Открытие карточки или подготовка к звонку ещё не даёт основания для записи в SFA. В макете можно разыграть звонок после проверки полномочий.')+btn('Имитировать разговор','confirmConversation')+light('Отмена','closeD'));return
 }
 pop('Диктовка после звонка','<p>ООО «Меридиан Форм» · ИНН 0000000101</p><p class="quote">«Обсудили гарантию по контракту и зарплатный проект. Я перезвоню 15 декабря в 11 утра по Уфе, когда клиент уточнит срок гарантии».</p>'+small('Это пример диктовки советника после завершения разговора. Микрофон и запись разговора отключены. Ничего ещё не сохранено.')+btn('<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19v3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/></svg> Сымитировать диктовку','dictate')+light('Ввести текст','editDraft'),'Шаг 1 из 3 · Вымышленные данные');
}
function confirmConversation(){
 hasCall=true;
 $('callIcon').innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2a9 9 0 0 1 9 9"/><path d="M13 6a5 5 0 0 1 5 5"/><path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/></svg>';
 $('callMode').textContent='Разговор завершён';
 $('number').textContent='Меридиан Форм';
 $('verified').innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 21a8 8 0 0 1 13.292-6"/><circle cx="10" cy="8" r="5"/><path d="m16 19 2 2 4-4"/></svg> Компания выбрана, полномочия проверены';
 $('voiceBtn').innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19v3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/></svg> Итог голосом';
 $('actlabel').textContent='После звонка';
 $('ask').textContent='Зафиксируйте договорённости';
 $('why').textContent='Клиент уточнит срок предоставления гарантии. Советник свяжется с ним 15 декабря в 11:00 по Уфе.';
 $('later').textContent='Проверьте итог, задачу и напоминание перед сохранением.';
 startVoice()
}
function dictate(){editText=initialNote;when=initialWhen;editDraft()}
function editDraft(){
  if(state){receipt();return}
  pop('Проверьте черновик','<p>ООО «Меридиан Форм» · ИНН 0000000101</p><label>Заметка в SFA<textarea id="memo" rows="3" maxlength="350" spellcheck="false" autocomplete="off"></textarea></label><label>Задача в SFA · Перезвонить по Уфе<input id="date" type="datetime-local" min="2026-12-14T00:00" max="2026-12-31T23:59" autocomplete="off"></label><p id="reminder"></p><p id="invalid" role="status"></p>'+small('Время звонка взято из диктовки. Ассистент предложил напомнить за 15 минут. Советник может изменить заметку и дату.')+btn('Проверить записи','preview')+light('Отмена','closeD'),'Шаг 2 из 3 · Вымышленные данные');
  $('memo').value=editText;$('date').value=when;
  const reminder=()=>{$('reminder').textContent=$('date').checkValidity()&&$('date').value?'Календарь напомнит '+date(-15,$('date').value)+' по Уфе.':''};
  $('date').addEventListener('input',reminder);reminder()
}
function date(delta=0,time=when){
 const stamp=new Date(Date.parse(time+'Z')+delta*60000).toISOString();
 return stamp.slice(8,10)+'.'+stamp.slice(5,7)+'.'+stamp.slice(0,4)+' в '+stamp.slice(11,16)
}
function preview(){
 if(state)return;
 let m=$('memo').value.trim();
 if(!m||!$('date').value||!$('date').checkValidity()){$('invalid').textContent='Заполните итог и выберите дату с 14 по 31 декабря 2026 года.';return}
 editText=m;when=$('date').value;
 pop('Куда поступят записи','<p>ООО «Меридиан Форм» · ИНН 0000000101</p>'+
 row('SFA · Заметка','<span id="previewMemo"></span>')+
 row('SFA · Задача для советника','Перезвонить клиенту '+date()+' по Уфе.')+
 row('Календарь · Напоминание',date(-15)+' по Уфе, за 15 минут до звонка.')+
 small('После подтверждения ассистент проверит права, направит записи в указанные системы и сверит ответы. Заявка не создаётся. Сообщений клиенту не будет.')+
 btn('Подтвердить в макете','commitDraft')+light('Изменить','editDraft'),'Шаг 3 из 3 · Вымышленные данные');
 $('previewMemo').textContent=editText
}
function commitDraft(){if(state||!hasCall)return;state=1;statusUpdate();receipt()}
function statusUpdate(){
 if(!state){$('status').innerHTML='';return}
 const ok=state===2;
 $('status').innerHTML='<button data-action="receipt" class="'+(ok?'good':'warn')+'">'+(ok?'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>':'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6h4"/></svg>')+'<span>'+(ok?'Записи проверены. Перезвонить '+date()+' по Уфе.':'Заметка сохранена. Проверьте статус задачи.')+'</span><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg></button>';
 root.querySelector('.action').className=ok?'action done':'action pending';
 $('actionhead').innerHTML=ok?'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg> Результат подтверждён':'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6h4"/></svg> Частичная запись';
 $('ask').textContent=ok?'Перезвонить '+date()+' по Уфе':'Задача ждёт проверки';
 $('why').textContent=ok?'В SFA есть заметка № 184 и задача № 185. Напоминание в календаре установлено на '+date(-15)+' по Уфе.':'Ответ по задаче задержался. Заметка № 184 уже в SFA. Установка напоминания отложена до сверки.';
 $('later').textContent=ok?'Звонок ещё предстоит. Его результат нужно будет зафиксировать после разговора.':'Повторная отправка заблокирована, чтобы не создать дубликат.';
 $('voiceBtn').innerHTML=ok?'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/></svg> Сверка записей':'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg> Проверить'
}
function receipt(){
  const ok=state===2;
  pop(ok?'Записи сверены с системами':'Проверка результата',
   row(badge('<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>','SFA · Заметка № 184 сохранена'),'<span id="savedtext"></span>')+
   (ok?row(badge('<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>','SFA · Задача № 185 найдена'),'Советнику перезвонить '+date()+' по Уфе. Звонок ещё не состоялся.')+
   row(badge('<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/></svg>','Календарь · Напоминание установлено'),date(-15)+' по Уфе. Запись связана с задачей № 185.')+
   small('Компания, время и исполнитель совпадают с подтверждённым черновиком. Дубликатов нет. Все действия выполнены только в макете.')+
   btn('Открыть план','show:plan')+light('К досье','closeD'):
   row(badge('<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6h4"/></svg>','SFA · Задача ждёт проверки','warn'),'Ответ по операции Т-185 задержался. Повторная отправка заблокирована до сверки.')+
   row(badge('<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M16 14v2.2l1.6 1"/><path d="M16 2v4"/><path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"/><path d="M3 10h5"/><path d="M8 2v4"/><circle cx="16" cy="16" r="6"/></svg>','Календарь · Ожидается номер задачи','warn'),'Напоминание на '+date(-15)+' по Уфе пока не установлено.')+
   btn('<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg> Сверить статус задачи','reconcile')+light('Проверить позже','closeD')),'Сверка · Вымышленные данные');
   $('savedtext').textContent=editText
}
function reconcile(){if(state!==1)return;state=2;statusUpdate();receipt()}
editText=initialNote;when=initialWhen;

const actions={resetDemo,closeD,verify,blocked,openCard,findOrg,startVoice,confirmConversation,
  dictate,editDraft,preview,commitDraft,reconcile,receipt,
  retry:()=>choose(pendingMode||mode),
  granted:()=>creditReport(true),denied:()=>creditReport(false)};
root.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button || !root.contains(button))return;
  const {detail,mode:scenario,action}=button.dataset;
  if(scenario)choose(scenario);
  else if(detail)show(detail);
  else if(action?.startsWith('show:'))show(action.slice(5));
  else if(Object.hasOwn(actions,action))actions[action]();
});

// The incoming example and the company name use the native in-page anchor.
// The two other story steps retain their deep actions inside the same card.
document.getElementById('example').addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  const scenario=event.currentTarget.dataset.scenario;
  if(scenario==='incoming'){
    if(mode!=='in'){selectMode('in');openCard()}
    return;
  }
  event.preventDefault();
  const target=scenario==='voice'?$('voiceBtn'):root.querySelector('.knowledge');
  target.focus({preventScroll:true});
  $('advice').scrollIntoView({block:'center',behavior:'instant'});
  target.click();
});
})();
