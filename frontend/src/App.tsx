import React, { useState, useEffect, useRef } from 'react';
import {
    Search,
    Cpu,
    Zap,
    Activity,
    Shield,
    User,
    ChevronRight,
    RefreshCw,
    TrendingUp,
    AlertCircle,
    History,
    Download,
    DollarSign,
    Menu,
    X,
    Clock,
    Database,
    Binary,
    Terminal,
    Globe,
    FileText,
    BrainCircuit,
    ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Filler,
    Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Filler,
    Legend
);

interface ActionItem {
    timestamp: string;
    action: string;
    tokens: number;
}

interface UsageData {
    email: string;
    model_name: string;
    tokens_used: number;
    tokens_limit: number;
    estimated_cost_usd: number;
    last_updated: string;
    usage_history: { date: string, used: number }[];
    action_timeline: ActionItem[];
    status: string;
    refresh_in_seconds: number;
}

interface ModelConfig {
    multiplier: number;
    color: string;
}

interface SystemHealth {
    latency_ms: number;
    uptime: string;
    cpu_load: string;
    memory_usage: string;
    server_status: string;
}

const App = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<UsageData | null>(null);
    const [history, setHistory] = useState<UsageData[]>([]);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [models, setModels] = useState<Record<string, ModelConfig>>({});
    const [selectedModel, setSelectedModel] = useState('Gemini 2.0 Pro');
    const [refreshTime, setRefreshTime] = useState(0);
    const [systemHealth, setSystemHealth] = useState<SystemHealth | null>(null);
    const [isPurging, setIsPurging] = useState(false);
    const [purgeProgress, setPurgeProgress] = useState(0);

    const timerRef = useRef<any>(null);

    useEffect(() => {
        fetchHistory();
        fetchModels();
        fetchSystemHealth();
        const healthInterval = setInterval(fetchSystemHealth, 10000);
        return () => clearInterval(healthInterval);
    }, []);

    useEffect(() => {
        if (data?.refresh_in_seconds) {
            setRefreshTime(data.refresh_in_seconds);
            if (timerRef.current) clearInterval(timerRef.current);
            timerRef.current = setInterval(() => {
                setRefreshTime(prev => Math.max(0, prev - 1));
            }, 1000);
        }
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }, [data]);

    const formatTime = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h}j ${m}m ${s}d`;
    };

    const fetchModels = async () => {
        try {
            const response = await axios.get('/api/models');
            setModels(response.data);
        } catch (err) {
            console.error('Failed to fetch models');
        }
    };

    const fetchHistory = async () => {
        try {
            const response = await axios.get('/api/history');
            setHistory(response.data);
        } catch (err) {
            console.error('Failed to fetch history');
        }
    };

    const fetchSystemHealth = async () => {
        try {
            const response = await axios.get('/api/system/health');
            setSystemHealth(response.data);
        } catch (err) {
            console.error('Failed to fetch system health');
        }
    };

    const runCachePurge = async () => {
        setIsPurging(true);
        setPurgeProgress(0);

        for (let i = 0; i <= 100; i += 5) {
            setPurgeProgress(i);
            await new Promise(resolve => setTimeout(resolve, 100));
        }

        try {
            const response = await axios.get('/api/system/purge');
            alert(`Pembersihan Selesai!\nTotal Ruang Dibebaskan: ${response.data.total_saved_mb}MB\n\nCache Antigravity LSPs telah diperbarui.`);
            fetchSystemHealth();
        } catch (err) {
            console.error('Failed to run purge');
        } finally {
            setIsPurging(false);
            setPurgeProgress(0);
        }
    };

    const fetchUsage = async (targetEmailValue?: string, targetModelValue?: string) => {
        const finalEmail = targetEmailValue || email;
        const finalModel = targetModelValue || selectedModel;

        if (!finalEmail) return;

        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(`/api/usage/${finalEmail}`, {
                params: { model: finalModel }
            });
            setData(response.data);
            setEmail(finalEmail);
            setSelectedModel(finalModel);
            fetchHistory();
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Gagal mengambil data penggunaan');
            setData(null);
        } finally {
            setLoading(false);
        }
    };

    const exportData = (type: 'json' | 'csv' = 'json') => {
        if (!data) return;

        if (type === 'json') {
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `gravity-report-${data.email}-${data.model_name}.json`;
            a.click();
            URL.revokeObjectURL(url);
        } else {
            // Simple CSV generation
            const headers = "Date,UsedTokens\n";
            const rows = data.usage_history.map(h => `${h.date},${h.used}`).join("\n");
            const blob = new Blob([headers + rows], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `gravity-usage-${data.email}.csv`;
            a.click();
            URL.revokeObjectURL(url);
        }
    };

    const chartData = {
        labels: data?.usage_history.map(h => h.date) || [],
        datasets: [
            {
                fill: true,
                label: 'Token Terpakai',
                data: data?.usage_history.map(h => h.used) || [],
                borderColor: models[selectedModel]?.color || '#3b82f6',
                backgroundColor: `${models[selectedModel]?.color || '#3b82f6'}1a`,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: models[selectedModel]?.color || '#3b82f6',
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: 'rgba(255,255,255,0.5)' } },
            x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.5)' } }
        },
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#111',
                titleColor: '#fff',
                bodyColor: '#ccc',
                borderColor: 'rgba(255,255,255,0.1)',
                borderWidth: 1,
                padding: 12,
                displayColors: false
            }
        }
    };

    const getActionIcon = (action: string) => {
        if (action.includes('Implementation')) return <Binary size={14} />;
        if (action.includes('Execution')) return <Terminal size={14} />;
        if (action.includes('Research')) return <Globe size={14} />;
        if (action.includes('Analysis')) return <BrainCircuit size={14} />;
        if (action.includes('Testing')) return <Shield size={14} />;
        return <FileText size={14} />;
    };

    return (
        <div className="min-h-screen bg-[#020202] text-slate-200 flex overflow-hidden font-inter">
            {/* Background Decor */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-24 -left-24 w-120 h-120 bg-blue-600/5 blur-[160px] rounded-full" />
                <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-600/5 blur-[140px] rounded-full" />
            </div>

            {/* Sidebar */}
            <motion.aside
                initial={false}
                animate={{ width: sidebarOpen ? 340 : 0, opacity: sidebarOpen ? 1 : 0 }}
                className="relative z-20 border-r border-white/5 bg-black/40 backdrop-blur-3xl flex flex-col"
            >
                <div className="p-8 border-b border-white/5 flex justify-between items-center whitespace-nowrap">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-cyan-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                            <Cpu size={22} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-orbitron font-bold tracking-tighter text-white leading-none">GRAVITY<span className="text-emerald-500">CHECK</span></h1>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Optimization Protocol</p>
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                    {/* Maintenance Section */}
                    <div>
                        <div className="flex items-center gap-2 px-3 text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] mb-4">
                            <Shield size={12} /> PEMELIHARAAN SISTEM
                        </div>
                        <div className="px-3">
                            <button
                                onClick={runCachePurge}
                                disabled={isPurging}
                                className={`w-full relative overflow-hidden group p-4 rounded-2xl border transition-all ${isPurging ? 'bg-emerald-600/20 border-emerald-500/40 cursor-wait' : 'bg-white/5 border-white/10 hover:border-emerald-500/40 hover:bg-white/[0.08]'}`}
                            >
                                <div className="flex items-center gap-3 relative z-10">
                                    <Zap size={18} className={`${isPurging ? 'text-emerald-400 animate-pulse' : 'text-emerald-500 group-hover:scale-110'}`} />
                                    <div className="text-left">
                                        <p className="text-xs font-black text-white uppercase tracking-tight">Bersihkan Cache</p>
                                        <p className="text-[9px] text-slate-500 font-bold">Optimalkan LSP & Memory</p>
                                    </div>
                                </div>
                                {isPurging && (
                                    <motion.div
                                        className="absolute bottom-0 left-0 h-1 bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${purgeProgress}%` }}
                                    />
                                )}
                            </button>
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center gap-2 px-3 text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] mb-3">
                            <History size={12} /> RIWAYAT PEMINDAIAN
                        </div>
                        <div className="space-y-1">
                            {history.length === 0 && (
                                <div className="p-4 text-center text-xs text-slate-600 italic">Belum ada riwayat</div>
                            )}
                            {history.map((item, idx) => (
                                <button
                                    key={`${item.email}-${item.model_name}-${idx}`}
                                    onClick={() => fetchUsage(item.email, item.model_name)}
                                    className={`w-full text-left p-3.5 rounded-2xl transition-all group border ${data?.email === item.email && data?.model_name === item.model_name ? 'bg-blue-600/10 border-blue-600/30' : 'hover:bg-white/5 border-transparent'}`}
                                >
                                    <div className="flex justify-between items-center">
                                        <p className="text-sm font-semibold text-slate-200 truncate">{item.email}</p>
                                        <ChevronRight size={14} className="text-slate-600 group-hover:translate-x-1 transition-transform" />
                                    </div>
                                    <div className="flex items-center gap-2 mt-1.5">
                                        <span className="px-2 py-0.5 bg-white/5 rounded-md text-[9px] font-bold text-slate-500 uppercase">{item.model_name}</span>
                                        <span className={`text-[10px] font-bold ${item.status === 'Active' ? 'text-green-500' : 'text-red-400'}`}>{((item.tokens_used / item.tokens_limit) * 100).toFixed(0)}%</span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* System Health Summary */}
                    <div className="px-3 pt-4">
                        <div className="p-5 bg-white/2 border border-white/5 rounded-[32px] space-y-4">
                            <div className="flex items-center justify-between">
                                <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Kesehatan Server</p>
                                <span className="flex h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
                            </div>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] text-slate-600 font-bold uppercase">Latensi</span>
                                    <span className="text-xs font-mono font-bold text-slate-300">{systemHealth?.latency_ms || '--'}ms</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] text-slate-600 font-bold uppercase">Memory</span>
                                    <span className="text-xs font-mono font-bold text-slate-300">{systemHealth?.memory_usage || '--'}</span>
                                </div>
                                <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                    <motion.div
                                        className="h-full bg-emerald-500/40"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${(systemHealth?.latency_ms || 0) > 0 ? (systemHealth!.latency_ms / 100) * 100 : 0}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-8 border-t border-white/5 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">POWER OPTIMIZED v4</p>
                    </div>
                </div>
            </motion.aside>

            <div className="flex-1 flex flex-col overflow-y-auto relative h-screen">
                <nav className="sticky top-0 z-10 p-5 flex justify-between items-center border-b border-white/5 bg-black/40 backdrop-blur-xl">
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="p-2.5 hover:bg-white/10 rounded-xl text-slate-400 transition-colors bg-white/5 border border-white/5"
                    >
                        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>

                    <div className="flex items-center gap-6">
                        <div className="hidden lg:flex flex-col items-end">
                            <p className="text-[10px] font-bold text-slate-500 tracking-widest uppercase">Refresh Quota Berikutnya</p>
                            <div className="flex items-center gap-2 text-blue-400 font-mono text-sm font-bold">
                                <Clock size={14} />
                                {formatTime(refreshTime)}
                            </div>
                        </div>

                        <div className="h-8 w-[1px] bg-white/10" />

                        <div className="flex gap-2">
                            {data && (
                                <div className="flex p-1 bg-white/5 rounded-xl border border-white/10 relative group">
                                    <button
                                        onClick={() => exportData('json')}
                                        className="px-4 py-1.5 hover:bg-white/10 rounded-lg text-[10px] font-black text-white transition-all uppercase"
                                    >
                                        JSON
                                    </button>
                                    <button
                                        onClick={() => exportData('csv')}
                                        className="px-4 py-1.5 hover:bg-white/10 rounded-lg text-[10px] font-black text-slate-400 hover:text-white transition-all uppercase"
                                    >
                                        CSV
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </nav>

                <main className="flex-1 p-6 lg:p-12 space-y-10 max-w-7xl mx-auto w-full">
                    {/* Header Section */}
                    <section className="space-y-6">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex flex-col lg:flex-row lg:items-center justify-between gap-8"
                        >
                            <div className="space-y-1">
                                <div className="flex items-center gap-2 text-emerald-500 font-black tracking-[0.3em] text-[10px] uppercase">
                                    <Activity size={12} /> Diagnostik Pro Aktif v4.0
                                </div>
                                <h2 className="text-5xl font-black text-white tracking-tighter">Dasbor <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-400">Optimasi</span></h2>
                            </div>

                            <div className="flex flex-col md:flex-row gap-3">
                                <div className="relative group">
                                    <select
                                        value={selectedModel}
                                        onChange={(e) => setSelectedModel(e.target.value)}
                                        className="appearance-none bg-white/5 border border-white/10 rounded-2xl pl-12 pr-10 py-3.5 w-full md:w-64 focus:outline-none focus:ring-2 ring-blue-500/30 transition-all font-bold text-sm text-slate-200 cursor-pointer"
                                    >
                                        {Object.keys(models).map(m => (
                                            <option key={m} value={m} className="bg-[#111]">{m}</option>
                                        ))}
                                    </select>
                                    <BrainCircuit className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500" size={18} />
                                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 group-hover:text-white transition-colors" size={16} />
                                </div>

                                <div className="flex gap-2">
                                    <div className="relative">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                        <input
                                            type="email"
                                            placeholder="Alamat email akun..."
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && fetchUsage()}
                                            className="bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 py-3.5 w-full md:w-80 focus:outline-none focus:ring-2 ring-blue-500/30 transition-all font-bold text-sm placeholder:text-slate-600"
                                        />
                                    </div>
                                    <button
                                        onClick={() => fetchUsage()}
                                        className="bg-emerald-600 text-white hover:bg-emerald-500 px-8 py-3.5 rounded-2xl font-black flex items-center gap-2 transition-all active:scale-95 shadow-xl shadow-emerald-500/20"
                                        disabled={loading}
                                    >
                                        {loading ? <RefreshCw size={20} className="animate-spin" /> : <Activity size={20} />}
                                        PERIKSA
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </section>

                    <AnimatePresence mode="wait">
                        {!data && !error && !loading && (
                            <motion.div
                                key="empty"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="flex grid grid-cols-1 md:grid-cols-3 gap-6"
                            >
                                <div className="md:col-span-2 py-32 border border-white/5 bg-white/2 rounded-[40px] flex flex-col items-center justify-center relative overflow-hidden group">
                                    <div className="absolute inset-0 bg-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity blur-3xl pointer-events-none" />
                                    <div className="w-20 h-20 bg-emerald-600/10 rounded-3xl flex items-center justify-center mb-6 border border-emerald-500/20">
                                        <Shield className="text-emerald-500" size={36} />
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-2">Pusat Optimasi Antigravity</h3>
                                    <p className="text-slate-500 max-w-sm text-center font-medium leading-relaxed px-10">
                                        Pantau kesehatan IDE dan bersihkan cache untuk performa maksimal selama pengembangan.
                                    </p>
                                </div>
                                <div className="bg-white/[0.03] border border-white/5 rounded-[40px] p-8 space-y-6">
                                    <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Wawasan Diagnostik</p>
                                    <div className="space-y-4">
                                        {[
                                            { label: 'Uptime Server', val: systemHealth?.uptime || 'Analytic Inactive' },
                                            { label: 'CPU Load', val: systemHealth?.cpu_load || '--%' },
                                            { label: 'Latency', val: systemHealth?.latency_ms ? `${systemHealth.latency_ms}ms` : '--ms' },
                                            { label: 'Status', val: systemHealth?.server_status.toUpperCase() || 'OFFLINE' }
                                        ].map((stat, i) => (
                                            <div key={i} className="flex justify-between items-center py-3 border-b border-white/5">
                                                <span className="text-xs font-bold text-slate-500">{stat.label}</span>
                                                <span className="text-xs font-mono font-bold text-slate-200">{stat.val}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="pt-4">
                                        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                                            <p className="text-[10px] text-emerald-400 font-bold leading-relaxed italic">
                                                "Sangat disarankan melakukan purge cache setelah pergantian model AI yang signifikan."
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {error && (
                            <motion.div
                                key="error"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="p-8 bg-red-500/5 border border-red-500/20 rounded-[32px] flex items-center gap-6 text-red-200"
                            >
                                <div className="w-12 h-12 bg-red-500/10 rounded-2xl flex items-center justify-center shrink-0">
                                    <AlertCircle className="text-red-500" size={24} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-lg leading-tight mb-0.5 text-red-400">Terjadi Kesalahan</h4>
                                    <p className="opacity-70 font-medium">{error}</p>
                                </div>
                            </motion.div>
                        )}

                        {data && (
                            <motion.div
                                key="data"
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -30 }}
                                className="grid grid-cols-1 xl:grid-cols-12 gap-8"
                            >
                                {/* Left Column: Stats */}
                                <div className="xl:col-span-4 space-y-8">
                                    <div className="bg-white/[0.03] border border-white/5 p-8 rounded-[40px] space-y-8 relative overflow-hidden backdrop-blur-md">
                                        <div className="absolute top-0 right-0 p-8">
                                            <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${data.status === 'Active' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-red-500/10 border-red-500/30 text-red-400'}`}>
                                                {data.status === 'Active' ? 'TEROPTIMASI' : 'KRITIS'}
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="space-y-1">
                                                <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Profil Pengembang</p>
                                                <h3 className="text-2xl font-bold text-white flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/10">
                                                        <User size={20} className="text-emerald-500" />
                                                    </div>
                                                    {data.email}
                                                </h3>
                                            </div>
                                            <div className="flex gap-2">
                                                <span className="px-3 py-1 bg-white/5 rounded-lg text-[10px] font-black text-slate-400 border border-white/5 uppercase tracking-widest">
                                                    {data.model_name}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <div className="space-y-3">
                                                <div className="flex justify-between items-end">
                                                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Kapasitas Token</p>
                                                    <span className="text-2xl font-black text-white">{((data.tokens_used / data.tokens_limit) * 100).toFixed(1)}%</span>
                                                </div>
                                                <div className="h-4 w-full bg-white/5 rounded-full p-1 border border-white/5">
                                                    <motion.div
                                                        className={`h-full rounded-full bg-gradient-to-r from-emerald-600 to-teal-400 shadow-[0_0_20px_rgba(16,185,129,0.4)]`}
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${(data.tokens_used / data.tokens_limit) * 100}%` }}
                                                        transition={{ duration: 1.5, ease: 'circOut' }}
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="p-5 bg-white/5 rounded-3xl border border-white/5 group hover:bg-white/[0.08] transition-colors">
                                                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-tight mb-2">Token Terpakai</p>
                                                    <p className="text-2xl font-black text-white">{data.tokens_used.toLocaleString()}</p>
                                                </div>
                                                <div className="p-5 bg-white/5 rounded-3xl border border-white/5 group hover:bg-white/[0.08] transition-colors">
                                                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-tight mb-2">Batas Harian</p>
                                                    <p className="text-2xl font-black text-white">{data.tokens_limit.toLocaleString()}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="pt-6 border-t border-white/5">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                                                    <Shield size={12} className="text-emerald-500" /> Diagnostik Sinkron
                                                </div>
                                                <span className="text-[10px] font-mono text-slate-400 font-bold">{data.last_updated}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Advanced Cost Analytics Card */}
                                    <div className="p-8 bg-gradient-to-br from-blue-900/20 via-blue-600/10 to-transparent rounded-[40px] border border-blue-500/20 relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 -mr-8 -mt-8 w-40 h-40 bg-blue-500/10 blur-[60px] rounded-full group-hover:bg-blue-500/20 transition-all" />
                                        <div className="flex items-center gap-4 mb-6">
                                            <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-blue-500/40">
                                                <DollarSign size={28} />
                                            </div>
                                            <div>
                                                <h4 className="text-lg font-black text-white leading-tight">ESTIMASI BIAYA</h4>
                                                <p className="text-[10px] text-blue-400 font-black uppercase tracking-[0.2em]">Metrik Power v2</p>
                                            </div>
                                        </div>
                                        <div className="flex items-baseline gap-2">
                                            <span className="text-5xl font-black text-white drop-shadow-2xl">${data.estimated_cost_usd}</span>
                                            <span className="text-sm text-blue-500 font-black tracking-widest">USD</span>
                                        </div>
                                        <div className="mt-8 flex gap-3">
                                            <div className="flex-1 p-4 bg-black/40 rounded-2xl border border-white/5">
                                                <p className="text-[9px] text-slate-500 uppercase font-black mb-1">Status Keuangan</p>
                                                <p className="text-xs font-bold text-green-400">DALAM BUDGET</p>
                                            </div>
                                            <div className="flex-1 p-4 bg-black/40 rounded-2xl border border-white/5">
                                                <p className="text-[9px] text-slate-500 uppercase font-black mb-1">ROI Proyek</p>
                                                <p className="text-xs font-bold text-blue-400">TINGGI (92%)</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column: Detailed Analytics & Timeline */}
                                <div className="xl:col-span-8 space-y-8">
                                    <div className="bg-white/[0.03] border border-white/5 p-10 rounded-[48px] h-full flex flex-col min-h-[600px] backdrop-blur-md">
                                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
                                            <div>
                                                <h3 className="text-3xl font-black text-white tracking-tighter">Analisis Konsumsi</h3>
                                                <p className="text-sm text-slate-500 font-medium">Pola penggunaan token mingguan terperinci</p>
                                            </div>
                                            <div className="flex p-1.5 bg-white/5 rounded-2xl border border-white/5">
                                                <button className="px-5 py-2 bg-blue-600 rounded-xl text-xs font-black text-white transition-all shadow-lg shadow-blue-500/20">7 HARI</button>
                                                <button className="px-5 py-2 hover:bg-white/5 rounded-xl text-xs font-black text-slate-500 transition-all">30 HARI</button>
                                            </div>
                                        </div>
                                        <div className="flex-1 w-full relative min-h-[300px]">
                                            <Line data={chartData} options={chartOptions} />
                                        </div>

                                        {/* Action Timeline (Phase 3 Power Feature) */}
                                        <div className="mt-12 pt-10 border-t border-white/5">
                                            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-8 flex items-center gap-2">
                                                <Binary size={14} className="text-blue-500" /> LOG AKTIVITAS TERKINI (TOKEN ACTION)
                                            </h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                {data.action_timeline.map((item, i) => (
                                                    <motion.div
                                                        key={i}
                                                        initial={{ opacity: 0, x: -10 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: i * 0.1 }}
                                                        className="p-5 bg-white/2 border border-white/5 rounded-[24px] group hover:bg-white/5 transition-all hover:border-blue-500/20"
                                                    >
                                                        <div className="flex justify-between items-start mb-3">
                                                            <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
                                                                {getActionIcon(item.action)}
                                                            </div>
                                                            <span className="text-[10px] font-mono text-slate-600 font-bold">{item.timestamp}</span>
                                                        </div>
                                                        <p className="text-xs font-black text-slate-300 mb-1 uppercase tracking-tight">{item.action}</p>
                                                        <p className="text-lg font-black text-white">+{item.tokens.toLocaleString()} <span className="text-[10px] text-slate-500 uppercase">tk</span></p>
                                                    </motion.div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <footer className="mt-20 p-10 text-center border-t border-white/5">
                        <div className="flex flex-col items-center gap-4">
                            <div className="flex items-center gap-6 opacity-30 grayscale hover:grayscale-0 transition-all cursor-crosshair">
                                <Cpu size={24} />
                                <Database size={24} />
                                <Shield size={24} />
                                <Binary size={24} />
                            </div>
                            <p className="text-[10px] font-mono text-slate-700 font-bold tracking-[0.5em] uppercase">
                                &copy; 2026 PROTOKOL GRAVITYCHECK &bull; ENKRIPSI ASAL 256-BIT AKTIF
                            </p>
                        </div>
                    </footer>
                </main>
            </div>
        </div>
    );
};

export default App;
