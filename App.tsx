
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Settings2, 
  Wallet, 
  Zap, 
  Search, 
  Bell, 
  Wifi,
  Phone,
  CheckCircle,
  XCircle,
  Smartphone,
  SendHorizontal,
  Bot,
  Save,
  ShieldAlert,
  Loader2,
  RefreshCcw,
  Network,
  History,
  Check,
  Copy,
  ExternalLink,
  ArrowUpRight,
  User,
  LogOut,
  ChevronRight,
  MessageCircle,
  Send
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { View, Role, Customer, MikrotikStatus, Transaction, InsightReport } from './types';
import { analyzeMikrotikConfig, getISPInsights, chatWithAssistant } from './services/geminiService';

// Backend Configuration
const API_BASE = './api.php'; // In a real setup, point to the actual PHP server URL

// Mock Data for Analytics
const TRANSACTION_DATA = [
  { name: 'Mon', amount: 2400 },
  { name: 'Tue', amount: 1398 },
  { name: 'Wed', amount: 9800 },
  { name: 'Thu', amount: 3908 },
  { name: 'Fri', amount: 4800 },
  { name: 'Sat', amount: 3800 },
  { name: 'Sun', amount: 4300 },
];

const App: React.FC = () => {
  const [role, setRole] = useState<Role>('ADMIN');
  const [activeView, setActiveView] = useState<View>(View.DASHBOARD);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Dynamic Data States
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [nodes, setNodes] = useState<MikrotikStatus[]>([]);
  const [loading, setLoading] = useState(true);

  // bKash Payment State
  const [showBkash, setShowBkash] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [trxId, setTrxId] = useState('');
  const [isVerifyingBkash, setIsVerifyingBkash] = useState(false);
  const [targetCustomer, setTargetCustomer] = useState<Customer | null>(null);

  // Mikrotik State
  const [editingRouter, setEditingRouter] = useState<MikrotikStatus | null>(null);
  const [tempConfig, setTempConfig] = useState('');
  const [aiAnalysis, setAiAnalysis] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanningId, setScanningId] = useState<string | null>(null);

  // Global Insights State
  const [globalReport, setGlobalReport] = useState<InsightReport | null>(null);
  const [isGeneratingGlobal, setIsGeneratingGlobal] = useState(false);

  // Customer Chat State
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'bot', text: string }[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isBotTyping, setIsBotTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Fetch Data from PHP Backend
  const fetchData = async () => {
    setLoading(true);
    try {
      // Simulate fetch - replace with real fetch calls if PHP server is running
      // For this environment, we fallback to our mocks if fetch fails
      const cRes = await fetch(`${API_BASE}?action=get_customers`).catch(() => null);
      const tRes = await fetch(`${API_BASE}?action=get_transactions`).catch(() => null);
      const nRes = await fetch(`${API_BASE}?action=get_nodes`).catch(() => null);

      if (cRes?.ok) setCustomers(await cRes.json());
      if (tRes?.ok) setTransactions(await tRes.json());
      if (nRes?.ok) setNodes(await nRes.json());
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const filteredCustomers = useMemo(() => {
    return customers.filter(c => 
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.phone.includes(searchQuery)
    );
  }, [customers, searchQuery]);

  const loggedInCustomer = useMemo(() => customers[1] || null, [customers]);

  const totalRevenue = useMemo(() => {
    return transactions.reduce((sum, t) => sum + Number(t.amount), 0);
  }, [transactions]);

  const handleBkashPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trxId || trxId.length < 8) {
      alert('Please provide a valid 8+ character Transaction ID.');
      return;
    }
    setIsVerifyingBkash(true);

    try {
      const response = await fetch(`${API_BASE}?action=process_payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: targetCustomer?.id,
          customerName: targetCustomer?.name,
          amount: parseFloat(paymentAmount),
          trxId: trxId.toUpperCase(),
          method: 'bKash'
        })
      }).catch(() => null);

      if (response?.ok) {
        alert('Payment confirmed and reconciled in MySQL database.');
        await fetchData(); // Refresh state
        setShowBkash(false);
        setPaymentAmount('');
        setTrxId('');
        setTargetCustomer(null);
      } else {
        // Mock fallback for UI testing
        setTimeout(() => {
          alert('Local simulation: Payment successful (Backend not detected)');
          setIsVerifyingBkash(false);
          setShowBkash(false);
        }, 1500);
      }
    } catch (err) {
      alert('Error connecting to Tushar Online PHP Backend.');
    } finally {
      setIsVerifyingBkash(false);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatInput('');
    setIsBotTyping(true);
    try {
      const response = await chatWithAssistant(userMsg, role === 'CUSTOMER');
      setChatMessages(prev => [...prev, { role: 'bot', text: response }]);
    } catch (err) {
      setChatMessages(prev => [...prev, { role: 'bot', text: 'Sorry, I am having trouble connecting right now.' }]);
    } finally {
      setIsBotTyping(false);
    }
  };

  const handleOpenConfig = (router: MikrotikStatus) => {
    setEditingRouter(router);
    setTempConfig(router.currentConfig || "");
    setAiAnalysis('');
  };

  const handleSaveConfig = async () => {
    if (editingRouter) {
      await fetch(`${API_BASE}?action=update_node_config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editingRouter.id, config: tempConfig })
      }).catch(() => null);
      
      alert(`Configuration for ${editingRouter.identity} updated in MySQL.`);
      setEditingRouter(null);
      fetchData();
    }
  };

  const handleQuickScan = async (router: MikrotikStatus) => {
    setScanningId(router.id);
    setEditingRouter(router);
    setTempConfig(router.currentConfig || "");
    setAiAnalysis('');
    setIsAnalyzing(true);
    try {
      const report = await analyzeMikrotikConfig(router.currentConfig || "");
      setAiAnalysis(report);
    } catch (err) {
      setAiAnalysis("Analysis failed.");
    } finally {
      setIsAnalyzing(false);
      setScanningId(null);
    }
  };

  const handleGenerateGlobalInsights = async () => {
    setIsGeneratingGlobal(true);
    try {
      const report = await getISPInsights(nodes, customers);
      setGlobalReport(report);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingGlobal(false);
    }
  };

  const toggleRole = () => {
    const newRole = role === 'ADMIN' ? 'CUSTOMER' : 'ADMIN';
    setRole(newRole);
    setActiveView(newRole === 'ADMIN' ? View.DASHBOARD : View.CUSTOMER_PORTAL);
  };

  return (
    <div className="flex h-screen bg-[#F0F2F5] overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-[#1C1E21] text-white flex flex-col shrink-0">
        <div className="p-6 flex items-center gap-3 border-b border-white/10">
          <div className="bg-[#E2136E] p-2 rounded-lg">
            <Wifi className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">Tushar Online</span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {role === 'ADMIN' ? (
            <>
              <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" active={activeView === View.DASHBOARD} onClick={() => setActiveView(View.DASHBOARD)} />
              <NavItem icon={<Users size={20} />} label="Customers" active={activeView === View.CUSTOMERS} onClick={() => setActiveView(View.CUSTOMERS)} />
              <NavItem icon={<Settings2 size={20} />} label="Mikrotik Nodes" active={activeView === View.MIKROTIK} onClick={() => setActiveView(View.MIKROTIK)} />
              <NavItem icon={<Wallet size={20} />} label="Billing" active={activeView === View.BILLING} onClick={() => setActiveView(View.BILLING)} />
              <NavItem icon={<Zap size={20} />} label="Tushar AI" active={activeView === View.AI_INSIGHTS} onClick={() => setActiveView(View.AI_INSIGHTS)} />
            </>
          ) : (
            <>
              <NavItem icon={<User size={20} />} label="My Portal" active={activeView === View.CUSTOMER_PORTAL} onClick={() => setActiveView(View.CUSTOMER_PORTAL)} />
              <NavItem icon={<History size={20} />} label="Payment History" active={false} onClick={() => {}} />
              <NavItem icon={<MessageCircle size={20} />} label="Support Chat" active={false} onClick={() => {}} />
            </>
          )}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <button 
            onClick={toggleRole}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-600/30 text-xs font-bold hover:bg-indigo-600 hover:text-white transition-all"
          >
            <RefreshCcw size={14} />
            Switch to {role === 'ADMIN' ? 'Customer' : 'Admin'}
          </button>
          <div className="px-2 text-[10px] text-slate-500 font-medium">
            Tushar Online v2.1 • PHP & MySQL Linked
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4 bg-slate-100 px-4 py-2 rounded-full w-96">
            <Search className="text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by name or ID..." 
              className="bg-transparent border-none outline-none text-sm w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full text-xs font-bold border border-emerald-100">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              Live Node Sync
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs font-bold text-slate-800">{role === 'ADMIN' ? 'Super Admin' : loggedInCustomer?.name}</p>
                <p className="text-[10px] text-slate-400 uppercase tracking-tighter">Auth: SQL-Verified</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm flex items-center justify-center overflow-hidden">
                <User size={20} className="text-slate-500" />
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 bg-[#F8FAFC]">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-400">
              <Loader2 className="animate-spin" size={48} />
              <p className="font-bold uppercase tracking-widest text-xs">Connecting to Tushar Online Backend...</p>
            </div>
          ) : (
            <>
              {/* Admin Dashboard */}
              {role === 'ADMIN' && activeView === View.DASHBOARD && (
                <div className="space-y-8 animate-in fade-in duration-300">
                  <div className="flex justify-between items-end">
                    <div>
                      <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">System Statistics</h1>
                      <p className="text-slate-500 text-sm">Persisted data from MySQL database.</p>
                    </div>
                    <button onClick={fetchData} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center gap-2">
                       <RefreshCcw size={16}/> Sync DB
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard title="Total Customers" value={customers.length.toString()} trend="+Active" icon={<Users className="text-blue-600" />} />
                    <StatCard title="Total Revenue" value={`$${totalRevenue.toLocaleString()}`} trend="Live SQL" icon={<Wallet className="text-emerald-600" />} />
                    <StatCard title="Active Nodes" value={nodes.filter(n => n.status === 'Connected').length.toString()} trend="Status OK" icon={<Settings2 className="text-indigo-600" />} />
                    <StatCard title="Pending Bills" value={`$${customers.reduce((s,c) => s + Number(c.due), 0).toFixed(0)}`} trend="Receivables" icon={<ArrowUpRight className="text-rose-500" />} />
                  </div>

                  <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                    <h3 className="text-lg font-bold mb-8 text-slate-800 flex items-center gap-2">
                      <ArrowUpRight size={20} className="text-indigo-500" />
                      Collection Analytics
                    </h3>
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={TRANSACTION_DATA}>
                          <defs>
                            <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#E2136E" stopOpacity={0.1}/>
                              <stop offset="95%" stopColor="#E2136E" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} style={{ fontSize: '12px', fontWeight: 600, fill: '#64748b' }} />
                          <YAxis axisLine={false} tickLine={false} hide />
                          <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                          <Area type="monotone" dataKey="amount" stroke="#E2136E" strokeWidth={4} fill="url(#colorAmt)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}

              {/* Admin Customers View */}
              {role === 'ADMIN' && activeView === View.CUSTOMERS && (
                <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-300">
                  <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-black text-slate-900">Database Record: Customers</h1>
                    <button className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700">Add New Entry</button>
                  </div>

                  <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-widest border-b border-slate-100">
                        <tr>
                          <th className="px-8 py-5">Name & Phone</th>
                          <th className="px-6 py-5">Area</th>
                          <th className="px-6 py-5">Plan</th>
                          <th className="px-6 py-5">Balance</th>
                          <th className="px-8 py-5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredCustomers.map(c => (
                          <tr key={c.id} className="hover:bg-slate-50/50 transition-colors group">
                            <td className="px-8 py-5">
                              <div className="font-bold text-slate-800">{c.name}</div>
                              <div className="text-[10px] text-slate-400 font-mono tracking-tighter flex items-center gap-1"><Phone size={10}/> {c.phone}</div>
                            </td>
                            <td className="px-6 py-5 text-sm text-slate-500 font-medium">{c.area}</td>
                            <td className="px-6 py-5">
                              <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase border ${
                                c.plan === 'Corporate' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' : 'bg-slate-100 text-slate-600 border-slate-200'
                              }`}>
                                {c.plan}
                              </span>
                            </td>
                            <td className={`px-6 py-5 font-black ${Number(c.due) > 0 ? 'text-rose-500' : 'text-emerald-500'}`}>
                              ${Number(c.due).toFixed(2)}
                            </td>
                            <td className="px-8 py-5 text-right">
                               <button 
                                onClick={() => { setTargetCustomer(c); setPaymentAmount(c.due.toString()); setShowBkash(true); }}
                                className="bg-[#E2136E] text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm hover:shadow-pink-200 transition-all opacity-0 group-hover:opacity-100"
                               >
                                Collect Bill
                               </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Admin Mikrotik View */}
              {role === 'ADMIN' && activeView === View.MIKROTIK && (
                <div className="space-y-8">
                   <h1 className="text-2xl font-black text-slate-900">Network Hardware Nodes</h1>
                   <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                     {nodes.map(m => (
                       <div key={m.id} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col gap-6 hover:border-indigo-200 transition-all group">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="text-xl font-black text-slate-900 tracking-tight">{m.identity}</h3>
                              <p className="text-xs text-slate-400 font-mono mt-1">{m.ip} • MySQL Linked</p>
                            </div>
                            <div className="bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-full text-[10px] font-black border border-emerald-100 uppercase tracking-widest flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                              {m.status}
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-6 border-y border-slate-100 py-6">
                            <div>
                              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Active</p>
                              <p className="text-2xl font-black text-indigo-600 tracking-tight">{m.activeUsers}</p>
                            </div>
                            <div>
                              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Load</p>
                              <p className="text-2xl font-black text-slate-900 tracking-tight">{m.cpu}%</p>
                            </div>
                            <div>
                              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Uptime</p>
                              <p className="text-sm font-black text-slate-800 mt-2">{m.uptime}</p>
                            </div>
                          </div>
                          <div className="flex gap-3">
                             <button onClick={() => handleOpenConfig(m)} className="flex-1 bg-slate-100 text-slate-600 py-3 rounded-2xl text-xs font-bold hover:bg-slate-200 transition-all">Config</button>
                             <button onClick={() => handleQuickScan(m)} className="flex-[2] bg-slate-900 text-white py-3 rounded-2xl text-xs font-bold hover:bg-black flex items-center justify-center gap-2">
                               <Zap size={16} /> Tushar AI Scan
                             </button>
                          </div>
                       </div>
                     ))}
                   </div>
                </div>
              )}

              {/* Customer Portal View */}
              {role === 'CUSTOMER' && activeView === View.CUSTOMER_PORTAL && loggedInCustomer && (
                <div className="max-w-6xl mx-auto space-y-8 animate-in slide-in-from-bottom-8 duration-500 pb-12">
                   <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                      <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Welcome back, {loggedInCustomer.name}!</h1>
                        <p className="text-slate-500 mt-1 font-medium italic">High-speed Tushar Online portal active.</p>
                      </div>
                      <div className="flex gap-2">
                        <button className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg shadow-indigo-100">Live Support</button>
                      </div>
                   </div>

                   <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      <div className="lg:col-span-2 space-y-8">
                         <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm relative overflow-hidden">
                            <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                               <Wifi size={24} className="text-indigo-600" />
                               Monthly Usage
                            </h3>
                            <div className="space-y-6">
                               <div className="flex justify-between items-end">
                                  <div>
                                     <p className="text-5xl font-black text-slate-900">{loggedInCustomer.dataUsed} <span className="text-lg text-slate-400 font-bold uppercase">GB</span></p>
                                     <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">MySQL Sync Consumption</p>
                                  </div>
                                  <div className="text-right">
                                     <p className="text-xl font-black text-indigo-600 uppercase tracking-tight">{loggedInCustomer.plan}</p>
                                     <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Plan</p>
                                  </div>
                               </div>
                               <div className="h-4 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                                  <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${(Number(loggedInCustomer.dataUsed) / Number(loggedInCustomer.dataLimit)) * 100}%` }}></div>
                               </div>
                            </div>
                         </div>

                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                               <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600 w-fit mb-4"><CheckCircle size={24} /></div>
                               <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Connection Status</p>
                               <p className="text-xl font-black text-slate-800 mt-1">{loggedInCustomer.status}</p>
                            </div>
                            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                               <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 w-fit mb-4"><Smartphone size={24} /></div>
                               <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Subscriber ID</p>
                               <p className="text-xl font-black text-slate-800 mt-1">#TUSHAR-{loggedInCustomer.id}</p>
                            </div>
                         </div>
                      </div>

                      <div className="space-y-6">
                         <div className="bg-slate-900 p-8 rounded-[40px] text-white shadow-2xl relative overflow-hidden group">
                            <h3 className="text-lg font-bold mb-6 flex items-center gap-2 opacity-80"><Wallet size={20} /> Bill Summary</h3>
                            <div className="mb-8">
                               <p className="text-5xl font-black tracking-tighter">${Number(loggedInCustomer.due).toFixed(2)}</p>
                               <p className="text-[10px] font-bold uppercase tracking-[0.2em] mt-3 text-indigo-400">Database Verified</p>
                            </div>
                            <button onClick={() => { setTargetCustomer(loggedInCustomer); setPaymentAmount(loggedInCustomer.due.toString()); setShowBkash(true); }} className="w-full bg-[#E2136E] py-4 rounded-2xl font-black text-lg hover:scale-[1.02] transition-all">Pay via bKash</button>
                         </div>

                         <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm flex flex-col h-[400px] overflow-hidden">
                            <div className="p-5 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
                               <div className="p-2 bg-indigo-600 rounded-xl text-white"><Bot size={20} /></div>
                               <p className="text-sm font-black text-slate-800">Tushar Support Bot</p>
                            </div>
                            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                               {chatMessages.map((msg, i) => (
                                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                     <div className={`max-w-[80%] p-3 rounded-2xl text-xs font-medium ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-100 text-slate-700 rounded-tl-none'}`}>{msg.text}</div>
                                  </div>
                               ))}
                            </div>
                            <form onSubmit={handleSendChat} className="p-4 border-t flex gap-2">
                               <input type="text" placeholder="Type..." className="flex-1 bg-white border rounded-xl px-4 py-2 text-xs" value={chatInput} onChange={(e) => setChatInput(e.target.value)} />
                               <button className="p-2 bg-indigo-600 text-white rounded-xl"><Send size={18} /></button>
                            </form>
                         </div>
                      </div>
                   </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* bKash Payment Modal */}
      {showBkash && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-[#E2136E] w-full max-sm rounded-[40px] overflow-hidden shadow-2xl border-2 border-white/20">
            <div className="bg-white p-6 flex justify-between items-center">
              <img src="https://www.bkash.com/uploads/images/bkash-logo.png" alt="bKash" className="h-8" />
              <button onClick={() => setShowBkash(false)} className="text-[#E2136E]"><XCircle size={28} /></button>
            </div>
            <form onSubmit={handleBkashPayment} className="p-8 text-white space-y-6">
              <div className="text-center">
                <p className="text-[10px] uppercase font-black opacity-60">MySQL Bill Reconciliation</p>
                <h2 className="text-2xl font-black mt-1">{targetCustomer?.name}</h2>
              </div>
              <div className="space-y-4">
                <div className="bg-white/10 p-5 rounded-3xl border border-white/10">
                  <label className="text-[10px] font-black uppercase opacity-70 block mb-2">Amount Due</label>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-black">$</span>
                    <input type="number" required className="w-full bg-transparent text-4xl font-black outline-none" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} />
                  </div>
                </div>
                <div className="bg-white/10 p-5 rounded-3xl border border-white/10">
                  <label className="text-[10px] font-black uppercase opacity-70 block mb-2">TrxID</label>
                  <input type="text" required placeholder="BK9X..." className="w-full bg-transparent text-xl font-mono font-black outline-none uppercase" value={trxId} onChange={(e) => setTrxId(e.target.value)} />
                </div>
              </div>
              <button type="submit" disabled={isVerifyingBkash} className="w-full bg-white text-[#E2136E] py-5 rounded-2xl font-black text-xl flex items-center justify-center gap-3">
                {isVerifyingBkash ? <Loader2 className="animate-spin" /> : 'Confirm Payment'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Config Modal */}
      {editingRouter && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-6xl rounded-[40px] overflow-hidden shadow-2xl flex flex-col h-[85vh]">
            <div className="p-8 border-b flex justify-between items-center bg-slate-50/50">
               <div className="flex items-center gap-4">
                  <div className="p-3 bg-indigo-600 rounded-2xl text-white"><Settings2 size={28} /></div>
                  <div><h2 className="text-2xl font-black text-slate-900">{editingRouter.identity} Console</h2><p className="text-xs text-slate-500 font-mono">Persistence Mode: SQL Active</p></div>
               </div>
               <button onClick={() => setEditingRouter(null)}><XCircle size={36} className="text-slate-400" /></button>
            </div>
            <div className="flex-1 flex overflow-hidden">
               <div className="flex-1 p-8 flex flex-col gap-6 bg-[#0F172A]">
                  <textarea className="flex-1 w-full bg-transparent text-emerald-400 font-mono text-sm outline-none resize-none" spellCheck={false} value={tempConfig} onChange={(e) => setTempConfig(e.target.value)} />
                  <div className="flex justify-end gap-3"><button onClick={handleSaveConfig} className="bg-emerald-600 text-white px-8 py-3 rounded-2xl text-xs font-bold">Save to Database</button></div>
               </div>
               <div className="w-[400px] bg-white p-8 overflow-y-auto">
                  <div className="flex items-center gap-3 text-indigo-600 mb-8 border-b pb-6"><Bot size={32} /><h4 className="font-black text-lg">Tushar AI Analysis</h4></div>
                  {isAnalyzing ? <Loader2 className="animate-spin mx-auto text-indigo-600" /> : <div className="text-slate-600 text-sm leading-relaxed">{aiAnalysis || 'Scan for results'}</div>}
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Helpers ---
const NavItem: React.FC<{ icon: React.ReactNode, label: string, active: boolean, onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button onClick={onClick} className={`w-full flex items-center gap-3 px-5 py-3.5 rounded-2xl transition-all font-bold text-sm ${active ? 'bg-[#E2136E] text-white shadow-xl' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
    <span>{icon}</span><span>{label}</span>{active && <ChevronRight size={14} className="ml-auto" />}
  </button>
);

const StatCard: React.FC<{ title: string, value: string, trend: string, icon: React.ReactNode }> = ({ title, value, trend, icon }) => (
  <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm hover:-translate-y-1 transition-all group">
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 bg-slate-50 rounded-2xl group-hover:bg-indigo-50 transition-colors">{icon}</div>
      <span className="text-[10px] font-black bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-full uppercase">{trend}</span>
    </div>
    <p className="text-slate-400 text-xs font-black uppercase mb-1">{title}</p>
    <p className="text-3xl font-black text-slate-900">{value}</p>
  </div>
);

export default App;
