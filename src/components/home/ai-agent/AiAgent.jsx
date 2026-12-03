import React, { useState, useRef, useEffect, useId, useMemo } from 'react';
import { X, Send, Bot, User, ArrowRight, ExternalLink } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import santaHatImg from '../../../assets/images/santa-hat.png';
import {
    getCachedSeason,
    normalizeSeason,
    SEASON_STORAGE_KEY,
    menuLandingAPI,
    onMenuHierarchyChange,
    request,
} from '../../../api';
import {
    QUICK_SUGGESTIONS,
    buildDynamicMenuItems,
    buildEntityItems,
    isExternalUrl,
    resolveAiResponse,
} from './aiNavigationHelper';

const unwrapList = (payload) => {
    const data = payload && typeof payload === 'object' && 'data' in payload ? payload.data : payload;
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.content)) return data.content;
    return [];
};

function RobotIcon({ showSantaHat = false }) {
    const rawId = useId();
    const uid = rawId.replace(/:/g, '');
    const bodyGradId = `bodyGrad-${uid}`;
    const faceGradId = `faceGrad-${uid}`;

    return (
        <svg
            width="65"
            height="65"
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="drop-shadow-lg overflow-visible"
        >
            <defs>
                <linearGradient id={bodyGradId} x1="50" y1="0" x2="50" y2="100" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#ffffff" />
                    <stop offset="1" stopColor="#e2e8f0" />
                </linearGradient>
                <linearGradient id={faceGradId} x1="50" y1="20" x2="50" y2="80" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#1e293b" />
                    <stop offset="1" stopColor="#020617" />
                </linearGradient>
                <style>
                    {`
            @keyframes blink-eyes {
              0%, 92%, 98%, 100% { transform: scaleY(1); }
              95% { transform: scaleY(0.1); }
            }
            .eyes-animate {
              animation: blink-eyes 4s infinite;
              transform-origin: center;
              transform-box: fill-box;
            }
            @keyframes float-robot {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(-6px); }
            }
            .robot-float {
              animation: float-robot 3s ease-in-out infinite;
            }
          `}
                </style>
            </defs>

            <g className="robot-float">
                {/* Ears */}
                <rect x="5" y="35" width="20" height="30" rx="8" fill="#94a3b8" />
                <rect x="75" y="35" width="20" height="30" rx="8" fill="#94a3b8" />

                {/* Head */}
                <rect x="12" y="15" width="76" height="65" rx="32" fill={`url(#${bodyGradId})`} filter="drop-shadow(0 8px 10px rgba(0,0,0,0.15))" />

                {/* Face */}
                <rect x="20" y="24" width="60" height="46" rx="20" fill={`url(#${faceGradId})`} />

                <g className="eyes-animate">
                    <path d="M 32 42 Q 37 32 42 42" stroke="#4ade80" strokeWidth="6" strokeLinecap="round" fill="none" style={{ filter: 'drop-shadow(0 0 6px rgba(74,222,128,0.8))' }} />
                    <path d="M 58 42 Q 63 32 68 42" stroke="#4ade80" strokeWidth="6" strokeLinecap="round" fill="none" style={{ filter: 'drop-shadow(0 0 6px rgba(74,222,128,0.8))' }} />
                </g>

                <path d="M 45 55 Q 50 62 55 55" stroke="#4ade80" strokeWidth="4" strokeLinecap="round" fill="none" style={{ filter: 'drop-shadow(0 0 4px rgba(74,222,128,0.8))' }} />

                {/* Winter Santa Hat */}
                {showSantaHat && (
                    <image
                        href={santaHatImg}
                        x="13"
                        y="-27"
                        width="92"
                        height="68.5"
                        preserveAspectRatio="xMidYMid meet"
                        transform="rotate(4 59 7.25)"
                        style={{
                            filter: 'drop-shadow(0 3px 4px rgba(0, 0, 0, 0.25))',
                            pointerEvents: 'none',
                        }}
                    />
                )}
            </g>
        </svg>
    );
}

export default function AiAgent() {
    const navigate = useNavigate();
    const location = useLocation();
    const { i18n } = useTranslation();
    const currentLang = (i18n.language || 'uz').split('-')[0].toLowerCase();

    const [activeSeason, setActiveSeason] = useState(() => getCachedSeason());
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            id: 1,
            text: "Assalomu alaykum! \n\nMen Urganç davlat pedagogika instituti saytining sun'iy intellekt yordamçisiman. \n\nSizga qanday yordam bera olaman?",
            isBot: true,
        },
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [dynamicMenus, setDynamicMenus] = useState([]);
    const [entities, setEntities] = useState({ centers: [], faculties: [], departments: [] });

    const messagesEndRef = useRef(null);
    const replyTimerRef = useRef(null);
    const entitiesLoadedLangRef = useRef(null);

    useEffect(() => {
        const handleSeasonChange = (event) => {
            if (event?.detail && 'season' in event.detail) {
                setActiveSeason(normalizeSeason(event.detail.season));
            } else {
                setActiveSeason(getCachedSeason());
            }
        };

        const handleStorageChange = (event) => {
            if (!event.key || event.key === SEASON_STORAGE_KEY) {
                setActiveSeason(getCachedSeason());
            }
        };

        window.addEventListener('season-change', handleSeasonChange);
        window.addEventListener('storage', handleStorageChange);

        return () => {
            window.removeEventListener('season-change', handleSeasonChange);
            window.removeEventListener('storage', handleStorageChange);
            if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
        };
    }, []);

    // Load dynamic navbar menu hierarchy (uses in-memory cache from menuLandingAPI)
    useEffect(() => {
        if (!isOpen) return;
        let isMounted = true;

        const loadMenus = async (forceRefresh = false) => {
            try {
                const tree = await menuLandingAPI.getMenuHierarchy(currentLang, { forceRefresh });
                if (isMounted) {
                    setDynamicMenus(Array.isArray(tree) ? tree : []);
                }
            } catch {
                // Keep static navigation catalog working even if menu API is unreachable
            }
        };

        loadMenus(false);
        const unsubscribe = onMenuHierarchyChange(() => loadMenus(true));

        return () => {
            isMounted = false;
            unsubscribe();
        };
    }, [isOpen, currentLang]);

    // Silently load centers, faculties, and departments once chat opens (no global loader flash)
    useEffect(() => {
        if (!isOpen) return;
        if (entitiesLoadedLangRef.current === currentLang) return;

        let isMounted = true;
        const loadEntities = async () => {
            const opts = { skipAuth: true, skipLoading: true };
            const [centersRes, facultiesRes, departmentsRes] = await Promise.allSettled([
                request(`/api/landing/centers?page=0&size=50&lang=${currentLang}`, opts),
                request(`/api/landing/faculties?page=0&size=50&lang=${currentLang}`, opts),
                request(`/api/landing/departments?page=0&size=50&lang=${currentLang}`, opts),
            ]);

            if (!isMounted) return;
            entitiesLoadedLangRef.current = currentLang;
            setEntities({
                centers: centersRes.status === 'fulfilled' ? unwrapList(centersRes.value) : [],
                faculties: facultiesRes.status === 'fulfilled' ? unwrapList(facultiesRes.value) : [],
                departments: departmentsRes.status === 'fulfilled' ? unwrapList(departmentsRes.value) : [],
            });
        };

        loadEntities();
        return () => {
            isMounted = false;
        };
    }, [isOpen, currentLang]);

    const dynamicMenuItems = useMemo(
        () => buildDynamicMenuItems(dynamicMenus, currentLang),
        [dynamicMenus, currentLang]
    );

    const entityItems = useMemo(
        () => buildEntityItems(entities, currentLang),
        [entities, currentLang]
    );

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    // Hide the AI agent on dashboard or admin pages
    if (location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/admin')) {
        return null;
    }

    const isWinter = activeSeason === 'qish';

    const sendQuery = (rawText) => {
        const trimmed = String(rawText || '').trim();
        if (!trimmed || isTyping) return;

        const newUserMessage = { id: Date.now(), text: trimmed, isBot: false };
        setMessages((prev) => [...prev, newUserMessage]);
        setInputValue('');
        setIsTyping(true);

        if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
        replyTimerRef.current = setTimeout(() => {
            const { text, actions } = resolveAiResponse(trimmed, {
                dynamicMenuItems,
                entityItems,
            });

            setMessages((prev) => [
                ...prev,
                {
                    id: Date.now() + 1,
                    text,
                    actions: Array.isArray(actions) ? actions : [],
                    isBot: true,
                },
            ]);
            setIsTyping(false);
        }, 550);
    };

    const handleSendMessage = (e) => {
        e.preventDefault();
        sendQuery(inputValue);
    };

    return (
        <div className="fixed bottom-6 right-6 z-50">
            {/* Chat Window */}
            <div
                className={`absolute bottom-24 right-0 transition-all duration-300 ease-in-out origin-bottom-right ${isOpen ? 'scale-100 opacity-100 pointer-events-auto' : 'scale-90 opacity-0 pointer-events-none'
                    }`}
            >
                <div className="bg-white/95 backdrop-blur-xl w-[320px] sm:w-[380px] rounded-3xl shadow-2xl border border-gray-200/60 flex flex-col overflow-hidden h-[500px] max-h-[70vh]">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 pb-5 flex justify-between items-center text-white shadow-sm relative overflow-hidden shrink-0">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-10 -mt-10 blur-xl"></div>
                        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white opacity-10 rounded-full -ml-8 -mb-8 blur-lg"></div>

                        <div className="flex items-center gap-3 relative z-10">
                            <div className="bg-white/20 p-2 rounded-full backdrop-blur-md border border-white/20 shadow-inner">
                                <RobotIcon showSantaHat={isWinter} />
                            </div>
                            <div>
                                <h3 className="font-semibold text-[15px] tracking-wide">UrSPI AI Agent</h3>
                                <p className="text-[11px] text-blue-100 flex items-center gap-1.5 opacity-90 mt-0.5">
                                    <span className="relative flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                    </span>
                                    Onlayn yordamçi
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="text-white/80 hover:text-white hover:bg-white/10 p-2 rounded-full transition-colors relative z-10 active:scale-95"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 p-5 overflow-y-auto bg-slate-50/50 scroll-smooth flex flex-col gap-5">
                        {messages.map((msg) => {
                            const actionList = Array.isArray(msg.actions)
                                ? msg.actions
                                : msg.action
                                    ? [msg.action]
                                    : [];

                            return (
                                <div
                                    key={msg.id}
                                    className={`flex gap-3 max-w-[90%] ${msg.isBot ? 'self-start' : 'self-end flex-row-reverse'}`}
                                >
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-md ${msg.isBot
                                        ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white'
                                        : 'bg-white text-blue-600 border border-gray-100'
                                        }`}>
                                        {msg.isBot ? <Bot size={16} /> : <User size={16} />}
                                    </div>
                                    <div
                                        className={`p-3.5 rounded-2xl text-[14px] shadow-sm leading-relaxed whitespace-pre-wrap flex flex-col gap-2 ${msg.isBot
                                            ? 'bg-white text-gray-700 rounded-tl-sm border border-gray-100 shadow-sm'
                                            : 'bg-blue-600 text-white rounded-tr-sm shadow-md'
                                            }`}
                                        style={{ wordBreak: 'break-word' }}
                                    >
                                        <span>{msg.text}</span>
                                        {actionList.length > 0 && (
                                            <div className="mt-1 flex flex-col gap-1.5">
                                                {actionList.map((act, idx) => {
                                                    const external = isExternalUrl(act.url);
                                                    const isHttp = /^https?:\/\//i.test(String(act.url || '').trim());

                                                    if (external) {
                                                        return (
                                                            <a
                                                                key={`${act.url}-${idx}`}
                                                                href={act.url}
                                                                target={isHttp ? '_blank' : undefined}
                                                                rel={isHttp ? 'noopener noreferrer' : undefined}
                                                                className="inline-flex items-center justify-between gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 active:scale-[0.98] text-[13px] font-semibold py-2 px-3.5 rounded-xl transition-all duration-200 border border-blue-200/80 shadow-sm"
                                                            >
                                                                <span className="text-left">{act.label}</span>
                                                                <ExternalLink size={14} className="shrink-0 opacity-80" />
                                                            </a>
                                                        );
                                                    }

                                                    return (
                                                        <button
                                                            key={`${act.url}-${idx}`}
                                                            type="button"
                                                            onClick={() => {
                                                                navigate(act.url);
                                                                setIsOpen(false);
                                                            }}
                                                            className="inline-flex items-center justify-between gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 active:scale-[0.98] text-[13px] font-semibold py-2 px-3.5 rounded-xl transition-all duration-200 border border-blue-200/80 shadow-sm text-left"
                                                        >
                                                            <span>{act.label}</span>
                                                            <ArrowRight size={14} className="shrink-0 opacity-80" />
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}

                        {/* Quick Section Suggestions on initial state */}
                        {messages.length === 1 && !isTyping && (
                            <div className="flex flex-wrap gap-1.5 pl-11">
                                {QUICK_SUGGESTIONS.map((item) => (
                                    <button
                                        key={item.label}
                                        type="button"
                                        onClick={() => sendQuery(item.query)}
                                        className="text-[12px] font-medium bg-white hover:bg-blue-50 text-blue-700 border border-blue-200/80 hover:border-blue-300 px-3 py-1.5 rounded-full transition-colors shadow-sm"
                                    >
                                        {item.label}
                                    </button>
                                ))}
                            </div>
                        )}

                        {isTyping && (
                            <div className="flex gap-3 max-w-[85%] self-start animate-pulse">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                                    <Bot size={16} />
                                </div>
                                <div className="bg-white text-gray-800 p-3.5 rounded-2xl rounded-tl-sm border border-gray-100 shadow-sm flex items-center gap-2">
                                    <div className="flex space-x-1">
                                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} className="h-1" />
                    </div>

                    {/* Input Area */}
                    <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-gray-100 flex items-center gap-3 shrink-0">
                        <input
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder="Savolingizni yozing..."
                            className="flex-1 bg-slate-100/80 border-transparent focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200/50 text-[14px] rounded-full px-5 py-3 outline-none transition-all duration-200 placeholder:text-gray-400"
                        />
                        <button
                            type="submit"
                            disabled={!inputValue.trim() || isTyping}
                            className="bg-blue-600 hover:bg-blue-700 active:scale-95 disabled:bg-blue-300 disabled:active:scale-100 disabled:cursor-not-allowed text-white w-11 h-11 flex items-center justify-center rounded-full shadow-lg shadow-blue-500/30 transition-all duration-200 shrink-0"
                        >
                            <Send size={18} className="ml-1" />
                        </button>
                    </form>
                </div>
            </div>

            {/* Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-20 h-20 flex items-center justify-center hover:scale-105 active:scale-95 transition-all duration-300 relative focus:outline-none rounded-full ${!isOpen ? 'bg-blue-100/50 backdrop-blur-sm border border-white/50 shadow-[0_8px_32px_rgba(37,99,235,0.2)]' : ''
                    }`}
            >
                {isOpen ? (
                    <div className="w-14 h-14 bg-red-500 rounded-full flex items-center justify-center shadow-lg text-white">
                        <X size={28} />
                    </div>
                ) : (
                    <RobotIcon showSantaHat={isWinter} />
                )}
            </button>
        </div>
    );
}
