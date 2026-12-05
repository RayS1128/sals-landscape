export const pricingMode='mixed';
// Mario-confirmed starting rates. Includes material, labor and standard preparation; additional grading/demolition extra.
// Minimum price covers minimumQuantity; additionalUnitPrice applies only above it.
export const services=[
 {id:'turf',name:'Artificial turf',unit:'sq ft',kind:'area',icon:'✳',description:'A greener everyday space',approved:true,rate:{perSqFt:7,maxPerSqFt:9,minimumPrice:2000}},
 {id:'pavers',name:'Pavers',unit:'sq ft',kind:'area',icon:'▦',description:'From $11/sq ft · $2,000 minimum',approved:true,rate:{perUnit:11,minimumPrice:2000}},
 {id:'travertine',name:'Travertine',unit:'sq ft',kind:'area',icon:'▤',description:'From $14/sq ft · $2,000 minimum',approved:true,rate:{perUnit:14,minimumPrice:2000}},
 {id:'edging',name:'Concrete edging',unit:'linear ft',kind:'length',icon:'⌁',description:'Define your landscape',rate:{minimumQuantity:50,minimumPrice:900,additionalUnitPrice:14}},
 {id:'plants',name:'5-gallon plants',unit:'plants',kind:'count',icon:'♧',description:'From $50 each · $1,500 minimum',approved:true,rate:{perUnit:50,minimumPrice:1500}},
 {id:'irrigation',name:'Irrigation zones',unit:'zones',kind:'count',icon:'◉',description:'From $2,200 per zone',approved:true,rate:{perUnit:2200,minimumPrice:2200}},
 {id:'coping',name:'Pool coping',unit:'sq ft',kind:'area',icon:'▰',description:'From $25/sq ft · $2,500 minimum',approved:true,rate:{perUnit:25,minimumPrice:2500}},
 {id:'rock',name:'Landscape rock',unit:'tons',kind:'weight',icon:'◆',description:'From $210/ton · $2,000 minimum',approved:true,rate:{perUnit:210,minimumPrice:2000}},
 {id:'block',name:'Block wall',unit:'linear ft',kind:'length',icon:'▦',description:'From $180/linear ft · $1,800 minimum',approved:true,rate:{perUnit:180,minimumPrice:1800}},
 {id:'design',name:'Design / other services',unit:'project',kind:'custom',icon:'↗',description:'Design, lighting & commercial',rate:null}
];
export function priceService(quantity,rate){
 if(!Number.isFinite(quantity)||quantity<=0||quantity>1000000)return null;
 if(!rate)return null;
 if(Number.isFinite(rate.perUnit))return Math.round(Math.max(rate.minimumPrice,quantity*rate.perUnit)*100)/100;
 if(Number.isFinite(rate.perSqFt))return Math.round(Math.max(rate.minimumPrice,quantity*rate.perSqFt)*100)/100;
 if(!['minimumQuantity','minimumPrice','additionalUnitPrice'].every(k=>Number.isFinite(rate[k])&&rate[k]>=0))throw new Error('Invalid service pricing');
 return Math.round((rate.minimumPrice+Math.max(0,quantity-rate.minimumQuantity)*rate.additionalUnitPrice)*100)/100;
}
export function quantityFor(service,measurement){
 if(service.kind==='custom')return null;
 if(!measurement)return null;
 let quantity;
 if(service.kind==='area'&&measurement.mode!=='direct'){
  if(!measurement.areas?.length)return null;
  quantity=0;
  for(const area of measurement.areas){
   const length=Number(area.length),width=Number(area.width);
   if(!Number.isFinite(length)||!Number.isFinite(width)||length<=0||width<=0)return null;
   quantity+=length*width;
  }
 }else quantity=Number(measurement.quantity);
 if(!Number.isFinite(quantity)||quantity<=0||quantity>1000000)return null;
 if(service.kind==='count'&&!Number.isInteger(quantity))return null;
 return quantity;
}
export function calculate(selected,measurements){
 const rows=services.filter(s=>selected.includes(s.id)).map(s=>{const quantity=quantityFor(s,measurements[s.id]);return {...s,quantity,total:priceService(quantity,s.rate),totalHigh:priceService(quantity,s.rate?.maxPerSqFt?{...s.rate,perSqFt:s.rate.maxPerSqFt}:s.rate)}});
 return {rows,totalHigh:Math.round(rows.reduce((sum,row)=>sum+(row.totalHigh??0),0)*100)/100,total:Math.round(rows.reduce((sum,row)=>sum+(row.total??0),0)*100)/100,custom:rows.filter(r=>r.kind==='custom'),incomplete:rows.filter(r=>r.kind!=='custom'&&r.total===null),priced:rows.filter(r=>r.total!==null)};
}
