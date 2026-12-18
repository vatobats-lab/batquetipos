const fs = require('fs');
const vm = require('vm');
const path = require('path');
const root = __dirname;
const ids = ['home','quiz','results','quizTitle','counter','bar','progress','previous','next','dimension','question','answers','resultBody','menList','womenList'];
const elements = Object.fromEntries(ids.map(id => [id, {
  id, textContent:'', innerHTML:'', disabled:false, value:'', style:{}, attrs:{},
  classList:{add(){},remove(){},contains(){return false}},
  setAttribute(k,v){this.attrs[k]=v}, remove(){}
}]));
const document = {getElementById(id){return elements[id] ||= {id,innerHTML:'',textContent:'',style:{},classList:{add(){},remove(){}},setAttribute(){}}}, createElement(){return {setAttribute(){},style:{},select(){},remove(){}}}, body:{appendChild(){}}};
const context = {document, window:{scrollTo(){}}, console, alert(msg){throw new Error(msg)}, navigator:{}, Math, Object, Array, String, Number, JSON};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root,'data.js'),'utf8'),context);
vm.runInContext(fs.readFileSync(path.join(root,'app.js'),'utf8'),context);
const cases = [
  {mode:'male', answers:Array.from({length:24},(_,i)=>i%2===0?0:1), keys:['caballero','samurai']},
  {mode:'female', answers:Array.from({length:24},(_,i)=>i%2===0?0:1), keys:['hada','sirena']}
];
for (const test of cases) {
  vm.runInContext(`mode=${JSON.stringify(test.mode)}; answers=${JSON.stringify(test.answers)}; analyze()`,context);
  const html=elements.resultBody.innerHTML;
  for(const key of test.keys){
    if(!html.includes('<svg') || !fs.readFileSync(path.join(root,'app.js'),'utf8').includes(`${key}:`)) throw new Error(`${test.mode}: no se incluyó la runa ${key}`);
    if(!fs.existsSync(path.join(root,'assets/runes',`${key}.svg`))) throw new Error(`Falta archivo SVG ${key}`);
  }
  if(!html.includes('Arquetipo dominante')||!html.includes('Segundo arquetipo')) throw new Error(`${test.mode}: faltan secciones de arquetipos`);
  if(!html.includes('Correspondencia con el tarot')||!html.includes('Arcano representativo:')||!html.includes('Arcano de sombra:')) throw new Error(`${test.mode}: faltan correspondencias de tarot en el resultado`);
}
const svgFiles=fs.readdirSync(path.join(root,'assets/runes')).filter(x=>x.endsWith('.svg'));
if(svgFiles.length!==8) throw new Error(`Se esperaban 8 SVG, hay ${svgFiles.length}`);
const mappings=['IV · El Emperador','XV · El Diablo','VIII · La Fuerza','IX · El Ermitaño','0 · El Loco','XVI · La Torre','VII · El Carro','I · El Mago','XVII · La Estrella','XVIII · La Luna','III · La Emperatriz','VI · Los Enamorados','II · La Sacerdotisa','V · El Sumo Sacerdote','XIX · El Sol','XIII · La Muerte'];
const source=fs.readFileSync(path.join(root,'app.js'),'utf8');
for(const arcana of mappings) if(!source.includes(arcana)) throw new Error(`Falta correspondencia: ${arcana}`);
console.log('OK: resultados masculino y femenino incluyen runas SVG incrustadas y arcanos luminosos/sombra; las 8 correspondencias y 8 SVG fuente están presentes.');
