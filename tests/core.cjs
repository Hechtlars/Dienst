// Runs the production app unchanged in a minimal non-rendering DOM host.
// This verifies calculations and migrations, not real-browser layout or PWA behaviour.
process.env.TZ='Europe/Berlin';
const fs=require('fs'),vm=require('vm'),path=require('path');
const project=path.resolve(__dirname,'..');
const elements=new Map();
function element(id='') {
 if(elements.has(id))return elements.get(id);
 const e={id,hidden:false,open:false,value:'',style:{setProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},
  addEventListener(){},setAttribute(){},querySelectorAll(){return []},querySelector(){return element('child')},showModal(){this.open=true},close(){this.open=false},click(){},remove(){}};
 elements.set(id,e);return e;
}
const storage=new Map();
const context=vm.createContext({console,Intl,Date,Math,Number,String,Array,Object,Map,Set,JSON,Boolean,RegExp,Error,crypto:require('crypto').webcrypto,
 localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
 document:{getElementById:element,querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},body:element('body'),visibilityState:'visible'},
 window:{addEventListener(){}},navigator:{},setInterval(){},setTimeout(){},clearTimeout(){},alert(){},confirm(){return true}});
vm.runInContext(fs.readFileSync(path.join(project,'app.js'),'utf8'),context);
const testSource=fs.readFileSync(path.join(__dirname,'run.cjs'),'utf8');
const start=testSource.indexOf('const checks=[];function check');
const end=testSource.indexOf('return checks;',start)+'return checks;'.length;
const checks=vm.runInContext('(function(){'+testSource.slice(start,end)+'})()',context);
const uiChecks=vm.runInContext(`(function(){
 const result=[];function check(name,condition){if(!condition)throw Error(name);result.push(name);}
 check('Ältere Sicherungen erhalten eine leere Überstundenliste',migrateState({duties:[]}).overtime.length===0);
 check('Sicherung prüft Gehzeiten, Datum und doppelte Tage',isValidBackup({duties:[],overtime:[{date:'2026-12-10',time:'18:42'}]})&&!isValidBackup({duties:[],overtime:[{date:'2026-02-30',time:'18:42'}]})&&!isValidBackup({duties:[],overtime:[{date:'2026-12-10',time:'25:00'}]})&&!isValidBackup({duties:[],overtime:[{date:'2026-12-10',time:'18:40'},{date:'2026-12-10',time:'18:42'}]}));
 state.settings=normalizeSettings();state.duties=[];
 beginTodayDuty(new Date('2026-12-03T08:30:00'));
 check('Schnellanlage speichert ohne Datumsdialog den heutigen Dienst mit Standardbeginn',
   !modal.open&&state.duties.length===1&&state.duties[0].date==='2026-12-03'&&fmtTime(dutyStart(state.duties[0]))==='15:45');
 beginTodayDuty(new Date('2026-12-03T09:00:00'));
 check('Schnellanlage legt denselben Tag nicht doppelt an',state.duties.length===1);
 beginTodayDuty(new Date('2026-12-04T08:30:00'));
 check('Freitag fragt nach Einzel- oder Wochenenddienst ohne Datumsauswahl',modal.open&&modalContent.innerHTML.includes('saveTodayWeekend')&&!modalContent.innerHTML.includes('id="dutyDate"')&&state.duties.length===1);
 document.getElementById('saveTodayDuty').onclick();
 check('Nur heute speichert nur den Freitag',state.duties.length===2&&state.duties[1].date==='2026-12-04');
 state.duties=[];
 beginTodayDuty(new Date('2026-12-04T08:30:00'));document.getElementById('saveTodayWeekend').onclick();
 check('Freitag bis Sonntag bleiben drei getrennte Dienste',state.duties.map(d=>d.date).join(',')==='2026-12-04,2026-12-05,2026-12-06'&&fmtTime(dutyStart(state.duties[1]))==='10:30');
 state.settings=normalizeSettings({showPay:true});state.duties=[];
 check('Bestätigte Periode ab März ergänzt',state.settings.rateHistory.some(r=>r.validFrom==='2026-03-01'&&r.holidayTimeOff==='yes'&&r.supplementBaseRate===50.26));
 openNewDuty();document.getElementById('dutyDate').value='2026-10-05';
 check('Neuer Dienst fragt nur Datum ab',!modalContent.innerHTML.includes('datetime-local')&&!modalContent.innerHTML.includes('actualDutyStart'));
 document.getElementById('saveDuty').onclick();check('Dienstformular speichert Dienst',state.duties.length===1&&state.duties[0].date==='2026-10-05');
 check('Neue Dienstgrenzen entsprechen Wochentagsvorgabe',dutyStart(state.duties[0]).getHours()===15&&dutyStart(state.duties[0]).getMinutes()===45&&localDateKey(dutyEnd(state.duties[0]))==='2026-10-06');
openNewDuty();document.getElementById('dutyDate').value='2026-10-09';document.getElementById('dutyDate').onchange({target:{value:'2026-10-09'}});check('Freitag bietet Wochenendblock an',document.getElementById('weekendDutyOption').hidden===false);document.getElementById('addWeekendDuties').checked=true;document.getElementById('saveDuty').onclick();check('Wochenendblock legt drei getrennte Dienste an',state.duties.filter(d=>['2026-10-09','2026-10-10','2026-10-11'].includes(d.date)).length===3);
openNewDuty();document.getElementById('dutyDate').value='2026-10-10';document.getElementById('dutyDate').onchange({target:{value:'2026-10-10'}});check('Samstag bietet Wochenendblock an',document.getElementById('weekendDutyOption').hidden===false);check('Samstagauswahl bildet Freitag bis Sonntag',JSON.stringify(weekendDutyDates('2026-10-10'))===JSON.stringify(['2026-10-09','2026-10-10','2026-10-11']));
openNewDuty();document.getElementById('dutyDate').value='2026-10-11';document.getElementById('dutyDate').onchange({target:{value:'2026-10-11'}});check('Sonntag bietet Wochenendblock an',document.getElementById('weekendDutyOption').hidden===false);check('Sonntagauswahl bildet Freitag bis Sonntag',JSON.stringify(weekendDutyDates('2026-10-11'))===JSON.stringify(['2026-10-09','2026-10-10','2026-10-11']));
openNewDuty();document.getElementById('dutyDate').value='2026-10-13';document.getElementById('dutyDate').onchange({target:{value:'2026-10-13'}});check('Werktag bietet keinen Wochenendblock an',document.getElementById('weekendDutyOption').hidden===true);
 state.duties=state.duties.filter(d=>d.date==='2026-10-05');
 const savedDuty=state.duties[0];
 const countBeforePlannedStart=savedDuty.entries.length;startHouseEntry(savedDuty.id,new Date('2026-10-05T10:00'));check('Hauseinsatz vor Dienstbeginn wird still nicht angelegt',savedDuty.entries.length===countBeforePlannedStart);const departure=new Date('2026-10-05T20:00');startHouseEntry(savedDuty.id,departure);const runningHouse=openHouseEntry(savedDuty);check('Hauseinsatz startet ohne fiktive Endzeit',runningHouse&&runningHouse.start===departure.toISOString()&&!runningHouse.end);check('Laufender Hauseinsatz wird nicht vergütet',!dutyPay(savedDuty).entryDetails.some(detail=>detail.id===runningHouse.id)&&dutyPay(savedDuty).incompleteReasons.some(reason=>reason.includes('Laufender Hauseinsatz')));finishHouseEntry(savedDuty.id,runningHouse.id,new Date('2026-10-05T21:15'));check('Hauseinsatz beendet sich mit tatsächlicher Endzeit',savedDuty.entries.find(entry=>entry.id===runningHouse.id).end===new Date('2026-10-05T21:15').toISOString());savedDuty.entries=savedDuty.entries.filter(entry=>entry.id!==runningHouse.id);
 openNewDuty();document.getElementById('dutyDate').value='';document.getElementById('saveDuty').onclick();check('Fehlendes Datum legt keinen Dienst an',state.duties.length===1&&document.getElementById('modalError').textContent.includes('Datum'));
 openNewDuty();document.getElementById('dutyDate').value=savedDuty.date;document.getElementById('saveDuty').onclick();check('Doppeltes Datum legt keinen Dienst an',state.duties.length===1&&document.getElementById('modalError').textContent.includes('bereits'));
 for(let day=6;day<=12;day++){
  const date='2026-10-'+pad(day),startTime=day===10||day===11?'10:30':'15:45',endTime=day===9||day===10?'08:30':'07:15';
  openNewDuty();document.getElementById('dutyDate').value=date;document.getElementById('saveDuty').onclick();
  const added=state.duties.find(d=>d.date===date);
  check('Datum allein speichert Wochentag '+parseLocalDate(date).getDay(),added&&added.startOverride===new Date(date+'T'+startTime).toISOString()&&added.endOverride===new Date('2026-10-'+pad(day+1)+'T'+endTime).toISOString());
 }
 state.duties=[savedDuty];
 state.settings.showCustomDutyTimes=true;state.settings.dutyTimes[2]={start:'18:20',end:'09:10'};
 openNewDuty();document.getElementById('dutyDate').value='2026-10-13';document.getElementById('dutyDate').onchange({target:{value:'2026-10-13'}});document.getElementById('saveDuty').onclick();
 const customDuty=state.duties.find(d=>d.date==='2026-10-13');
 check('Individuelle Dienstzeiten automatisch übernommen',dutyStart(customDuty).getHours()===18&&dutyStart(customDuty).getMinutes()===20&&dutyEnd(customDuty).getHours()===9&&localDateKey(dutyEnd(customDuty))==='2026-10-14'&&document.getElementById('dutyScheduleNote').textContent.includes('18:20'));
 state.settings.showCustomDutyTimes=false;state.duties=[savedDuty];
 const today=localDateKey(new Date());const plannedDuty={id:'planned',date:today,...scheduledDutyBounds(today),entries:[]};state.duties=[plannedDuty];const morning=new Date(today+'T08:30');check('Heutiger späterer Dienst wird morgens angezeigt',homeDuty(morning).duty===plannedDuty&&homeDuty(morning).planned===true);
 state.duties=[savedDuty];
 openNewEntry(state.duties[0].id);document.getElementById('entryDate').value='2026-10-06';document.getElementById('entryStart').value='03:00';document.getElementById('entryEnd').value='03:10';document.getElementById('entryNote').value='Regression';document.getElementById('entryPatientIdPhoto').value='';
 document.getElementById('saveEntry').onclick();check('Einsatzformular speichert Nacht dem Dienst zu',state.duties[0].entries.length===1&&minutes(state.duties[0].entries[0])===10);
 const prior=JSON.stringify(savedDuty.entries),startBound=savedDuty.startOverride,endBound=savedDuty.endOverride;
 state.settings.showCustomDutyTimes=true;state.settings.dutyTimes[1]={start:'15:00',end:'15:00'};
 openEditDuty(savedDuty.id);check('Bearbeiten fragt keine zusätzlichen Uhrzeiten ab',!modalContent.innerHTML.includes('datetime-local'));
 document.getElementById('dutyDate').value=savedDuty.date;document.getElementById('saveDuty').onclick();
 check('Unverändertes Datum erhält Einsätze und gespeicherte Grenzen',JSON.stringify(savedDuty.entries)===prior&&savedDuty.startOverride===startBound&&savedDuty.endOverride===endBound);
 state.settings.showCustomDutyTimes=false;
 openEditDuty(savedDuty.id);document.getElementById('dutyDate').value='2026-10-07';document.getElementById('saveDuty').onclick();
 check('Datumänderung verschiebt Einsätze und erhält IDs',savedDuty.date==='2026-10-07'&&localDateKey(new Date(savedDuty.entries[0].start))==='2026-10-08'&&savedDuty.entries[0].id===JSON.parse(prior)[0].id&&savedDuty.startOverride===new Date('2026-10-07T15:45').toISOString());
 openEditDuty(savedDuty.id);document.getElementById('dutyDate').value='2026-10-05';document.getElementById('saveDuty').onclick();
 check('Datumänderung rückwärts erhält Einsatzinhalt',JSON.stringify(savedDuty.entries)===prior);
 state.settings.showCustomDutyTimes=true;state.settings.dutyTimes[4]={start:'07:15',end:'02:00'};
 const beforeRejectedEdit=JSON.stringify(savedDuty);
 openEditDuty(savedDuty.id);document.getElementById('dutyDate').value='2026-10-08';document.getElementById('saveDuty').onclick();
 check('Nicht passende Einsätze verhindern Änderung ohne Datenverlust',JSON.stringify(savedDuty)===beforeRejectedEdit&&document.getElementById('modalError').textContent.includes('keine Änderungen'));
 state.settings.showCustomDutyTimes=false;
 openEditEntry(state.duties[0].id,state.duties[0].entries[0].id);document.getElementById('entryDate').value='2026-10-06';document.getElementById('entryStart').value='03:00';document.getElementById('entryEnd').value='03:20';document.getElementById('entryNote').value='Geändert';document.getElementById('saveEntry').onclick();check('Einsatzformular Bearbeiten erhält ID',state.duties[0].entries.length===1&&minutes(state.duties[0].entries[0])===20);
 currentView='monat';selectedMonth=new Date(2026,9,1);renderMonth();check('Übersicht erzeugt Vergütung und Abgleich',main.innerHTML.includes('payrollComparison')&&main.innerHTML.includes('Rufbereitschaft'));check('Berechnungshilfe ist standardmäßig eingeklappt und dynamisch',main.innerHTML.includes('calculationHelpToggle')&&main.innerHTML.includes('50,96')&&main.innerHTML.includes('hidden'));
 check('Monatsliste zeigt zentrale gerundete Stunden pro Dienst',state.duties.every(d=>main.innerHTML.includes(hourLabel(dutyRoundedHours(d))+' gerundet')));
 const helpPaySetting=state.settings.showPay;state.settings.showPay=false;renderMonth();check('Dienststunden bleiben ohne Vergütung sichtbar',main.innerHTML.includes('duty-rounded-hours')&&main.innerHTML.includes(' gerundet'));state.settings.showPay=helpPaySetting;
 renderDutyDetail(state.duties[0].id);check('Detail erzeugt Einzelvergütung',main.innerHTML.includes('entry-pay')&&main.innerHTML.includes('RB-Staffel'));
 openMenu();check('Einstellungen enthalten bestätigte FZA-Auswahl',modalContent.innerHTML.includes('Mit Freizeitausgleich (35 %)')&&modalContent.innerHTML.includes('Gruppe II'));
 check('Vergütungsschalter ist direkt und verständlich erreichbar',modalContent.innerHTML.includes('Vergütung anzeigen')&&!modalContent.innerHTML.includes('Stundenlohn anzeigen'));
 check('AVR-Auswahl enthält alle Arztgruppen und Stufen',modalContent.innerHTML.includes('Assistenzarzt')&&modalContent.innerHTML.includes('Fachärztin/Facharzt')&&modalContent.innerHTML.includes('Oberärztin/Oberarzt')&&modalContent.innerHTML.includes('Leitende Oberärztin'));
 const payToggle=document.getElementById('showPayToggle');payToggle.checked=false;payToggle.onchange();check('Vergütungsschalter blendet Berechnung direkt aus',state.settings.showPay===false&&document.getElementById('paySettings').hidden===true);
 payToggle.checked=true;payToggle.onchange();check('Vergütungsschalter schaltet Berechnung wieder ein',state.settings.showPay===true&&document.getElementById('paySettings').hidden===false);
 check('Abrechnungsmonat Jahreswechsel',payrollDefaultPaymentMonth(new Date(2026,11,1))==='2027-01');
 return result;
})()`,context);
checks.push(...uiChecks);
const tariffChecks=vm.runInContext(`(function(){
 const result=[];function check(name,condition){if(!condition)throw Error(name);result.push(name);}
 const original=JSON.stringify(state);
 const defaults=normalizeSettings({showPay:true,employmentFraction:1});
 const historic=JSON.stringify(defaults.rateHistory);
 const storedDuties=JSON.stringify(state.duties);
 function form(group='II',stage=1,date='2026-11-25'){
   state.settings=normalizeSettings(JSON.parse(JSON.stringify(defaults)));openMenu();
   document.getElementById('tariffGroup').value=group;
   document.getElementById('tariffStage').value=String(stage);
   document.getElementById('rateValidFrom').value=date;
   document.getElementById('employmentFraction').value='100';
   document.getElementById('holidayTimeOff').value='yes';
   document.getElementById('showPayToggle').checked=true;
   document.getElementById('tariffDetails').open=false;
 }
 for(const [group,count] of [['I',6],['II',6],['III',3]])for(let stage=1;stage<=count;stage++){
   form(group,stage);document.getElementById('tariffStage').onchange();
   const ref=referenceRates('2026-11-25',group,stage);
   check('Gruppe '+group+' Stufe '+stage+' lädt passende Werte',
     ['workHourlyRate','allowanceHourlyRate','supplementBaseRate'].every(k=>Number(document.getElementById(k).value)===cents(ref[k])));
   document.getElementById('savePaySettings').onclick();
   const saved=ratesForDuty({date:'2026-11-25'});
   check('Gruppe '+group+' Stufe '+stage+' speichert und übersteht Neustart',
     saved.tariffGroup===group&&saved.tariffStage===stage&&loadState().settings.tariffGroup===group&&loadState().settings.tariffStage===stage);
   check('Gruppe '+group+' Stufe '+stage+' erhält Historie und Einsätze',
     JSON.stringify(state.settings.rateHistory.filter(r=>r.validFrom<'2026-11-25'))===historic&&JSON.stringify(state.duties)===storedDuties);
 }
 form('II',6);document.getElementById('tariffGroup').value='III';document.getElementById('tariffGroup').onchange();
 check('Gruppenwechsel normalisiert ungültige Stufe und aktualisiert Betrag',document.getElementById('tariffStage').value==='1'&&Number(document.getElementById('workHourlyRate').value)===cents(referenceRates('2026-11-25','III',1).workHourlyRate));
 for(const stage of [1,2]){
   form('IV',stage);document.getElementById('tariffStage').onchange();
   check('Unvollständige Gruppe IV/'+stage+' übernimmt keine alten Einsatzwerte',document.getElementById('workHourlyRate').value===''&&document.getElementById('supplementBaseRate').value===''&&document.getElementById('tariffDetails').open);
   const before=JSON.stringify(state.settings);document.getElementById('savePaySettings').onclick();
   check('Unvollständige Gruppe IV/'+stage+' wird nicht als Nulltarif gespeichert',JSON.stringify(state.settings)===before);
 }
 form('II',2,'2027-01-01');document.getElementById('rateValidFrom').onchange();
 check('Nicht verifizierter Zeitraum leert alte Werte und Bestätigung',document.getElementById('workHourlyRate').value===''&&!document.getElementById('ratesConfirmed').checked);
 form('II',2,'2026-03-01');document.getElementById('tariffStage').onchange();document.getElementById('savePaySettings').onclick();
 check('Rückwirkender Gruppenwechsel gilt ab gewähltem Datum',ratesForDuty({date:'2026-03-01'}).tariffStage===2&&ratesForDuty({date:'2026-02-28'}).tariffStage===1);
 const once=JSON.stringify(state.settings);state.settings=normalizeSettings(state.settings);
 check('Normalisierung der geänderten Tarifhistorie ist idempotent',JSON.stringify(state.settings)===once);
 form();document.getElementById('tariffStage').onchange();
 check('Gespeicherte persönliche Werte werden unverändert geladen',document.getElementById('workHourlyRate').value==='50.96'&&document.getElementById('ratesConfirmed').checked);
 document.getElementById('workHourlyRate').value='60.12';document.getElementById('workHourlyRate').oninput();
 check('Manuelle Änderung entfernt alte Tarifbestätigung',!document.getElementById('ratesConfirmed').checked);
 document.getElementById('savePaySettings').onclick();
 check('Manuelle Werte bleiben unterstützt',ratesForDuty({date:'2026-11-25'}).workHourlyRate===60.12&&!ratesForDuty({date:'2026-11-25'}).ratesConfirmed);
 form();check('Tarifwerte standardmäßig eingeklappt und alte feste Gruppenbehauptung entfernt',modalContent.innerHTML.includes('<details id="tariffDetails" class="tariff-details">')&&!modalContent.innerHTML.includes('Bestätigter Ausgangswert'));
 const restored=JSON.parse(original);state.settings=restored.settings;state.duties=restored.duties;
 return result;
})()`,context);
checks.push(...tariffChecks);
checks.push(...vm.runInContext(`(()=>{
const checks=[]; const check=(name,ok)=>{if(!ok)throw Error(name);checks.push(name);};
state.settings=normalizeSettings({showPay:true});state.duties=[];
let p=grossForecast('2026-11');
check('Bruttoprognose trennt NRW-Tabellenwert und RB',p.base===7552.19&&p.rb===0&&p.total===7552.19);
check('Unbekannte Tarifperiode ohne Grundgehalt bleibt offen',grossForecast('2027-01').total===null);
state.settings.rateHistory.at(-1).monthlyBaseSalary=6200;
check('Gespeichertes Grundgehalt hat Vorrang',grossForecast('2026-11').base===6200);
state.settings.grossForecast={'2026-11':{base:6000,other:31.11}};
state.duties=[{id:'test',date:'2026-10-05',entries:[]}];
p=grossForecast('2026-11');
check('Folgemonat enthält Grundgehalt, RB und Zuschlag getrennt',p.base===6000&&p.rb===86.84&&p.other===31.11&&p.total===6117.95);
state.settings.payroll['2026-10']={paymentMonth:'2026-12'};
check('Manuelle Zuordnung verschiebt RB ohne Doppelzählung',grossForecast('2026-11').rb===0&&grossForecast('2026-12').rb===86.84);
saveState();
check('Monatswerte und Grundgehalt überstehen Sicherungsformat',loadState().settings.grossForecast['2026-11'].other===31.11&&loadState().settings.rateHistory.at(-1).monthlyBaseSalary===6200);
return checks;
})()`,context));

fs.writeFileSync(path.join(__dirname,'core-results.json'),JSON.stringify({host:'Node production-script VM, Europe/Berlin',passed:checks.length,failed:0,checks},null,2));
console.log(checks.length+' calculation / tariff / migration checks passed');



