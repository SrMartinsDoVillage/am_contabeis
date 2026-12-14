(function(){
const {useState,useEffect,useRef,useCallback}=React;
const WA_D='M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z';
const Ico=(paths,size=22)=>React.createElement('svg',{width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':'true'},paths.map((d,i)=>React.createElement('path',{key:i,d})));

/* ── Tax engine ── */
const SN={
  I:  {f:[180000,360000,720000,1800000,3600000,Infinity],a:[4,7.3,9.5,10.7,14.3,19],  d:[0,5940,13860,22500,87300,378000]},
  II: {f:[180000,360000,720000,1800000,3600000,Infinity],a:[4.5,7.8,10,11.2,14.7,30], d:[0,4500,9900,17100,62100,540000]},
  III:{f:[180000,360000,720000,1800000,3600000,Infinity],a:[6,11.2,13.5,16,21,33],    d:[0,9360,17640,35640,125640,648000]},
  V:  {f:[180000,360000,720000,1800000,3600000,Infinity],a:[15.5,18,19.5,20.5,23,30.5],d:[0,22500,47700,80100,180900,828000]},
};
function ae(rbt12,ax){const t=SN[ax];for(let i=0;i<t.f.length;i++)if(rbt12<=t.f[i])return((rbt12*t.a[i]/100)-t.d[i])/rbt12;return t.a[5]/100}
function simples(fat,folha,atv){
  const rbt12=fat*12;
  let ax;
  if(atv==='int'){ax=folha/fat>=0.28?'III':'V'}
  else if(atv==='svc'){ax='III'}
  else if(atv==='com'){ax='I'}
  else{ax='II'}
  const a=ae(rbt12,ax);
  return{val:fat*a,aliq:a*100,ax,fr:folha/fat}
}
function presumido(fat,folha,atv){
  const svc=atv!=='com';
  const bIRPJ=fat*(svc?.32:.08),bCSLL=fat*(svc?.32:.12);
  const irpj=bIRPJ*.15+Math.max(0,bIRPJ-20000)*.10;
  const csll=bCSLL*.09,pis=fat*.0065,cofins=fat*.03;
  const iss=fat*(svc?.035:.04),inss=folha*.20;
  const total=irpj+csll+pis+cofins+iss+inss;
  return{val:total,aliq:total/fat*100}
}
function mei(fat,atv){
  if(fat>6750)return null;
  const das=atv==='com'?82.05:86.05;
  return{val:das,aliq:das/fat*100}
}

/* ── Formatters ── */
const f0=v=>v.toLocaleString('pt-BR',{minimumFractionDigits:0,maximumFractionDigits:0});
const f2=v=>v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const fR=v=>'R$ '+f2(v);
const f1=v=>v.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});

/* ── URGENCY STRIP ── */
function UrgencyStrip(){
  const hoje=new Date();
  const ano=hoje.getFullYear(),mes=hoje.getMonth();
  // próximo DAS: dia 20 do mês atual ou próximo
  const das=new Date(ano,mes,20);
  if(das<=hoje)das.setMonth(das.getMonth()+1);
  const irpj=new Date(ano,mes%3===0?mes:mes+3-mes%3,30);
  if(irpj<=hoje)irpj.setMonth(irpj.getMonth()+3);
  const diff=d=>Math.ceil((d-hoje)/(1000*60*60*24));
  const dDas=diff(das),dIrpj=diff(irpj);
  return React.createElement('div',{
    className:'urg fixed top-0 left-0 right-0 z-[60] flex items-center justify-center gap-6 px-4 py-2',
    style:{background:'linear-gradient(to right,rgba(239,68,68,0.15),rgba(220,38,38,0.1))',backdropFilter:'blur(10px)',borderBottom:'1px solid rgba(239,68,68,0.2)'}
  },
    React.createElement('div',{className:'flex items-center gap-2'},
      React.createElement('span',{className:'w-1.5 h-1.5 rounded-full flex-shrink-0',style:{background:'#EF4444',animation:'badge-pulse 1.5s ease-in-out infinite'}}),
      React.createElement('span',{className:'text-xs',style:{color:'#FCA5A5'}},
        React.createElement('strong',{},'DAS'),
        ' vence em ',
        React.createElement('strong',{className:'tn'},dDas),' dias'
      )
    ),
    React.createElement('span',{className:'text-zinc-600 hidden sm:block'},'|'),
    React.createElement('div',{className:'hidden sm:flex items-center gap-2'},
      React.createElement('span',{className:'w-1.5 h-1.5 rounded-full flex-shrink-0',style:{background:'#2563EB'}}),
      React.createElement('span',{className:'text-xs text-zinc-400'},
        React.createElement('strong',{className:'text-zinc-300'},'IRPJ trimestral'),
        ' em ',React.createElement('strong',{className:'tn text-zinc-300'},dIrpj),' dias'
      )
    ),
    React.createElement('a',{
      href:'https://api.whatsapp.com/send?phone=5531971743868&text='+encodeURIComponent('Antônio, o DAS vence em '+dDas+' dias. Preciso regularizar minha empresa antes do vencimento.'),
      target:'_blank',rel:'noopener noreferrer',
      className:'ml-auto text-xs font-bold px-3 py-1 rounded-full flex-shrink-0',
      style:{background:'rgba(239,68,68,0.15)',color:'#FCA5A5',border:'1px solid rgba(239,68,68,0.3)'}
    },'Regularizar agora')
  )
}

/* ── NAVBAR ── */
function Nav({sec}){
  const [sc,setSc]=useState(false);
  const [mo,setMo]=useState(false);
  useEffect(()=>{const h=()=>setSc(window.scrollY>50);window.addEventListener('scroll',h,{passive:true});return()=>window.removeEventListener('scroll',h)},[]);
  const go=id=>{document.getElementById(id)?.scrollIntoView({behavior:'smooth'});setMo(false)};
  const lnks=[{id:'dor',l:'O Problema'},{id:'calc',l:'Calculadora'},{id:'svc',l:'Serviços'},{id:'antonio',l:'Quem Sou'},{id:'faq',l:'Dúvidas'},{id:'contato',l:'Contato'}];
  return React.createElement('header',{className:'fixed top-4 left-0 right-0 z-50 flex justify-center px-4'},
    React.createElement('nav',{
      'aria-label':'Principal',
      className:`flex items-center gap-4 px-5 py-3 rounded-full border transition-all duration-500 ${sc?'glass border-zinc-800/80 shadow-2xl shadow-black/50':'bg-zinc-950/60 border-zinc-800/40 backdrop-blur-md'}`,
      style:{maxWidth:'880px',width:'100%'}
    },
      React.createElement('a',{href:'#inicio','aria-label':'AM Contábeis, voltar ao topo',className:'flex items-center gap-2 mr-3'},
        React.createElement('div',{className:'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0',style:{background:'linear-gradient(135deg,#2563EB,#1E40AF)',color:'#fff'}},'AM'),
        React.createElement('span',{className:'hidden sm:block font-display font-semibold text-sm text-zinc-50 tracking-wide'},'Contábeis')
      ),
      React.createElement('div',{className:'hidden lg:flex items-center gap-5'},
        lnks.map(l=>React.createElement('a',{key:l.id,href:'#'+l.id,'aria-current':sec===l.id?'true':undefined,className:`nl whitespace-nowrap text-xs font-medium transition-colors ${sec===l.id?'text-blue-400 on':'text-zinc-400 hover:text-zinc-50'}`},l.l))
      ),
      React.createElement('a',{href:'https://api.whatsapp.com/send?phone=5531971743868&text='+encodeURIComponent('Olá Antônio! Vim pelo site da AM Contábeis e quero conversar.'),target:'_blank',rel:'noopener noreferrer',className:'ml-auto btn-navy inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs flex-shrink-0 whitespace-nowrap'},React.createElement('svg',{width:14,height:14,viewBox:'0 0 24 24',fill:'currentColor','aria-hidden':'true'},React.createElement('path',{d:WA_D})),'Falar no WhatsApp'),
      React.createElement('button',{type:'button',onClick:()=>setMo(!mo),'aria-label':mo?'Fechar menu':'Abrir menu','aria-expanded':mo,'aria-controls':'menu-mobile',className:'lg:hidden ml-2 text-zinc-400 p-2'},
        React.createElement('svg',{width:18,height:18,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:2},
          mo?React.createElement('path',{d:'M6 18L18 6M6 6l12 12'}):React.createElement('path',{d:'M3 12h18M3 6h18M3 18h18'})
        )
      )
    ),
    mo&&React.createElement('div',{id:'menu-mobile',className:'absolute top-16 left-4 right-4 rounded-2xl border border-zinc-800/80 glass p-4 flex flex-col gap-1 lg:hidden',style:{maxWidth:'880px',margin:'0 auto'}},
      lnks.map(l=>React.createElement('a',{key:l.id,href:'#'+l.id,onClick:()=>setMo(false),className:'block px-3 py-3 rounded-xl text-sm text-zinc-300 hover:text-blue-400 hover:bg-zinc-800/50 transition-colors'},l.l)),
      React.createElement('a',{href:'https://api.whatsapp.com/send?phone=5531971743868&text='+encodeURIComponent('Olá Antônio! Vim pelo site da AM Contábeis e quero conversar.'),target:'_blank',rel:'noopener noreferrer',onClick:()=>setMo(false),className:'btn-navy mt-2 py-3 rounded-full text-sm text-center'},'Falar no WhatsApp')
    )
  )
}

/* ── HERO ── */
function Hero({fat,setFat}){
  const s=simples(fat,fat*.30,'int');
  const p=presumido(fat,fat*.30,'int');
  const perda_mensal=p.val-s.val;
  const perda_anual=perda_mensal*12;

  return React.createElement('section',{id:'inicio',className:'relative min-h-screen flex items-center pt-28 pb-16 px-4 overflow-hidden'},
    React.createElement('div',{className:'glow',style:{width:700,height:700,left:'-20%',top:'5%',background:'rgba(239,68,68,0.06)'}}),
    React.createElement('div',{className:'glow',style:{width:500,height:500,right:'-10%',bottom:'10%',background:'rgba(59,130,246,0.08)'}}),

    React.createElement('div',{className:'relative z-10 w-full mx-auto',style:{maxWidth:'1200px'}},
      React.createElement('div',{className:'grid lg:grid-cols-2 gap-14 items-center'},

        /* LEFT */
        React.createElement('div',{className:'space-y-7'},
          /* Pain badge */
          React.createElement('div',{
            className:'badge-pulse inline-flex items-center gap-2.5 px-4 py-2 rounded-full border text-sm font-semibold',
            style:{borderColor:'rgba(59,130,246,0.4)',color:'#93C5FD',background:'rgba(59,130,246,0.08)'}
          },
            React.createElement('span',{style:{width:7,height:7,borderRadius:'50%',background:'#3B82F6',display:'inline-block',flexShrink:0}}),
            'Diagnóstico gratuito, sem compromisso'
          ),

          React.createElement('h1',{className:'font-display font-semibold leading-tight',style:{fontSize:'clamp(2.1rem,5vw,3.6rem)',color:'#F4F7FC'}},
            'Você paga mais imposto ',React.createElement('br'),
            React.createElement('span',{className:'gt-red italic'},'do que precisa?')
          ),

          React.createElement('p',{className:'text-zinc-300 text-lg leading-relaxed',style:{maxWidth:500}},
            'Muitas empresas ficam no regime escolhido na abertura e nunca revisam. Com ',
            React.createElement('strong',{className:'text-blue-400'},'R$ ',React.createElement('span',{className:'tn'},f0(fat))),
            ' de faturamento por mês, a diferença entre Lucro Presumido e Simples Nacional pode chegar a ',
            React.createElement('strong',{className:'text-blue-400 tn'},'R$ '+f0(perda_anual),' por ano'),'. Ajuste o valor e simule.'
          ),

          /* Slider inline */
          React.createElement('div',{className:'rounded-2xl border p-5',style:{background:'rgba(14,21,39,0.6)',borderColor:'rgba(59,130,246,0.15)'}},
            React.createElement('div',{className:'flex justify-between text-xs text-zinc-500 mb-3'},
              React.createElement('span',{},'Qual é o seu faturamento mensal?'),
              React.createElement('span',{className:'gt font-bold tn text-sm'},fR(fat))
            ),
            React.createElement('input',{type:'range','aria-label':'Faturamento mensal','aria-valuetext':fR(fat),min:3000,max:150000,step:500,value:fat,onChange:e=>setFat(Number(e.target.value)),className:'w-full mb-3'}),
            React.createElement('div',{className:'grid grid-cols-3 gap-2'},
              [3000,15000,50000,30000,80000,150000].slice(0,3).map(v=>
                React.createElement('button',{type:'button',key:v,onClick:()=>setFat(v),
                  className:'rounded-xl py-2.5 text-xs border transition-colors','aria-pressed':fat===v,
                  style:fat===v?{background:'rgba(59,130,246,0.1)',borderColor:'rgba(59,130,246,0.4)',color:'#93C5FD'}:{borderColor:'#1E2A44',color:'#8190AD'}
                },'R$ '+f0(v))
              )
            )
          ),

          React.createElement('div',{className:'flex flex-wrap gap-3'},
            React.createElement('a',{href:'#calc',className:'btn-navy px-7 py-4 rounded-full text-sm shadow-lg inline-block text-center',
              style:{boxShadow:'0 8px 32px rgba(59,130,246,0.3)'}
            },'Ver quanto posso economizar →'),
            React.createElement('a',{
              href:'https://api.whatsapp.com/send?phone=5531971743868&text='+encodeURIComponent('Olá Antônio! Quero entender se estou no regime tributário certo.'),
              target:'_blank',rel:'noopener noreferrer',
              className:'px-7 py-4 rounded-full text-sm border border-zinc-700 text-zinc-300 hover:border-blue-500/40 hover:text-zinc-50 transition-all font-medium'
            },'Falar com o Antônio')
          ),

          React.createElement('ul',{className:'flex flex-wrap gap-x-5 gap-y-2 text-xs text-zinc-400',style:{listStyle:'none',padding:0}},
            ['3 contadores com CRC ativo','15+ CNPJs sob gestão','Atendimento direto'].map(t=>
              React.createElement('li',{key:t,className:'inline-flex items-center gap-1.5'},
                React.createElement('svg',{width:14,height:14,viewBox:'0 0 24 24',fill:'none',stroke:'#60A5FA',strokeWidth:3,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':'true'},React.createElement('path',{d:'M5 13l4 4L19 7'})),
                t
              )
            )
          )
        ),

        /* RIGHT — Perda visual */
        React.createElement('div',{className:'relative'},
          React.createElement('div',{
            className:'rounded-3xl border p-7',
            style:{background:'#0E1527',borderColor:'rgba(239,68,68,0.2)',boxShadow:'0 40px 80px rgba(0,0,0,0.6),inset 0 1px 0 rgba(239,68,68,0.06)'}
          },
            React.createElement('p',{className:'text-xs tracking-widest uppercase text-zinc-500 mb-5'},'Simulação com o seu faturamento'),

            /* Perda mensal — grande, vermelho */
            React.createElement('div',{className:'text-center py-6 mb-5 rounded-2xl',style:{background:'rgba(239,68,68,0.06)',border:'1px solid rgba(239,68,68,0.15)'}},
              React.createElement('p',{className:'text-zinc-500 text-xs mb-2'},'Diferença estimada por mês'),
              React.createElement('div',{className:'font-display font-bold tn',style:{fontSize:'clamp(2.4rem,5vw,3.5rem)',color:'#FCA5A5'}},
                perda_mensal>0?'− '+fR(perda_mensal):'—'
              ),
              React.createElement('p',{className:'text-zinc-600 text-xs mt-2'},'entre Lucro Presumido e Simples Nacional (serviços)')
            ),

            /* Acumulado */
            React.createElement('div',{className:'grid grid-cols-2 gap-3 mb-6'},
              React.createElement('div',{className:'rounded-2xl p-4 text-center',style:{background:'#0A101E',border:'1px solid #1E2A44'}},
                React.createElement('p',{className:'text-zinc-500 text-xs mb-1'},'Em 12 meses'),
                React.createElement('div',{className:'font-display font-bold gt tn',style:{fontSize:'clamp(1.15rem,5.2vw,1.6rem)',whiteSpace:'nowrap'}},
                  perda_anual>0?fR(perda_anual):'—'
                )
              ),
              React.createElement('div',{className:'rounded-2xl p-4 text-center',style:{background:'#0A101E',border:'1px solid #1E2A44'}},
                React.createElement('p',{className:'text-zinc-500 text-xs mb-1'},'Alíquota estimada'),
                React.createElement('div',{className:'font-display font-bold gt tn',style:{fontSize:'clamp(1.15rem,5.2vw,1.6rem)',whiteSpace:'nowrap'}},
                  f1(s.aliq)+'%'
                )
              )
            ),

            /* Comparativo simples */
            React.createElement(LossBar,{fat,folha:fat*.3}),

            React.createElement('a',{href:'#calc',className:'btn-navy w-full py-4 rounded-2xl text-sm mt-5 inline-block text-center',
              style:{boxShadow:'0 8px 32px rgba(59,130,246,0.25)'}
            },'Simular com os meus números →')
          )
        )
      )
    )
  )
}

function LossBar({fat,folha}){
  const s=simples(fat,folha,'int');
  const p=presumido(fat,folha,'int');
  const mx=Math.max(s.val,p.val);
  const rows=[
    {l:'Com planejamento (Simples III)',v:s.val,c:'#3B82F6'},
    {l:'Sem planejamento (Presumido)',v:p.val,c:'#EF4444'},
  ];
  return React.createElement('div',{className:'space-y-2.5'},
    rows.map(r=>React.createElement('div',{key:r.l},
      React.createElement('div',{className:'flex justify-between text-xs mb-1.5'},
        React.createElement('span',{className:'text-zinc-400'},r.l),
        React.createElement('span',{className:'tn font-semibold',style:{color:r.c}},fR(r.v)+'/mês')
      ),
      React.createElement('div',{className:'h-2 rounded-full overflow-hidden',style:{background:'#16203A'}},
        React.createElement('div',{className:'h-full rounded-full',style:{width:(r.v/mx*100)+'%',background:r.c,transition:'width .5s ease'}})
      )
    ))
  )
}

/* ── TICKER ── */
function Ticker(){
  const items=['MEI · limite R$81k/ano','Anexo III vs Anexo V','Fator R = 28%','DAS mensal · dia 20','Lucro Presumido','IRPJ Trimestral','CSLL 9%','PIS 0,65%','COFINS 3%','ISS 3,5%','INSS Patronal 20%','Reforma Tributária 2027'];
  const all=[...items,...items];
  return React.createElement('div',{className:'twrap border-y py-4',style:{borderColor:'#16203A',background:'rgba(7,8,15,0.9)'}},
    React.createElement('div',{className:'ttrack','aria-hidden':'true'},
      all.map((it,i)=>React.createElement('span',{key:i,className:'inline-flex items-center gap-4 mr-6'},
        React.createElement('span',{className:'font-display text-lg text-zinc-600'},it),
        React.createElement('span',{className:'gt text-xs'},'◆')
      ))
    )
  )
}

/* ── DOR SECTION ── */
function DorSection(){
  const cards=[
    {
      titulo:'Você sabe quanto paga de imposto de verdade?',
      corpo:'Quase todo empresário olha só o DAS. Mas, dependendo do regime, o custo real inclui INSS patronal, IRPJ, CSLL, PIS, COFINS e ISS. Eu calculo o total com os seus números e mostro para onde vai cada real.',
      cta:'Ver minha carga real de impostos',
    },
    {
      titulo:'Seu contador só aparece quando tem boleto?',
      corpo:'Entregar obrigação em dia é o mínimo. Contabilidade boa te avisa antes: "você está perto do limite do MEI" ou "ajustar o pró-labore pode reduzir seu imposto". É assim que eu e minha equipe trabalhamos.',
      cta:'Quero um contador que me avise antes',
    },
    {
      titulo:'Tem receio de multa ou fiscalização?',
      corpo:'Irregularidade nem sempre é sonegação. Nota emitida com CNAE errado, MEI que passou do limite sem migrar e pró-labore sem INSS geram multa. Corrigir antes costuma custar bem menos do que ser autuado.',
      cta:'Checar minha situação fiscal',
    },
    {
      titulo:'O MEI ainda serve para o seu negócio?',
      corpo:'O limite do MEI é de R$ 81 mil por ano, cerca de R$ 6.750 por mês. Se você já passa de R$ 5.500 mensais, é hora de planejar a saída. Passou de 20% acima do limite (R$ 97.200)? A cobrança retroage a janeiro.',
      cta:'Verificar meu enquadramento',
    },
  ];

  return React.createElement('section',{id:'dor',className:'py-16 md:py-24 px-4'},
    React.createElement('div',{className:'mx-auto rv',style:{maxWidth:'1200px'}},
      React.createElement('div',{className:'text-center mb-14'},
        React.createElement('p',{className:'text-xs tracking-widest uppercase text-red-400 mb-3'},'Algum destes é o seu caso?'),
        React.createElement('h2',{className:'font-display font-semibold text-zinc-50',style:{fontSize:'clamp(2rem,4vw,3rem)'}},
          'Quatro situações que custam ',React.createElement('span',{className:'gt-red italic'},'mais do que parecem'),''
        ),
        React.createElement('p',{className:'text-zinc-400 mt-3 max-w-xl mx-auto'},'Se você se identificou com uma delas, vale uma conversa. Ela é gratuita e sem compromisso.')
      ),

      React.createElement('div',{className:'grid md:grid-cols-2 gap-5'},
        cards.map((c,i)=>React.createElement('div',{
          key:i,
          className:'rounded-3xl border p-7 hover:border-blue-500/25 transition-all duration-300 group',
          style:{background:'#0E1527',borderColor:'#1E2A44'}
        },
          React.createElement('div',{className:'w-11 h-11 rounded-xl mb-5 flex items-center justify-center font-display font-bold text-xl','aria-hidden':'true',style:{background:'rgba(239,68,68,0.08)',border:'1px solid rgba(239,68,68,0.2)',color:'#FCA5A5'}},String(i+1).padStart(2,'0')),
          React.createElement('h3',{className:'font-display font-semibold text-zinc-50 text-xl mb-3 group-hover:text-blue-300 transition-colors'},c.titulo),
          React.createElement('p',{className:'text-zinc-400 text-sm leading-relaxed mb-5'},c.corpo),
          React.createElement('a',{
            href:'https://api.whatsapp.com/send?phone=5531971743868&text='+encodeURIComponent('Olá Antônio! '+c.cta+'. Quero entender melhor minha situação.'),
            target:'_blank',rel:'noopener noreferrer',
            className:'inline-flex items-center gap-2 py-2 text-sm font-semibold transition-colors',
            style:{color:'#60A5FA'}
          },c.cta,' →')
        ))
      )
    )
  )
}

/* ── MID CTA ── */
function MidCTA({fat}){
  const p=presumido(fat,fat*.3,'int');
  const s=simples(fat,fat*.3,'int');
  const eco=(p.val-s.val)*12;
  return React.createElement('section',{className:'py-10 px-4'},
    React.createElement('div',{className:'mx-auto',style:{maxWidth:'900px'}},
      React.createElement('div',{
        className:'rounded-3xl border p-8 flex flex-col md:flex-row items-center justify-between gap-6',
        style:{background:'linear-gradient(135deg,rgba(59,130,246,0.06),rgba(96,165,250,0.03))',borderColor:'rgba(59,130,246,0.2)',boxShadow:'0 0 80px rgba(59,130,246,0.06)'}
      },
        React.createElement('div',{},
          React.createElement('p',{className:'text-zinc-500 text-sm mb-1'},'Algum desses cenários é o seu?'),
          React.createElement('h3',{className:'font-display font-semibold text-zinc-50 text-2xl'},'Veja quanto você pode economizar'),
          eco>1000&&React.createElement('p',{className:'text-zinc-400 text-sm mt-1'},
            'Com ',React.createElement('span',{className:'text-blue-400 font-semibold tn'},fR(fat)),'/mês, a economia anual estimada é de ',
            React.createElement('span',{className:'text-blue-300 font-bold tn'},fR(eco))
          )
        ),
        React.createElement('div',{className:'flex flex-wrap justify-center gap-3 md:flex-shrink-0'},
          React.createElement('a',{href:'#calc',className:'btn-navy px-6 py-3.5 rounded-full text-sm inline-block text-center',
            style:{boxShadow:'0 8px 24px rgba(59,130,246,0.3)'}
          },'Simular minha economia →'),
          React.createElement('a',{
            href:'https://api.whatsapp.com/send?phone=5531971743868&text='+encodeURIComponent('Antônio, me identifiquei com um dos cenários do site. Quero entender se estou pagando imposto a mais.'),
            target:'_blank',rel:'noopener noreferrer',
            className:'px-6 py-3.5 rounded-full text-sm border font-semibold transition-all',
            style:{borderColor:'rgba(37,211,102,0.4)',color:'#86EFAC',background:'rgba(37,211,102,0.05)'}
          },'Falar com o Antônio →')
        )
      )
    )
  )
}

/* ── CALCULADORA ── */
const ATVS=[
  {k:'int',l:'Serviços Intelectuais / TI',s:'Fator R disponível'},
  {k:'svc',l:'Serviços Gerais',s:'Anexo III'},
  {k:'com',l:'Comércio',s:'Anexo I'},
  {k:'ind',l:'Indústria',s:'Anexo II'},
];

function Calculadora({fat,setFat}){
  const [atv,setAtv]=useState('int');
  const [folha,setFolha]=useState(Math.round(fat*.3));
  const [audit,setAudit]=useState(false);
  useEffect(()=>setFolha(Math.round(fat*.3)),[fat]);

  const s=simples(fat,folha,atv);
  const p=presumido(fat,folha,atv);
  const m=mei(fat,atv);
  const opts=[
    {k:'s',l:'Simples Nacional',v:s.val,a:s.aliq},
    {k:'p',l:'Lucro Presumido',v:p.val,a:p.aliq},
    ...(m?[{k:'m',l:'MEI',v:m.val,a:m.aliq}]:[]),
  ];
  const best=opts.reduce((a,b)=>a.v<b.v?a:b);
  const worst=opts.reduce((a,b)=>a.v>b.v?a:b);
  const eco=(worst.v-best.v)*12;
  const fr=folha/fat;
  const frPct=(fr*100).toFixed(1);
  const mx=Math.max(...opts.map(o=>o.v));
  const faltaFolha=Math.max(0,fat*.28-folha);

  const msgWA=encodeURIComponent(
    'Olá Antônio! Fiz a simulação no site:\n\n'+
    '• Atividade: '+ATVS.find(a=>a.k===atv)?.l+'\n'+
    '• Faturamento: '+fR(fat)+'/mês\n'+
    '• Folha+Pró-labore: '+fR(folha)+'/mês\n\n'+
    'Resultado: '+best.l+' ('+f1(best.a)+'% efetivo)\n'+
    'Economia estimada: '+fR(eco)+'/ano\n\n'+
    'Quero receber o estudo tributário completo.'
  );

  return React.createElement('section',{id:'calc',className:'py-16 md:py-24 px-4 relative overflow-hidden'},
    React.createElement('div',{className:'glow',style:{width:800,height:800,left:'50%',top:'20%',transform:'translateX(-50%)',background:'rgba(59,130,246,0.05)'}}),

    React.createElement('div',{className:'relative z-10 mx-auto rv',style:{maxWidth:'1200px'}},
      React.createElement('div',{className:'text-center mb-12'},
        React.createElement('p',{className:'text-xs tracking-widest uppercase text-blue-400 mb-3'},'Simulador tributário gratuito'),
        React.createElement('h2',{className:'font-display font-semibold text-zinc-50',style:{fontSize:'clamp(2rem,4vw,3rem)'}},
          'Veja quanto sua empresa ',React.createElement('span',{className:'gt-h italic'},'pode economizar')
        ),
        React.createElement('p',{className:'text-zinc-400 mt-3'},'Mova os controles e veja o resultado na hora · Tabelas oficiais do Simples Nacional · Sem cadastro')
      ),

      React.createElement('div',{className:'rounded-3xl border overflow-hidden',style:{background:'#0E1527',borderColor:'rgba(59,130,246,0.15)',boxShadow:'0 40px 100px rgba(0,0,0,0.5)'}},
        React.createElement('div',{className:'grid lg:grid-cols-12'},

          /* Esquerda */
          React.createElement('div',{className:'lg:col-span-5 p-8 border-b lg:border-b-0 lg:border-r',style:{borderColor:'#1E2A44'}},
            React.createElement('p',{className:'text-xs tracking-widest uppercase text-zinc-500 mb-4'},'Sua atividade'),
            React.createElement('div',{className:'grid grid-cols-2 gap-2 mb-8'},
              ATVS.map(a=>React.createElement('button',{type:'button',key:a.k,onClick:()=>setAtv(a.k),
                className:'rounded-2xl p-3.5 border text-left transition-all','aria-pressed':atv===a.k,
                style:atv===a.k?{background:'rgba(59,130,246,0.07)',borderColor:'rgba(59,130,246,0.5)'}:{background:'transparent',borderColor:'#1E2A44'}
              },
                React.createElement('p',{className:'text-sm font-medium text-zinc-200 leading-tight'},a.l),
                React.createElement('p',{className:'text-xs mt-1',style:{color:atv===a.k?'#60A5FA':'#7584A2'}},a.s)
              ))
            ),

            React.createElement('div',{className:'mb-6'},
              React.createElement('div',{className:'flex justify-between text-xs mb-2.5'},
                React.createElement('span',{className:'text-zinc-500 uppercase tracking-widest text-xs'},'Faturamento mensal'),
                React.createElement('span',{className:'font-semibold tn text-zinc-100 text-sm'},fR(fat))
              ),
              React.createElement('input',{type:'range','aria-label':'Faturamento mensal','aria-valuetext':fR(fat),min:1000,max:150000,step:500,value:fat,onChange:e=>setFat(Number(e.target.value)),className:'w-full mb-2'}),
              React.createElement('div',{className:'flex justify-between text-xs text-zinc-600'},
                React.createElement('span',{},'R$ 1.000'),React.createElement('span',{},'R$ 150.000')
              )
            ),

            React.createElement('div',{},
              React.createElement('div',{className:'flex justify-between text-xs mb-2.5'},
                React.createElement('span',{className:'text-zinc-500 uppercase tracking-widest text-xs'},'Folha + Pró-labore'),
                React.createElement('span',{className:'font-semibold tn text-zinc-100 text-sm'},fR(folha))
              ),
              React.createElement('input',{type:'range','aria-label':'Folha de pagamento mais pró-labore','aria-valuetext':fR(folha),min:0,max:Math.min(fat,80000),step:100,value:folha,onChange:e=>setFolha(Number(e.target.value)),className:'w-full mb-2'}),
              React.createElement('p',{className:'text-xs text-zinc-600 mt-1'},'Inclui pró-labore do sócio · base do Fator R')
            )
          ),

          /* Direita */
          React.createElement('div',{className:'lg:col-span-7 p-8'},

            /* Economia banner */
            eco>0&&React.createElement('div',{
              className:'rounded-2xl p-5 mb-6 border',
              style:{borderColor:'rgba(59,130,246,0.3)',background:'rgba(96,165,250,0.04)',boxShadow:'0 0 60px rgba(59,130,246,0.08)'}
            },
              React.createElement('div',{className:'flex justify-between items-start flex-wrap gap-4'},
                React.createElement('div',{},
                  React.createElement('p',{className:'text-xs tracking-widest uppercase text-blue-400/70 mb-1'},'Regime mais eficiente'),
                  React.createElement('p',{className:'font-display font-semibold text-zinc-50 text-2xl'},best.l),
                  React.createElement('p',{className:'text-zinc-400 text-sm tn mt-1'},f1(best.a)+'% efetivo · '+fR(best.v)+'/mês')
                ),
                React.createElement('div',{className:'text-right'},
                  React.createElement('p',{className:'text-xs tracking-widest uppercase text-blue-400/70 mb-1'},'Você economizaria'),
                  React.createElement('div',{className:'font-display font-bold gt tn',style:{fontSize:'2rem'}},
                    '+ '+fR(eco)
                  ),
                  React.createElement('p',{className:'text-zinc-500 text-xs mt-1'},'por ano vs. '+worst.l)
                )
              )
            ),

            /* Fator R */
            atv==='int'&&React.createElement('div',{className:'rounded-2xl p-4 mb-5 border',style:{background:'#0A101E',borderColor:'#1E2A44'}},
              React.createElement('div',{className:'flex justify-between items-center mb-3'},
                React.createElement('p',{className:'text-xs tracking-widest uppercase text-zinc-500'},'Fator R'),
                React.createElement('span',{className:'text-sm font-semibold tn',style:{color:fr>=0.28?'#10B981':'#60A5FA'}},frPct+'%')
              ),
              React.createElement('div',{className:'relative h-3 rounded-full mb-3',style:{background:'#16203A'}},
                React.createElement('div',{className:'h-full rounded-full',style:{width:Math.min(fr/.35*100,100)+'%',background:fr>=0.28?'linear-gradient(to right,#10B981,#059669)':'linear-gradient(to right,#60A5FA,#2563EB)',transition:'width .5s ease'}}),
                React.createElement('div',{className:'absolute top-0 bottom-0 w-0.5',style:{left:(0.28/.35*100)+'%',background:'rgba(255,255,255,0.25)'}}),
                React.createElement('div',{className:'absolute text-xs text-zinc-600',style:{left:(0.28/.35*100)+'%',transform:'translateX(-50%)',top:'-18px'}},'28%')
              ),
              fr<0.28
                ?React.createElement('p',{className:'text-xs text-zinc-500'},'Faltam ',React.createElement('span',{className:'text-blue-400 tn font-semibold'},fR(faltaFolha)),'/mês em folha para o Anexo III')
                :React.createElement('p',{className:'text-xs',style:{color:'#10B981'}},'✓ Fator R atingido — Anexo III aplicado')
            ),

            /* Barras */
            React.createElement('div',{className:'space-y-3 mb-5'},
              opts.map(o=>React.createElement('div',{key:o.k},
                React.createElement('div',{className:'flex justify-between text-sm mb-1.5'},
                  React.createElement('span',{className:'text-zinc-400'},o.l),
                  React.createElement('div',{className:'flex gap-3 tn'},
                    React.createElement('span',{className:'text-zinc-600 text-xs'},f1(o.a)+'%'),
                    React.createElement('span',{className:o.k===best.k?'text-blue-400 font-semibold':'text-zinc-400'},fR(o.v)+'/mês')
                  )
                ),
                React.createElement('div',{className:'h-2.5 rounded-full overflow-hidden',style:{background:'#16203A'}},
                  React.createElement('div',{className:'h-full rounded-full',style:{width:(o.v/mx*100)+'%',background:o.k===best.k?'linear-gradient(to right,#60A5FA,#2563EB)':'#33425F',transition:'width .5s ease'}})
                )
              ))
            ),

            /* Auditoria */
            React.createElement('div',{className:'rounded-2xl border mb-6 overflow-hidden',style:{borderColor:'#1E2A44',background:'#0A101E'}},
              React.createElement('button',{type:'button',onClick:()=>setAudit(!audit),'aria-expanded':audit,'aria-controls':'audit-panel',className:'w-full flex justify-between items-center px-4 py-3 text-sm text-zinc-500 hover:text-zinc-200 transition-colors'},
                React.createElement('span',{},'Ver memória de cálculo'),
                React.createElement('span',{style:{transition:'transform .3s',transform:audit?'rotate(180deg)':'none'}},'▾')
              ),
              React.createElement('div',{id:'audit-panel',className:'acc '+(audit?'open':'')},
                React.createElement('div',{className:'px-4 pb-4 text-xs'},
                  React.createElement('p',{className:'text-zinc-600 mb-3 font-mono'},'RBT12: '+fR(fat*12)+' · Folha: '+fR(folha)+' · Fator R: '+frPct+'% · Anexo '+s.ax),
                  React.createElement('table',{className:'w-full'},
                    React.createElement('thead',{},React.createElement('tr',{className:'text-zinc-600 border-b',style:{borderColor:'#1E2A44'}},
                      ['Regime','Alíq. efetiva','Mensal','Anual'].map(h=>React.createElement('th',{key:h,className:'text-left py-2 font-normal'},h))
                    )),
                    React.createElement('tbody',{},opts.map(o=>React.createElement('tr',{key:o.k,className:'border-b',style:{borderColor:'#16203A'}},
                      React.createElement('td',{className:'py-2 text-zinc-300'},o.l),
                      React.createElement('td',{className:'py-2 tn text-zinc-400'},f2(o.a)+'%'),
                      React.createElement('td',{className:'py-2 tn text-zinc-400'},fR(o.v)),
                      React.createElement('td',{className:'py-2 tn',style:{color:o.k===best.k?'#60A5FA':'#7584A2'}},fR(o.v*12))
                    )))
                  )
                )
              )
            ),

            /* CTA final */
            React.createElement('a',{
              href:'https://api.whatsapp.com/send?phone=5531971743868&text='+msgWA,
              target:'_blank',rel:'noopener noreferrer',
              className:'btn-navy flex items-center justify-center gap-2.5 w-full py-4 rounded-2xl text-sm',
              style:{boxShadow:'0 8px 40px rgba(59,130,246,0.3)'}
            },
              React.createElement('svg',{width:18,height:18,viewBox:'0 0 24 24',fill:'currentColor',className:'flex-shrink-0','aria-hidden':'true'},React.createElement('path',{d:WA_D})),
              'Receber meu estudo gratuito no WhatsApp'
            )
          )
        )
      )
    )
  )
}

/* ── SERVIÇOS ── */
function Servicos(){
  const cards=[
    {ico:'∫',cor:'navy',titulo:'Planejamento tributário e Fator R',txt:'Comparo os regimes com os seus números e mostro o impacto de cada um antes de você decidir qualquer coisa.',destaque:'Decisão com número na mesa, não no palpite'},
    {ico:'⤴',cor:'emerald',titulo:'MEI para ME sem susto',txt:'Acompanho o seu limite, planejo a migração e regularizo o desenquadramento a tempo.',destaque:'Para o limite do MEI não te pegar de surpresa'},
    {ico:'◈',cor:'navy',titulo:'BPO Financeiro',txt:'Concilio as contas, organizo o fluxo de caixa e entrego os indicadores de margem todo mês.',destaque:'Você decide com dados, não no escuro'},
    {ico:'⊕',cor:'emerald',titulo:'Abertura e regularização',txt:'Cuido da Junta Comercial, Receita Federal, alvará e certificado digital. Você acompanha cada etapa pelo WhatsApp.',destaque:'Do zero ao CNPJ ativo, com acompanhamento'},
    {ico:'◷',cor:'navy',titulo:'Departamento Pessoal',txt:'Folha, férias, rescisões e eSocial em dia, com contadores com CRC ativo assinando tecnicamente.',destaque:'Rotina trabalhista sem você virar especialista'},
    {ico:'◎',cor:'emerald',titulo:'Revisão tributária de 5 anos',txt:'Reviso até 5 anos de pagamentos para identificar valores recolhidos a maior e ver se há algo a recuperar.',destaque:'Pode revelar crédito que você nem sabia que tinha'},
  ];
  return React.createElement('section',{id:'svc',className:'py-16 md:py-24 px-4'},
    React.createElement('div',{className:'mx-auto rv',style:{maxWidth:'1200px'}},
      React.createElement('div',{className:'text-center mb-14'},
        React.createElement('p',{className:'text-xs tracking-widest uppercase text-blue-400 mb-3'},'Como eu posso ajudar'),
        React.createElement('h2',{className:'font-display font-semibold text-zinc-50',style:{fontSize:'clamp(2rem,4vw,3rem)'}},
          'Contabilidade que ',React.createElement('span',{className:'gt-h italic'},'trabalha por você')
        )
      ),
      React.createElement('div',{className:'grid md:grid-cols-3 gap-5'},
        cards.map((c,i)=>React.createElement('div',{key:i,
          className:'rounded-3xl border p-6 md:p-7 hover:border-blue-500/25 transition-all duration-300 group flex flex-col',
          style:{background:'#0E1527',borderColor:'#1E2A44'}
        },
          React.createElement('div',{className:'w-10 h-10 rounded-xl mb-5 flex items-center justify-center text-lg',
            style:{background:c.cor==='navy'?'rgba(59,130,246,0.1)':'rgba(16,185,129,0.1)',border:'1px solid '+(c.cor==='navy'?'rgba(59,130,246,0.2)':'rgba(16,185,129,0.2)'),color:c.cor==='navy'?'#60A5FA':'#10B981'}
          },c.ico),
          React.createElement('h3',{className:'font-display font-semibold text-zinc-50 text-xl mb-3 group-hover:text-blue-300 transition-colors'},c.titulo),
          React.createElement('p',{className:'text-zinc-400 text-sm leading-relaxed mb-4'},c.txt),
          c.destaque&&React.createElement('div',{
            className:'rounded-xl px-3 py-2 mb-4 mt-auto text-xs font-semibold',
            style:{background:c.cor==='navy'?'rgba(59,130,246,0.07)':'rgba(16,185,129,0.07)',color:c.cor==='navy'?'#93C5FD':'#6EE7B7',border:'1px solid '+(c.cor==='navy'?'rgba(59,130,246,0.15)':'rgba(16,185,129,0.15)')}
          },'↳ ',c.destaque),
          React.createElement('a',{
            href:'https://api.whatsapp.com/send?phone=5531971743868&text='+encodeURIComponent('Olá Antônio! Tenho interesse no serviço: '+c.titulo+'. Quero entender como funciona.'),
            target:'_blank',rel:'noopener noreferrer',
            className:'inline-flex items-center gap-1 py-2 text-xs font-semibold transition-colors self-start',
            style:{color:'#60A5FA'}
          },'Quero saber mais →')
        ))
      )
    )
  )
}

/* ── COMO FUNCIONA ── */
function Processo(){
  const passos=[
    {n:'01',t:'Você me chama no WhatsApp',d:'Manda seu faturamento, a atividade da empresa e o regime atual. Leva poucos minutos e não precisa de documentos nessa etapa.'},
    {n:'02',t:'Eu analiso os seus números',d:'Em 2 a 3 dias úteis você recebe o comparativo entre os regimes, com as contas abertas para você conferir.'},
    {n:'03',t:'Você decide, sem pressão',d:'Se houver ganho real, a gente conversa sobre honorários. Se não houver, eu te digo e você não paga nada.'},
  ];
  return React.createElement('section',{id:'como',className:'py-16 md:py-24 px-4'},
    React.createElement('div',{className:'mx-auto rv',style:{maxWidth:'1100px'}},
      React.createElement('div',{className:'text-center mb-12'},
        React.createElement('p',{className:'text-xs tracking-widest uppercase text-blue-400 mb-3'},'Como funciona'),
        React.createElement('h2',{className:'font-display font-semibold text-zinc-50',style:{fontSize:'clamp(2rem,4vw,3rem)'}},
          'Três passos, ',React.createElement('span',{className:'gt-h italic'},'nenhum risco')
        )
      ),
      React.createElement('ol',{className:'grid md:grid-cols-3 gap-5',style:{listStyle:'none',padding:0,margin:0}},
        passos.map(p=>React.createElement('li',{key:p.n,className:'rounded-3xl border p-7',style:{background:'#0E1527',borderColor:'#1E2A44'}},
          React.createElement('div',{className:'w-11 h-11 rounded-full mb-5 flex items-center justify-center font-display font-bold text-lg','aria-hidden':'true',style:{background:'linear-gradient(135deg,#2563EB,#1E40AF)',color:'#fff'}},p.n),
          React.createElement('h3',{className:'font-display font-semibold text-zinc-50 text-xl mb-2'},p.t),
          React.createElement('p',{className:'text-zinc-400 text-sm leading-relaxed'},p.d)
        ))
      )
    )
  )
}

/* ── ANTONIO ── */
function Antonio(){
  const FOTOS=[
    {src:'assets/img/antonio-1.webp',w:800,h:983,alt:'Antônio Marcos — Retrato profissional'},
    {src:'assets/img/antonio-2.webp',w:800,h:1066,alt:'Antônio Marcos — Área de auditoria e fiscal'},
    {src:'assets/img/antonio-3.webp',w:800,h:1066,alt:'Antônio Marcos — Análise de documentos'},
  ];
  const [idx,setIdx]=React.useState(0);
  const [pausa,setPausa]=React.useState(false);
  const [hov,setHov]=React.useState(false);
  const prev=()=>{setPausa(true);setIdx(i=>(i-1+FOTOS.length)%FOTOS.length)};
  const next=()=>{setPausa(true);setIdx(i=>(i+1)%FOTOS.length)};
  React.useEffect(()=>{
    const reduz=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(pausa||hov||reduz)return;
    const t=setInterval(()=>setIdx(i=>(i+1)%FOTOS.length),5000);
    return ()=>clearInterval(t);
  },[pausa,hov]);
  return React.createElement('section',{id:'antonio',className:'py-16 md:py-24 px-4'},
    React.createElement('div',{className:'mx-auto rv',style:{maxWidth:'1200px'}},
      React.createElement('div',{className:'grid lg:grid-cols-2 gap-14 items-center'},
        React.createElement('div',{className:'relative',role:'group','aria-roledescription':'carrossel','aria-label':'Fotos de Antônio Marcos',onMouseEnter:()=>setHov(true),onMouseLeave:()=>setHov(false),onFocus:()=>setHov(true),onBlur:()=>setHov(false)},
          React.createElement('div',{className:'rounded-3xl overflow-hidden relative',style:{background:'#0D1120',border:'1px solid #1E2D4A',aspectRatio:'4/5'}},
            FOTOS.map((f,i)=>React.createElement('img',{
              key:i,src:f.src,alt:f.alt,width:f.w,height:f.h,loading:'lazy',decoding:'async','aria-hidden':i!==idx,
              className:'absolute inset-0 w-full h-full object-cover object-top transition-opacity duration-700',
              style:{opacity:i===idx?1:0}
            })),
            React.createElement('div',{className:'absolute inset-0',style:{background:'linear-gradient(to top,rgba(7,8,15,0.6) 0%,transparent 50%)'}})
          ),
          React.createElement('div',{className:'absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 items-center z-10'},
            React.createElement('button',{type:'button',onClick:prev,'aria-label':'Foto anterior',className:'w-8 h-8 rounded-full flex items-center justify-center',style:{background:'rgba(30,45,74,0.9)',border:'1px solid rgba(59,130,246,0.3)',color:'#93C5FD',cursor:'pointer'}},'‹'),
            FOTOS.map((_,i)=>React.createElement('button',{type:'button',
              key:i,onClick:()=>{setPausa(true);setIdx(i)},'aria-label':'Ver foto '+(i+1)+' de '+FOTOS.length,'aria-current':i===idx?'true':undefined,
              className:'p-2 flex items-center'
            },React.createElement('span',{className:'block rounded-full transition-all',style:{width:i===idx?'20px':'8px',height:'8px',background:i===idx?'#3B82F6':'rgba(59,130,246,0.3)'}}))),
            React.createElement('button',{type:'button',onClick:next,'aria-label':'Próxima foto',className:'w-8 h-8 rounded-full flex items-center justify-center',style:{background:'rgba(30,45,74,0.9)',border:'1px solid rgba(59,130,246,0.3)',color:'#93C5FD',cursor:'pointer'}},'›')
          ),
          React.createElement('div',{className:'hidden sm:block absolute -bottom-4 -right-4 glass rounded-2xl px-5 py-4 border',style:{borderColor:'rgba(59,130,246,0.2)'}},
            React.createElement('p',{className:'text-xs text-zinc-500 mb-0.5'},'Atendimento'),
            React.createElement('p',{className:'font-semibold text-zinc-100 text-sm'},'Todo o Brasil'),
            React.createElement('p',{className:'text-xs',style:{color:'#10B981'}},'100% digital')
          )
        ),

        React.createElement('div',{className:'space-y-6'},
          React.createElement('p',{className:'text-xs tracking-widest uppercase',style:{color:'#60A5FA'}},'Quem analisa seu caso'),
          React.createElement('h2',{className:'font-display font-semibold text-zinc-50',style:{fontSize:'clamp(2rem,4vw,3rem)'}},
            'Você fala com quem ',React.createElement('span',{className:'gt-h italic'},'resolve')
          ),
          React.createElement('p',{className:'text-zinc-400 leading-relaxed'},
            'Sou o Antônio, assessor empresarial e contábil. Cuido de 15 CNPJs ativos e trabalho com 3 contadores com CRC ativo, que assinam tecnicamente pelos trabalhos. Atendo clínicas, comércio e prestadores de serviço em BH e em todo o Brasil.'
          ),
          React.createElement('p',{className:'text-zinc-400 leading-relaxed'},
            'Sem secretária e sem fila de atendimento. Você manda mensagem e eu respondo. A análise usa os seus números, não uma estimativa genérica.'
          ),
          React.createElement('div',{className:'grid grid-cols-3 gap-4 py-4'},
            [
              {n:'15+',l:'CNPJs sob gestão'},
              {n:'3',l:'Contadores com CRC ativo'},
              {n:'100%',l:'Atendimento direto'},
            ].map(p=>React.createElement('div',{key:p.n,className:'text-center'},
              React.createElement('div',{className:'font-display font-bold gt text-2xl'},p.n),
              React.createElement('p',{className:'text-zinc-500 text-xs mt-1'},p.l)
            ))
          ),
          React.createElement('a',{
            href:'https://api.whatsapp.com/send?phone=5531971743868&text='+encodeURIComponent('Olá Antônio! Vi o seu site e quero conversar sobre a minha empresa.'),
            target:'_blank',rel:'noopener noreferrer',
            className:'btn-navy inline-flex items-center gap-2 px-7 py-4 rounded-full text-sm',
            style:{boxShadow:'0 8px 32px rgba(59,130,246,0.3)'}
          },'Falar com o Antônio agora →')
        )
      )
    )
  )
}

/* ── FAQ ── */
const FAQS=[
  {q:'O diagnóstico inicial tem custo?',a:'Não. Você me envia seus dados básicos, eu analiso e digo se consigo gerar benefício real. Só se fizer sentido para você a gente conversa sobre honorários. Se não houver ganho, eu falo com todas as letras. Não tenho interesse em contrato que não valha a pena para você.'},
  {q:'Quanto tempo leva para mudar o regime tributário?',a:'A análise leva em média 2 a 3 dias úteis. A mudança em si segue os prazos da Receita Federal: o enquadramento no Simples Nacional tem janelas específicas (janeiro, ou no início da atividade). Por isso, quanto antes a gente olhar, melhor: deixar para janeiro pode significar meses pagando mais imposto.'},
  {q:'Meu contador entrega tudo em dia. Vale trocar?',a:'Entregar em dia é o mínimo. Um bom contador te avisa antes de você ultrapassar o limite do MEI, calcula o impacto do Fator R e procura créditos tributários. Se o seu não faz isso, você está pagando só pelo básico. A conversa comigo não custa nada e você compara.'},
  {q:'O que é o Fator R e por que ele importa?',a:'É a relação entre a sua folha (incluindo pró-labore) e o faturamento dos últimos 12 meses. Para serviços intelectuais, quando ele chega a 28%, a empresa passa do Anexo V (15,5% na 1ª faixa) para o Anexo III (6,0%). Essa diferença de 9,5 pontos percentuais pode pesar muito no caixa ao longo do ano.'},
  {q:'Vocês atendem fora de Belo Horizonte?',a:'Sim. O atendimento é 100% digital e atendo clientes em todo o Brasil. A distância não muda o resultado.'},
  {q:'Preciso ter CNPJ para falar com você?',a:'Não. Atendo quem está pensando em abrir empresa, autônomos que querem se formalizar e donos de empresas já abertas. Cada momento pede uma estratégia diferente.'},
];

function FAQ(){
  const [op,setOp]=useState(null);
  return React.createElement('section',{id:'faq',className:'py-16 md:py-24 px-4'},
    React.createElement('div',{className:'mx-auto rv',style:{maxWidth:'860px'}},
      React.createElement('div',{className:'text-center mb-12'},
        React.createElement('p',{className:'text-xs tracking-widest uppercase text-blue-400 mb-3'},'Dúvidas frequentes'),
        React.createElement('h2',{className:'font-display font-semibold text-zinc-50',style:{fontSize:'clamp(2rem,4vw,3rem)'}},
          React.createElement('span',{className:'gt-h italic'},'Respostas '),'diretas'
        )
      ),
      React.createElement('div',{className:'space-y-3'},
        FAQS.map((f,i)=>React.createElement('div',{key:i,
          className:'rounded-2xl border overflow-hidden transition-colors',
          style:{background:'#0E1527',borderColor:op===i?'rgba(59,130,246,0.3)':'#1E2A44'}
        },
          React.createElement('button',{type:'button',onClick:()=>setOp(op===i?null:i),id:'faq-q-'+i,'aria-expanded':op===i,'aria-controls':'faq-a-'+i,className:'w-full flex justify-between items-center px-6 py-4 text-left gap-4'},
            React.createElement('span',{className:'font-medium text-zinc-200 text-sm'},f.q),
            React.createElement('span',{
              'aria-hidden':'true',className:'w-6 h-6 rounded-full flex items-center justify-center text-xs flex-shrink-0 transition-all',
              style:op===i?{background:'linear-gradient(135deg,#2563EB,#1E40AF)',color:'#fff',transform:'rotate(180deg)'}:{background:'#16203A',color:'#8190AD',transform:'none'}
            },'▾')
          ),
          React.createElement('div',{id:'faq-a-'+i,role:'region','aria-labelledby':'faq-q-'+i,className:'acc '+(op===i?'open':'')},
            React.createElement('p',{className:'px-6 pb-5 text-sm text-zinc-400 leading-relaxed'},f.a)
          )
        ))
      )
    )
  )
}

/* ── DIAGNÓSTICO CTA ── */
function DiagCTA({fat}){
  const p=presumido(fat,fat*.3,'int');
  const s=simples(fat,fat*.3,'int');
  const eco=Math.round((p.val-s.val)*12);
  const pills=[
    {l:'Sem custo inicial',c:'emerald'},
    {l:'Resposta em até 1h útil',c:'navy'},
    {l:'100% digital',c:'emerald'},
    {l:'Sem compromisso',c:'navy'},
  ];
  return React.createElement('section',{id:'contato',className:'py-16 md:py-24 px-4 relative overflow-hidden'},
    React.createElement('div',{className:'glow',style:{width:600,height:600,left:'50%',top:'50%',transform:'translate(-50%,-50%)',background:'rgba(59,130,246,0.07)'}}),
    React.createElement('div',{className:'relative z-10 mx-auto text-center',style:{maxWidth:'800px'}},
      React.createElement('p',{className:'text-xs tracking-widest uppercase text-blue-400 mb-4'},'Primeiro passo gratuito'),
      React.createElement('h2',{className:'font-display font-semibold text-zinc-50 mb-4 leading-tight',style:{fontSize:'clamp(2.2rem,5vw,3.5rem)'}},
        'Diagnóstico tributário ',React.createElement('br',{}),React.createElement('span',{className:'gt-h italic'},'sem custo')
      ),
      React.createElement('p',{className:'text-zinc-400 text-lg mb-3 max-w-xl mx-auto leading-relaxed'},
        'Você manda seus dados básicos. Eu analiso e te digo se consigo gerar benefício real antes de falar em qualquer contrato.'
      ),
      eco>0&&React.createElement('p',{className:'text-blue-400 font-semibold mb-8 tn'},
        'Potencial estimado com seu faturamento: ',React.createElement('span',{className:'text-blue-300'},'R$ '+f0(eco)+'/ano')
      ),
      React.createElement('div',{className:'flex flex-wrap justify-center gap-2 mb-10'},
        pills.map(pl=>React.createElement('span',{key:pl.l,className:'tpill',
          style:{color:pl.c==='emerald'?'#6EE7B7':'#93C5FD',borderColor:pl.c==='emerald'?'rgba(16,185,129,0.25)':'rgba(59,130,246,0.25)',background:pl.c==='emerald'?'rgba(16,185,129,0.06)':'rgba(96,165,250,0.06)'}
        },pl.l))
      ),
      React.createElement('a',{
        href:'https://api.whatsapp.com/send?phone=5531971743868&text='+encodeURIComponent('Olá Antônio! Quero o diagnóstico tributário gratuito.\n\nFaturamento aprox.: '+fR(fat)+'/mês\nRamo: (vou informar)\n\nPode me ajudar?'),
        target:'_blank',rel:'noopener noreferrer',
        className:'btn-navy inline-flex items-center gap-3 px-10 py-5 rounded-full text-base',
        style:{boxShadow:'0 16px 60px rgba(37,99,235,0.45)',fontSize:'1rem'}
      },
        React.createElement('svg',{width:22,height:22,viewBox:'0 0 24 24',fill:'currentColor',className:'flex-shrink-0','aria-hidden':'true'},React.createElement('path',{d:WA_D})),
        'Pedir diagnóstico gratuito agora'
      ),
      React.createElement('p',{className:'text-zinc-600 text-xs mt-4'},'Nenhuma obrigação de contratar. Se não tiver benefício real, eu te digo.')
    )
  )
}

/* ── FOOTER ── */
function Footer(){
  const go=id=>document.getElementById(id)?.scrollIntoView({behavior:'smooth'});
  return React.createElement('footer',{className:'pt-16 pb-24 md:pb-10 px-4 border-t',style:{background:'#05070E',borderColor:'rgba(96,165,250,0.1)'}},
    React.createElement('div',{className:'mx-auto',style:{maxWidth:'1200px'}},
      React.createElement('div',{className:'grid md:grid-cols-3 gap-10 mb-10'},
        React.createElement('div',{},
          React.createElement('div',{className:'flex items-center gap-2 mb-4'},
            React.createElement('div',{className:'w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold',style:{background:'linear-gradient(135deg,#2563EB,#1E40AF)',color:'#fff'}},'AM'),
            React.createElement('span',{className:'font-display font-semibold text-zinc-50 text-lg'},'Contábeis')
          ),
          React.createElement('p',{className:'text-zinc-500 text-sm leading-relaxed'},'Planejamento tributário e contabilidade consultiva para pequenas e médias empresas. Belo Horizonte · MG · Todo o Brasil.'),
          React.createElement('p',{className:'text-zinc-600 text-xs mt-3'},'amintegratedsolutions2@gmail.com')
        ),
        React.createElement('div',{},
          React.createElement('p',{className:'text-xs tracking-widest uppercase text-zinc-600 mb-4'},'Acesso rápido'),
          React.createElement('div',{className:'space-y-2'},
            [['O Problema','dor'],['Calculadora','calc'],['Serviços','svc'],['Quem Sou','antonio'],['Dúvidas','faq'],['Contato','contato']].map(([l,id])=>
              React.createElement('a',{key:id,href:'#'+id,className:'block py-1 text-sm text-zinc-400 hover:text-blue-400 transition-colors'},l)
            )
          )
        ),
        React.createElement('div',{},
          React.createElement('p',{className:'text-xs tracking-widest uppercase text-zinc-600 mb-4'},'Contato'),
          React.createElement('a',{href:'tel:+5531971743868',className:'block py-1 text-sm text-zinc-400 hover:text-blue-400'},'(31) 97174-3868'),
          React.createElement('a',{href:'mailto:amintegratedsolutions2@gmail.com',className:'block py-1 text-sm text-zinc-400 hover:text-blue-400 break-all mb-3'},'amintegratedsolutions2@gmail.com'),
          React.createElement('a',{
            href:'https://api.whatsapp.com/send?phone=5531971743868&text='+encodeURIComponent('Olá! Vim pelo site da AM Contábeis.'),
            target:'_blank',rel:'noopener noreferrer',
            className:'btn-navy inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm'
          },'Iniciar conversa')
        )
      ),
      React.createElement('div',{className:'pt-6 border-t flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-zinc-600 md:pr-20',style:{borderColor:'#16203A'}},
        React.createElement('p',{},'© 2026 AM Contábeis · Belo Horizonte, MG'),
        React.createElement('p',{},'Conteúdo informativo. Não substitui parecer técnico.')
      )
    )
  )
}

/* ── FLOATING WA ── */
function FloatingWA(){
  return React.createElement(React.Fragment,null,
    React.createElement('a',{
      href:'https://api.whatsapp.com/send?phone=5531971743868&text='+encodeURIComponent('Olá Antônio! Vim pelo site e quero entender se minha empresa está no regime tributário certo.'),
      target:'_blank',rel:'noopener noreferrer',
      className:'hidden md:flex fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full items-center justify-center',
      style:{background:'linear-gradient(135deg,#25D366,#128C7E)',boxShadow:'0 8px 30px rgba(37,211,102,0.45)',animation:'pulse-green 2.5s ease-in-out infinite'},
      'aria-label':'WhatsApp'
    },
      React.createElement('svg',{width:26,height:26,viewBox:'0 0 24 24',fill:'white'},React.createElement('path',{d:WA_D}))
    ),
    React.createElement('nav',{
      'aria-label':'Atalhos',
      className:'md:hidden fixed bottom-0 left-0 right-0 z-50 flex border-t',
      style:{background:'rgba(7,8,15,0.96)',backdropFilter:'blur(20px)',borderColor:'#1E2A44',paddingBottom:'env(safe-area-inset-bottom,0px)'}
    },
      React.createElement('a',{href:'#calc',className:'flex-1 flex flex-col items-center gap-1 py-2.5 text-zinc-400 hover:text-blue-400 transition-colors'},
        Ico(['M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z','M8 6h8','M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01']),
        React.createElement('span',{className:'text-xs'},'Calcular')
      ),
      React.createElement('a',{
        href:'https://api.whatsapp.com/send?phone=5531971743868&text='+encodeURIComponent('Olá Antônio! Vim pelo site da AM Contábeis.'),
        target:'_blank',rel:'noopener noreferrer',
        className:'flex-1 flex flex-col items-center gap-1 py-2.5',style:{color:'#25D366'}
      },
        React.createElement('svg',{width:22,height:22,viewBox:'0 0 24 24',fill:'currentColor','aria-hidden':'true'},React.createElement('path',{d:WA_D})),
        React.createElement('span',{className:'text-xs'},'WhatsApp')
      ),
      React.createElement('a',{href:'#faq',className:'flex-1 flex flex-col items-center gap-1 py-2.5 text-zinc-400 hover:text-blue-400 transition-colors'},
        Ico(['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z','M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3','M12 17h.01']),
        React.createElement('span',{className:'text-xs'},'Dúvidas')
      )
    )
  )
}

/* ── APP ── */
function App(){
  const [fat,setFat]=useState(30000);
  const [sec,setSec]=useState('inicio');

  useEffect(()=>{
    const bar=document.getElementById('prog');
    const h=()=>{
      const t=document.documentElement.scrollHeight-window.innerHeight;
      if(bar)bar.style.width=(t>0?window.scrollY/t*100:0)+'%';
    };
    window.addEventListener('scroll',h,{passive:true});
    return()=>window.removeEventListener('scroll',h);
  },[]);

  useEffect(()=>{
    const ids=['inicio','dor','calc','svc','antonio','faq','contato'];
    const obs=new IntersectionObserver(
      e=>e.forEach(en=>{if(en.isIntersecting)setSec(en.target.id)}),
      {threshold:.25}
    );
    ids.forEach(id=>{const el=document.getElementById(id);if(el)obs.observe(el)});
    return()=>obs.disconnect();
  },[]);

  useEffect(()=>{
    const els=document.querySelectorAll('.rv');
    if(!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('vis'));return}
    const obs=new IntersectionObserver(
      e=>e.forEach(en=>{if(en.isIntersecting){en.target.classList.add('vis');obs.unobserve(en.target)}}),
      {threshold:.08,rootMargin:'0px 0px -50px 0px'}
    );
    els.forEach(e=>obs.observe(e));
    return()=>obs.disconnect();
  },[]);

  return React.createElement(React.Fragment,null,
    React.createElement(Nav,{sec}),
    React.createElement('main',{id:'conteudo',tabIndex:-1,className:'outline-none'},
      React.createElement(Hero,{fat,setFat}),
      React.createElement(Ticker),
      React.createElement(DorSection),
      React.createElement(MidCTA,{fat}),
      React.createElement(Calculadora,{fat,setFat}),
      React.createElement(Servicos),
      React.createElement(Processo),
      React.createElement(Antonio),
      React.createElement(FAQ),
      React.createElement(DiagCTA,{fat}),
      React.createElement(Footer)
    ),
    React.createElement(FloatingWA)
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(App));
})();
