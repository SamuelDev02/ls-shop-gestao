import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import { LayoutDashboard, Package, ShoppingCart, Wallet, LogOut, Plus, RefreshCw } from 'lucide-react';
import './style.css';

const supabase = import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
  ? createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY) : null;
const allowed = ['samoel12062002@gmail.com', 'lucaszardinello@gmail.com'];
const brl = n => Number(n || 0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});

function App() {
  const [session,setSession] = useState(null), [page,setPage] = useState('dashboard');
  const [products,setProducts] = useState([]), [sales,setSales] = useState([]), [expenses,setExpenses] = useState([]);
  const [loading,setLoading] = useState(false), [message,setMessage] = useState('');
  const [email,setEmail] = useState(''), [password,setPassword] = useState('');
  const [p,setP] = useState({name:'',category:'iPhone',model:'',storage:'',color:'',imei:'',condition:'Seminovo',cost:'',asking_price:''});
  const [sale,setSale] = useState({product_id:'',price:'',payment_method:'Pix',customer:''});
  const [expense,setExpense] = useState({description:'',amount:'',category:'Operacional'});
  const [expenseRows,setExpenseRows] = useState([]);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({data})=>setSession(data.session));
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_e,s)=>setSession(s));
    return ()=>subscription.unsubscribe();
  },[]);
  useEffect(()=>{ if(session) loadAll(); },[session]);
  async function loadAll(){
    setLoading(true); setMessage('');
    const [pr,sa,ex] = await Promise.all([
      supabase.from('products').select('*').order('created_at',{ascending:false}),
      supabase.from('sales').select('*, products(name)').order('created_at',{ascending:false}),
      supabase.from('expenses').select('*').order('created_at',{ascending:false})
    ]);
    const err = pr.error || sa.error || ex.error;
    if(err) setMessage(err.message);
    setProducts(pr.data||[]); setSales(sa.data||[]); setExpenses(ex.data||[]); setLoading(false);
  }
  async function signIn(e){e.preventDefault();setMessage('');if(!allowed.includes(email.toLowerCase()))return setMessage('Este e-mail não está autorizado para a LS SHOP.');const {error}=await supabase.auth.signInWithPassword({email,password});if(error)setMessage(error.message);}
  async function addProduct(e){e.preventDefault();const payload={...p,cost:Number(p.cost),asking_price:Number(p.asking_price),created_by:session.user.id,status:'available'};const {error}=await supabase.from('products').insert(payload);if(error)setMessage(error.message);else{setP({name:'',category:'iPhone',model:'',storage:'',color:'',imei:'',condition:'Seminovo',cost:'',asking_price:''});loadAll();}}
  async function addSale(e){e.preventDefault();const prod=products.find(x=>x.id===sale.product_id);if(!prod)return;const {error}=await supabase.from('sales').insert({product_id:prod.id,price:Number(sale.price),cost_at_sale:prod.cost,payment_method:sale.payment_method,customer:sale.customer,created_by:session.user.id});if(error)setMessage(error.message);else{await supabase.from('products').update({status:'sold'}).eq('id',prod.id);setSale({product_id:'',price:'',payment_method:'Pix',customer:''});loadAll();}}
  async function addExpense(e){e.preventDefault();const {error}=await supabase.from('expenses').insert({description:expense.description,amount:Number(expense.amount),category:expense.category,created_by:session.user.id});if(error)setMessage(error.message);else{setExpense({description:'',amount:'',category:'Operacional'});loadAll();}}
  async function removeProduct(id){if(!confirm('Excluir este produto?'))return;const {error}=await supabase.from('products').delete().eq('id',id);if(error)setMessage(error.message);else loadAll();}
  const revenue=sales.reduce((a,x)=>a+Number(x.price),0), gross=sales.reduce((a,x)=>a+Number(x.price)-Number(x.cost_at_sale),0), expenseTotal=expenses.reduce((a,x)=>a+Number(x.amount),0), inventory=products.filter(x=>x.status==='available').reduce((a,x)=>a+Number(x.cost),0);
  if(!supabase)return <main className="setup"><h1>LS SHOP <em>Gestão</em></h1><h2>Configuração necessária</h2><p>O projeto está preparado, mas precisa ser conectado ao seu banco Supabase para ativar login e sincronização.</p><ol><li>Crie um projeto no Supabase.</li><li>Execute o arquivo <code>supabase/schema.sql</code> no SQL Editor.</li><li>Copie a URL e a chave anon para um arquivo <code>.env</code>, seguindo <code>.env.example</code>.</li><li>Cadastre os dois e-mails autorizados no Authentication e confirme os convites.</li></ol><p>Consulte o README para as etapas de publicação.</p></main>;
  if(!session)return <main className="login"><section className="panel"><h1>LS SHOP</h1><em>GESTÃO</em><p>Entre para administrar a loja.</p><form onSubmit={signIn}><input type="email" placeholder="E-mail" value={email} onChange={e=>setEmail(e.target.value)} required/><input type="password" placeholder="Senha" value={password} onChange={e=>setPassword(e.target.value)} required/><button>Entrar</button></form>{message&&<small>{message}</small>}<small>Acesso autorizado somente aos dois sócios cadastrados.</small></section></main>;
  return <div className="app"><header><div><h1>LS SHOP</h1><span>GESTÃO</span></div><button className="icon" onClick={loadAll}><RefreshCw size={18}/></button><button className="icon" onClick={()=>supabase.auth.signOut()}><LogOut size={18}/></button></header>
    <nav>{[['dashboard',LayoutDashboard,'Início'],['products',Package,'Estoque'],['sales',ShoppingCart,'Vendas'],['finance',Wallet,'Financeiro']].map(([id,I,label])=><button className={page===id?'active':''} onClick={()=>setPage(id)} key={id}><I size={18}/>{label}</button>)}</nav>
    <main><div className="welcome"><div><small>PAINEL DA LOJA</small><h2>Olá, {session.user.email.split('@')[0]}</h2></div><small>{loading?'Atualizando…':'Dados sincronizados'}</small></div>
    {message&&<p className="notice">{message}</p>}
    {page==='dashboard'&&<><div className="cards"><Card title="Faturamento" value={brl(revenue)}/><Card title="Lucro bruto" value={brl(gross)} gold/><Card title="Estoque investido" value={brl(inventory)}/><Card title="Despesas" value={brl(expenseTotal)}/></div><section className="box"><h3>Resultado após despesas</h3><strong>{brl(gross-expenseTotal)}</strong><p>Lucro bruto das vendas menos despesas registradas. Não inclui taxas de cartão ou outros custos ainda não cadastrados.</p></section><section className="box"><h3>Atividade recente</h3>{sales.slice(0,5).map(s=><p key={s.id}>{s.products?.name||'Produto'} — {brl(s.price)}</p>)}{!sales.length&&<p>Nenhuma venda registrada.</p>}</section></>}
    {page==='products'&&<><section className="box"><h3><Plus size={18}/> Cadastrar produto</h3><form className="formgrid" onSubmit={addProduct}><input placeholder="Nome (ex.: iPhone 15 Pro)" value={p.name} onChange={e=>setP({...p,name:e.target.value})} required/><select value={p.category} onChange={e=>setP({...p,category:e.target.value})}><option>iPhone</option><option>Celular</option><option>Videogame</option><option>Acessório</option></select><input placeholder="Modelo" value={p.model} onChange={e=>setP({...p,model:e.target.value})}/><input placeholder="Armazenamento" value={p.storage} onChange={e=>setP({...p,storage:e.target.value})}/><input placeholder="Cor" value={p.color} onChange={e=>setP({...p,color:e.target.value})}/><input placeholder="IMEI / série" value={p.imei} onChange={e=>setP({...p,imei:e.target.value})}/><select value={p.condition} onChange={e=>setP({...p,condition:e.target.value})}><option>Novo</option><option>Seminovo</option><option>Usado</option></select><input type="number" step="0.01" placeholder="Custo (R$)" value={p.cost} onChange={e=>setP({...p,cost:e.target.value})} required/><input type="number" step="0.01" placeholder="Preço anunciado (R$)" value={p.asking_price} onChange={e=>setP({...p,asking_price:e.target.value})} required/><button>Salvar produto</button></form></section><section className="box"><h3>Produtos cadastrados</h3>{products.map(x=><article className="item" key={x.id}><div><b>{x.name}</b><small>{x.category} · {x.condition} · {x.status==='sold'?'Vendido':'Disponível'}</small><small>Custo {brl(x.cost)} · Anunciado {brl(x.asking_price)}</small></div><button className="danger" onClick={()=>removeProduct(x.id)}>Excluir</button></article>)}</section></>}
    {page==='sales'&&<><section className="box"><h3>Registrar venda</h3><form className="formgrid" onSubmit={addSale}><select value={sale.product_id} onChange={e=>{const x=products.find(p=>p.id===e.target.value);setSale({...sale,product_id:e.target.value,price:x?String(x.asking_price):''})}} required><option value="">Selecione o produto</option>{products.filter(x=>x.status==='available').map(x=><option value={x.id} key={x.id}>{x.name}</option>)}</select><input type="number" step="0.01" placeholder="Valor vendido (R$)" value={sale.price} onChange={e=>setSale({...sale,price:e.target.value})} required/><select value={sale.payment_method} onChange={e=>setSale({...sale,payment_method:e.target.value})}><option>Pix</option><option>Dinheiro</option><option>Cartão</option><option>Boleto</option><option>Financiamento</option></select><input placeholder="Cliente (opcional)" value={sale.customer} onChange={e=>setSale({...sale,customer:e.target.value})}/><button>Confirmar venda</button></form></section><section className="box"><h3>Histórico de vendas</h3>{sales.map(s=><article className="item" key={s.id}><div><b>{s.products?.name||'Produto'}</b><small>{s.payment_method} · {new Date(s.created_at).toLocaleDateString('pt-BR')}</small></div><b>{brl(s.price)}</b></article>)}</section></>}
    {page==='finance'&&<><section className="box"><h3>Registrar despesa</h3><form className="formgrid" onSubmit={addExpense}><input placeholder="Descrição" value={expense.description} onChange={e=>setExpense({...expense,description:e.target.value})} required/><select value={expense.category} onChange={e=>setExpense({...expense,category:e.target.value})}><option>Operacional</option><option>Aluguel</option><option>Frete</option><option>Taxas</option><option>Manutenção</option><option>Retirada de sócio</option><option>Outros</option></select><input type="number" step="0.01" placeholder="Valor (R$)" value={expense.amount} onChange={e=>setExpense({...expense,amount:e.target.value})} required/><button>Salvar despesa</button></form></section><section className="box"><h3>Despesas registradas</h3>{expenses.map(x=><article className="item" key={x.id}><div><b>{x.description}</b><small>{x.category} · {new Date(x.created_at).toLocaleDateString('pt-BR')}</small></div><b>{brl(x.amount)}</b></article>)}</section></>}
    </main><footer>LS SHOP Gestão · {session.user.email}</footer></div>;
}
function Card({title,value,gold}){return <section className={'metric '+(gold?'gold':'')}><small>{title}</small><b>{value}</b></section>}
createRoot(document.getElementById('root')).render(<App/>);