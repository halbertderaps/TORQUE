const $=s=>document.querySelector(s),dlg=$('dialog'),tabs=['Garaje','Taller','Gastos','Archivo','Más'],parts=['Motor','Frenos','Batería','Suspensión','Neumáticos','Filtros','Transmisión','Climatización','Otros'],docs=['ITV','Seguro','Facturas','Documentación'],types=['Repostaje','Recarga','Aparcamiento','Peajes','Accesorios','Impuestos','Otro gasto'],key='torque.v1'
const paths=['M3 11l2-6h14l2 6M2 11h20v8H2zM5 19v2m14-2v2M5 15h2m10 0h2','M21 5l-5 5-3-3 5-5Q9 1 10 10L2 18q-1 4 4 4l8-8Q23 15 21 5Z','M2 6h19v14H2zM2 6l15-4v4m5 5h-7v5h7Z','M2 6V4h8l2 3h10v13H2z','M3 6h18M3 12h18M3 18h18','M5 16v-6a7 7 0 0 1 14 0v6l2 2H3zM10 21h4','M12 5v14M5 12h14','M3 19a10 10 0 1 1 18 0ZM12 15l5-6','M5 2h10l4 4v16H5zM9 10h6m-6 5h6','M3 3h18v18H3zM7 7h10M7 12h1m4 0h1m4 0h.1M7 17h1m4 0h1m4 0h.1','M12 2a10 10 0 1 0 .01 0M12 6v6l4 2','M3 6h16v12H3zM22 10v4M7 12h8M11 9v6']
const icon=i=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>',esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),num=x=>Number(x).toLocaleString('es-ES'),eur=x=>Number(x).toLocaleString('es-ES',{style:'currency',currency:'EUR'}),date=(d=new Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'),fmt=d=>d.split('-').reverse().join('/'),row=(i,t,s,a)=>'<button class="row" onclick="'+a+'">'+icon(i)+'<span><b>'+t+'</b><small>'+s+'</small></span></button>',btn=(t,a)=>'<button class="primary" onclick="'+a+'">'+t+'</button>'
let page=0,db=JSON.parse(localStorage.getItem(key)||'null')||{name:'Toyota RAV4',version:'XA50 · Híbrido',km:'',records:[]}
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{alert('No se pudo guardar. Comprueba el espacio disponible.');location.reload();return}dlg.close();render()}
function modal(t,s){$('dialog h3').textContent=t;$('#details').innerHTML=s;lock.set(true);if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function pending(){
let seen=new Set
return db.records.filter(r=>{if(!r.due&&!r.next||seen.has(r.type))return false;seen.add(r.type);return true}).map(r=>{
let km=r.next&&db.km!==''?r.next-db.km:Infinity,days=r.due?(Date.parse(r.due)-Date.parse(date()))/86400000:Infinity
return {r,score:Math.min(km/1000,days/30),label:[r.next?num(r.next)+' km':'',r.due?fmt(r.due):''].filter(Boolean).join(' · ')}}).sort((a,b)=>a.score-b.score)}
function reminders(){return pending().map(x=>row(5,esc(x.r.type), (x.score<=1?'<span class=warn>'+(x.score<=0?'Pendiente':'Próximo')+' · </span>':'')+x.label,'edit('+db.records.indexOf(x.r)+')'))}
function alerts(){modal('Avisos',reminders().join('')||'Sin vencimientos configurados')}
function historyRows(type){return db.records.map((r,j)=>!type||type===r.type?row(8,esc(r.type)+' · '+fmt(r.day),esc(r.note)+(r.cost?' · '+eur(r.cost):'')+(r.km?' · '+num(r.km)+' km':''),'edit('+j+')'):'').join('')}
function group(i){let type=[...parts,...docs][i];modal(type||'Historial',btn('Nuevo registro','edit(-1,'+i+')')+(historyRows(type)||'<small>Sin registros todavía</small>'))}
function go(i){page=i;render();scrollTo(0,0)}
function render(){
db.records.sort((a,b)=>b.day.localeCompare(a.day))
$('#bell').innerHTML=icon(5)+(pending().filter(x=>x.score<=1).length||'')
$('nav').innerHTML=tabs.map((t,i)=>'<button class="'+(page===i?'on':'')+'" onclick="go('+i+')">'+icon(i)+t+'</button>').join('')
$('#hero').innerHTML='<section>'+icon(page)+'<i>/</i>'+tabs[page]+'<small>'+ (page?'RAV4':'Mi vehículo')+'</small></section><figure><img alt="'+tabs[page]+' · Toyota RAV4" src="'+page+'.webp">'+(page===1?[[32.8,42],[42.6,79],[58.5,60],[72,46]].map(([x,y],i)=>'<button class=pin style="left:'+x+'%;top:'+y+'%" aria-label="'+parts[i]+'" onclick="group('+i+')"></button>').join(''):'')+'</figure>'
let s=''
if(!page)s=garage()
if(page===1)s=parts.map((p,i)=>{let r=db.records.find(r=>r.type===p);return row([1,7,11,1,7][i]||1,p,r?fmt(r.day)+' · '+esc(r.note):'Sin intervenciones','group('+i+')')}).join('')
if(page===2)s=expenses()
if(page===3)s=docs.map((d,i)=>row(8,d,db.records.filter(r=>r.type===d).length+' registros','group('+(i+parts.length)+')')).join('')+row(10,'Historial completo','Revisiones, documentos y gastos','group(-1)')
if(page===4)s=row(9,'Calculadoras','Coste por km, consumo y presupuesto','calc()')+row(0,'Mi vehículo','Ficha y kilometraje','profile()')+row(3,'Copia de seguridad','Exportar o restaurar datos','backup()')+row(5,'Vencimientos','Fechas y kilometraje','alerts()')
$('main').innerHTML=[1,3,4].includes(page)?(page===1?'<small>Toca un punto azul para consultar el historial. Esquema orientativo.</small>':'')+list(s)+(page===4?'<small>TORQUE · v0.2.0 · Datos locales</small>':''):s}
function field(n,l,v='',t='text',req=false){return '<label>'+l+'<input name="'+n+'" type="'+t+'" '+(req?'required ':'')+(t==='number'?'min="0" max="99999999" step="'+(['km','next'].includes(n)?1:0.001)+'" ':'maxlength="120" ')+(n==='day'?'max="'+date()+'" ':'')+'value="'+esc(v)+'"></label>'}
function form(t,s,fn){modal(t,'<form>'+s+'<button class=primary>Guardar</button></form>');$('form').onsubmit=e=>{e.preventDefault();fn(Object.fromEntries(new FormData(e.target)))}}
function profile(only=false){form(only?'Actualizar km':'Ficha del RAV4',(only?'':field('name','Nombre',db.name,'text',true)+field('version','Año, versión y acabado',db.version))+field('km','Kilometraje actual',db.km,'number',only),v=>{if(db.records.some(r=>r.km&&+r.km>+v.km))return alert('Hay registros con más kilómetros. Revísalos primero.');Object.assign(db,v);save()})}
function edit(j=-1,i=-1){
let r=db.records[j]||{day:date(),km:db.km,type:[...parts,...docs][i]||types[0]}
form(j<0?'Nuevo registro':'Editar registro','<label>Concepto<select name=type>'+[...types,...parts,...docs].map(t=>'<option '+(t===r.type?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'+field('day','Fecha del registro',r.day,'date',true)+field('note','Detalle, taller o referencia',r.note)+'<div class=grid>'+field('km','Kilómetros',r.km,'number')+field('cost','Importe (€)',r.cost,'number')+'</div>'+field('liters','Litros (si procede)',r.liters,'number')+'<small>Próximo aviso opcional · Se usará el último aviso definido para este concepto.</small>'+field('due','Vencimiento',r.due,'date')+field('next','Odómetro objetivo (km)',r.next,'number')+(j<0?'':'<button type=button class=warn onclick="removeEntry('+j+')">Eliminar registro</button>'),v=>{if(j<0)db.records.unshift(v);else db.records[j]=v;if(+v.km>+db.km)db.km=v.km;save()})}
function removeEntry(j){if(confirm('¿Eliminar este registro?')){db.records.splice(j,1);save()}}
const list=html=>html?'<div class=list>'+html+'</div>':''
const dataLine=(name,value)=>'<div class="line data"><span>'+name+'</span><b>'+value+'</b></div>'
const rate=n=>n.toLocaleString('es-ES',{minimumFractionDigits:4,maximumFractionDigits:4})+' €/km'
const decimal=n=>n.toLocaleString('es-ES',{maximumFractionDigits:2})
const sum=items=>items.reduce((a,r)=>a+Math.round(+r.cost*100),0)/100
function readings(){
 const fuel=db.records.filter(r=>r.type==='Repostaje'&&+r.liters>0&&+r.cost>0)
 const liters=fuel.reduce((a,r)=>a+Number(r.liters),0)
 return {price:liters?+(sum(fuel)/liters).toFixed(3):'',liters,count:fuel.length}
}
function garage(){
 const current=sum(db.records.filter(r=>r.day.startsWith(date().slice(0,7)))),alarms=reminders(),v=estimate(db.plan||{})
 return list(row(0,esc(db.name),esc(db.version)||'Ficha del vehículo','profile()'))+
 '<div class=grid><button class=tile onclick="profile(true)"><small>Kilometraje</small><h3>'+(db.km===''?'Añadir km':num(db.km)+' km')+'</h3><span>Actualizar ›</span></button><button class=tile onclick="go(2)"><small>Gasto del mes</small><h3>'+eur(current)+'</h3><span>Ver gastos ›</span></button></div>'+
 btn('＋ Registrar actividad','edit()')+
 '<div class=line><b>Próximos avisos</b><button class=on onclick="alerts()">Ver todos</button></div>'+
 list(alarms.slice(0,2).join('')||row(5,'Configurar revisión','Por fecha o kilometraje','edit(-1,0)'))+
 list(row(9,v?rate(v.unit):'Coste por kilómetro',v?'Estimación guardada · '+eur(v.year/12)+'/mes':'Combustible, gastos anuales y viajes','calc()')+row(10,'Historial',db.records.length+' registros','group(-1)'))
}
let period=0
function shiftMonth(n){period=Math.min(0,period+n);render()}
function expenses(){
 const now=new Date(),end=new Date(now.getFullYear(),now.getMonth()+period,1)
 const months=Array.from({length:6},(_,i)=>new Date(end.getFullYear(),end.getMonth()-5+i,1))
 const monthly=m=>db.records.filter(r=>r.day.startsWith(date(m).slice(0,7))&&+r.cost>0)
 const values=months.map(m=>sum(monthly(m))),max=Math.max(...values,1),records=monthly(end),fuel=readings()
 const groups=['Combustible y recarga','Mantenimiento','Documentación','Otros']
 const totals=groups.map((_,i)=>sum(records.filter(r=>(types.slice(0,2).includes(r.type)?0:parts.includes(r.type)?1:docs.includes(r.type)?2:3)===i)))
 return '<div class="line period"><button aria-label="Mes anterior" onclick="shiftMonth(-1)">‹</button><b>'+end.toLocaleString('es',{month:'long',year:'numeric'})+'</b><button aria-label="Mes siguiente" '+(period?'':'disabled')+' onclick="shiftMonth(1)">›</button></div>'+
 '<article class=summary><small>Gasto del mes</small><h2>'+eur(values[5])+'</h2><div class=line><small>Media mensual · 6 meses naturales</small><b>'+eur(values.reduce((a,b)=>a+b)/6)+'</b></div></article>'+
 btn('＋ Registrar gasto','edit()')+row(9,'Calculadora de costes','Coste por kilómetro y por trayecto','calc()')+
 '<article><b>Evolución mensual</b><div class=bars>'+months.map((m,i)=>'<div><small>'+Math.round(values[i])+'€</small><span style="height:'+Math.max(1,90*values[i]/max)+'px"></span><small>'+m.toLocaleString('es',{month:'short'})+'</small></div>').join('')+'</div></article>'+
 (records.length?'<article>'+groups.map((g,i)=>totals[i]?dataLine(g,eur(totals[i])):'').join('')+'</article>':'')+
 (fuel.count?row(7,'Precio medio · '+fuel.price.toLocaleString('es')+' €/L',decimal(fuel.liters)+' L en '+fuel.count+' repostajes con importe · Todo el historial','calc()'):'')+
 '<b>Movimientos del mes</b>'+(list(records.map(r=>row(2,esc(r.type)+' · '+eur(r.cost),fmt(r.day)+' '+esc(r.note),'edit('+db.records.indexOf(r)+')')).join(''))||'<small>No hay gastos registrados este mes.</small>')
}
const annual={insurance:'Seguro',tax:'Impuestos e ITV',maintenance:'Taller y revisiones',tires:'Neumáticos',parking:'Garaje y otros',loss:'Depreciación'}
function estimate(v){
 const read=k=>Number(String(v[k]??'').trim().replace(',','.'))
 const price=read('price'),usage=read('usage'),km=read('annualKm')
 if(!(price>0&&usage>0&&km>0))return null
 const fixed=Object.keys(annual).reduce((a,k)=>a+read(k),0),fuel=price*usage/100,year=fixed+fuel*km,unit=year/km
 const distance=read('distance')*(v.round===true?2:1),liters=usage*distance/100,extra=read('extra'),people=read('people')||1
 return {fixed,fuel,year,unit,distance,liters,cash:liters*price+extra,trip:unit*distance+extra,people,km}
}
function calc(){
 const history=readings(),initial={price:history.price,people:1,...db.plan}
 const input=(k,t)=>'<label>'+t+'<input autocomplete=off inputmode="'+(k==='people'?'numeric':'decimal')+'" name="'+k+'" value="'+esc(initial[k])+'" placeholder="'+(k in annual||k==='extra'?'0':'—')+'"></label>'
 modal('Coste del coche','<form id=costs><div class=grid>'+input('price','Combustible · €/L')+input('usage','Consumo · L/100 km')+'</div>'+
 (history.price?'<button type=button class=on id=average>Usar media de repostajes · '+num(history.price)+' €/L</button>':'')+
 input('annualKm','Kilómetros al año')+
 '<details><summary>Gastos anuales opcionales (€)</summary><div class=grid>'+Object.entries(annual).map(([k,t])=>input(k,t)).join('')+'</div><small>Introduce importes anuales sin combustible. Para la depreciación utiliza la pérdida de valor de un año.</small></details>'+
 '<output id=result aria-live=polite></output><b>Simular un viaje</b><div class=grid>'+input('distance','Distancia · km')+input('people','Personas')+'</div><label class=round><input type=checkbox name=round '+(initial.round?'checked':'')+'> Ida y vuelta · duplicar distancia</label>'+input('extra','Peajes y aparcamiento del viaje completo (€)')+'<output id=trip></output><button class=primary>Guardar estimación</button><small>La simulación no añade gastos al historial.</small></form>'+
 row(9,'Calcular consumo real','Con litros consumidos y distancia','manualCalc()'))
 const f=$('#costs')
 function refresh(){
 const v=Object.fromEntries(new FormData(f));v.round=f.elements.round.checked
 let invalid=false
 for(const [k,val] of Object.entries(v)){
 if(k==='round')continue
 v[k]=val.trim().replace(',','.')
 const bad=v[k]!==''&&(!/^\d+(\.\d{0,6})?$/.test(v[k])||+v[k]>99999999||k==='people'&&(!Number.isInteger(+v[k])||+v[k]<1))
 f.elements[k].setAttribute('aria-invalid',String(bad));invalid ||=bad
 }
 const a=invalid?null:estimate(v)
 $('#result').innerHTML=a?'<article class=summary><small>Coste estimado por kilómetro</small><h2>'+rate(a.unit)+'</h2><div class=line><small>Solo combustible</small><b>'+rate(a.fuel)+'</b></div></article><article>'+dataLine('Cada 100 km',eur(a.unit*100))+dataLine('Gasto mensual',eur(a.year/12))+dataLine('Combustible anual',eur(a.km*a.fuel))+dataLine('Otros costes anuales',eur(a.fixed))+dataLine('Total anual',eur(a.year))+'</article><small>'+(a.fixed?'Incluye los gastos anuales introducidos.':'Solo incluye combustible. Añade gastos anuales para estimar el coste total.')+'</small>':'<small>'+(invalid?'Revisa los campos marcados. Usa números positivos sin separador de miles.':'Introduce precio, consumo y kilómetros anuales mayores que cero.')+'</small>'
 $('#trip').innerHTML=a&&a.distance?'<article>'+dataLine(decimal(a.distance)+' km',decimal(a.liters)+' L')+dataLine('Combustible',eur(a.distance*a.fuel))+dataLine('Desembolso con extras',eur(a.cash))+dataLine('Por persona',eur(a.cash/a.people))+dataLine('Con costes anuales prorrateados',eur(a.trip))+'</article>':''
 f.querySelector('.primary').disabled=!a
 return a?v:null
 }
 if(history.price)$('#average').onclick=()=>{f.elements.price.value=history.price;refresh()}
 f.oninput=refresh;f.onsubmit=e=>{e.preventDefault();const v=refresh();if(v){db.plan=v;save()}};refresh()
}
function manualCalc(){modal('Consumo real','<small>Introduce los datos del mismo periodo.</small>'+field('dist','Distancia recorrida (km)','','number')+field('total','Gasto total (€)','','number')+field('fuel','Combustible consumido (L)','','number')+field('months','Duración en meses',1,'number')+'<output></output>')
let update=()=>{let [d,c,f,m]=[...$('#details').querySelectorAll('input')].map(e=>e.value===''||!e.validity.valid?NaN:+e.value)
$('output').innerHTML=[d>0&&c>=0?(c/d).toLocaleString('es',{maximumFractionDigits:4})+' €/km':'',m>0&&c>=0?eur(c/m)+'/mes':'',d>0&&f>=0?num(100*f/d)+' L/100 km':''].filter(Boolean).join('<br>')}
$('#details').querySelectorAll('input').forEach(e=>e.oninput=update)}
function backup(){modal('Copia de seguridad','<p>Los datos se guardan solo en este navegador. Exporta una copia antes de borrar los datos o cambiar de dispositivo.</p>'+btn('Exportar JSON','download()')+'<label>Restaurar copia<input type=file accept=".json"></label>')
$('dialog input').onchange=async e=>{try{let v=JSON.parse(await e.target.files[0].text()),str=x=>typeof x==='string',number=x=>str(x)&&(+x>=0&&+x<=99999999),day=x=>str(x)&&/^\d{4}-\d\d-\d\d$/.test(x)
if(!str(v.name)||!str(v.version)||!number(v.km)||!Array.isArray(v.records)||!v.records.every(r=>day(r.day)&&(!r.due||day(r.due))&&str(r.note)&&[...parts,...types,...docs].includes(r.type)&&[r.cost,r.km,r.next,r.liters].every(number)))throw Error()
if(confirm('¿Sustituir los datos actuales por la copia?')){db=v;save()}}catch{alert('Copia no válida')}}}
function download(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='TORQUE-'+date()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
render()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
