import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { API_URL } from '../../config/env';

// ─── إعدادات عامة ─────────────────────────────────────────
const API_BASE = API_URL;
const PUSHER_KEY = process.env.REACT_APP_PUSHER_APP_KEY;
const PUSHER_CLUSTER = process.env.REACT_APP_PUSHER_APP_CLUSTER || 'mt1';
const POLLING_INTERVAL = 30000; // 30 ثانية

// ─── Singleton Pattern لـ Pusher ──────────────────────────
// يمنع إنشاء عدة اتصالات إذا استُخدم الـ Hook في أكثر من مكون
let globalPusher = null;
let globalChannel = null;
let activeListenersCount = 0;

const getAuthToken = () => localStorage.getItem('token');
const getUserId = () => localStorage.getItem('user_id');

// ─── الـ Hook الرئيسي ─────────────────────────────────────
export const useNotifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isConnected, setIsConnected] = useState(false);
    
    // refs للتحكم في الـ lifecycle
    const abortControllerRef = useRef(null);
    const pollingRef = useRef(null);
    const isMountedRef = useRef(true);
    const retryTimeoutRef = useRef(null);
    const pusherRetryCount = useRef(0);
    const MAX_RETRY = 5;

    // ─── إلغاء طلبات axios السابقة ────────────────────────
    const cancelPreviousRequest = useCallback(() => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        abortControllerRef.current = new AbortController();
        return abortControllerRef.current;
    }, []);

    // ─── جلب الإشعارات ────────────────────────────────────
    const fetchNotifications = useCallback(async (opts = {}) => {
        const { silent = false } = opts;
        const token = getAuthToken();
        
        if (!token) {
            setError('لا يوجد توكن مصادقة');
            return;
        }

        if (!silent) setLoading(true);
        setError(null);

        const controller = cancelPreviousRequest();

        try {
            const res = await axios.get(`${API_BASE}/notifications`, {
                headers: { Authorization: `Bearer ${token}` },
                signal: controller.signal,
            });

            if (!isMountedRef.current) return;

            const notifs = res.data?.notifications?.data 
                || res.data?.notifications 
                || [];
            const count = res.data?.unread_count ?? 0;

            setNotifications(prev => {
                // دمج الإشعارات الجديدة مع القديمة دون تكرار
                const merged = [...notifs];
                const existingIds = new Set(notifs.map(n => n.id));
                
                prev.forEach(old => {
                    if (!existingIds.has(old.id)) merged.push(old);
                });
                
                return merged.sort((a, b) => 
                    new Date(b.created_at) - new Date(a.created_at)
                );
            });

            setUnreadCount(count);
        } catch (err) {
            if (axios.isCancel(err)) return;
            
            if (!isMountedRef.current) return;
            
            console.error('❌ فشل جلب الإشعارات:', err);
            setError(err.response?.data?.message || 'فشل الاتصال بالسيرفر');
            
            // إذا كان الخطأ 401 (انتهاء الصلاحية)، لا نحاول مجدداً
            if (err.response?.status === 401) {
                clearInterval(pollingRef.current);
            }
        } finally {
            if (!silent && isMountedRef.current) setLoading(false);
        }
    }, [cancelPreviousRequest]);

    // ─── صوت الإشعار ───────────────────────────────────────
    const playNotificationSound = useCallback(() => {
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            
            const ctx = new AudioCtx();
            const oscillator = ctx.createOscillator();
            const gainNode = ctx.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(ctx.destination);
            
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(880, ctx.currentTime);
            oscillator.frequency.setValueAtTime(1100, ctx.currentTime + 0.1);
            oscillator.frequency.setValueAtTime(660, ctx.currentTime + 0.2);
            
            gainNode.gain.setValueAtTime(0.2, ctx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
            
            oscillator.start(ctx.currentTime);
            oscillator.stop(ctx.currentTime + 0.4);
            
            // تنظيف بعد الانتهاء
            setTimeout(() => ctx.close(), 500);
        } catch (e) {
            // صامت
        }
    }, []);

    // ─── إشعار المتصفح ─────────────────────────────────────
    const showBrowserNotification = useCallback((title, body, icon) => {
        if (!('Notification' in window)) return;
        if (document.visibilityState === 'visible') return; // لا تُظهر إذا كان التبويب نشطاً

        const send = () => {
            try {
                const notif = new Notification(title, {
                    body,
                    icon: icon || '/images/logo.png',
                    badge: '/images/logo.png',
                    dir: 'rtl',
                    lang: 'ar',
                    vibrate: [200, 100, 200],
                    tag: `bsu-${Date.now()}`,
                    requireInteraction: false,
                });
                
                notif.onclick = () => {
                    window.focus();
                    notif.close();
                };
            } catch (e) {
                console.warn('فشل إظهار إشعار المتصفح:', e);
            }
        };

        if (Notification.permission === 'granted') {
            send();
        } else if (Notification.permission !== 'denied') {
            Notification.requestPermission().then(perm => {
                if (perm === 'granted') send();
            });
        }
    }, []);

    // ─── إضافة إشعار وهمي (للـ Pusher) ─────────────────────
    const addNotification = useCallback((data) => {
        const newNotification = {
            id: data.id || `temp-${Date.now()}`,
            title: data.title || '📢 إشعار جديد',
            body: data.body || data.content || '',
            type: data.type || 'regular',
            reference_id: data.reference_id || null,
            read_at: null,
            created_at: new Date().toISOString(),
            isNew: true, // علامة للإشعار الجديد
        };

        setNotifications(prev => {
            // تجنب التكرار
            if (prev.some(n => n.id === newNotification.id)) return prev;
            return [newNotification, ...prev];
        });
        
        setUnreadCount(prev => prev + 1);
        playNotificationSound();
        
        showBrowserNotification(
            newNotification.title,
            newNotification.body,
            data.user?.avatar ? `/storage/${data.user.avatar}` : '/images/logo.png'
        );
    }, [playNotificationSound, showBrowserNotification]);

    // ─── الاتصال بـ Pusher ─────────────────────────────────
    const connectPusher = useCallback(() => {
        // لا تتصل إذا لم يكن هناك Pusher Key
        if (!PUSHER_KEY) {
            console.warn('⚠️ لم يُعيّن VITE_PUSHER_APP_KEY');
            return;
        }

        const token = getAuthToken();
        const userId = getUserId();

        if (!token || !userId) return;

        // إذا كان هناك اتصال عامل، نكتفي بالاشتراك فيه
        if (globalPusher && globalPusher.connection.state === 'connected') {
            activeListenersCount++;
            setIsConnected(true);
            return;
        }

        // إذا كان هناك محاولة سابقة فاشلة، ننتظر قبل إعادة المحاولة
        if (pusherRetryCount.current >= MAX_RETRY) {
            console.warn('⛔ تجاوز الحد الأقصى لمحاولات Pusher');
            return;
        }

        try {
            // Dynamic import لتقليل الحجم الأولي
            import('pusher-js').then((PusherModule) => {
                const Pusher = PusherModule.default || PusherModule;
                
                const pusher = new Pusher(PUSHER_KEY, {
                    cluster: PUSHER_CLUSTER,
                    encrypted: true,
                    authEndpoint: `${API_BASE.replace(/\/api\/?$/, '')}/broadcasting/auth`,
                    auth: {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            Accept: 'application/json',
                            'X-Requested-With': 'XMLHttpRequest',
                        }
                    },
                    enabledTransports: ['ws', 'wss'],
                    disabledTransports: ['sockjs', 'xhr_polling', 'xhr_streaming'],
                });

                globalPusher = pusher;

                const channelName = `private-App.Models.User.${userId}`;
                const channel = pusher.subscribe(channelName);
                globalChannel = channel;

                channel.bind('pusher:subscription_succeeded', () => {
                    if (!isMountedRef.current) return;
                    console.log('✅ Pusher متصل');
                    setIsConnected(true);
                    pusherRetryCount.current = 0;
                });

                channel.bind('pusher:subscription_error', (err) => {
                    console.error('❌ خطأ اشتراك Pusher:', err);
                    pusherRetryCount.current++;
                    
                    if (pusherRetryCount.current < MAX_RETRY) {
                        const delay = Math.min(1000 * Math.pow(2, pusherRetryCount.current), 30000);
                        retryTimeoutRef.current = setTimeout(() => {
                            if (isMountedRef.current) connectPusher();
                        }, delay);
                    }
                });

                // الأحداث المخصصة
                channel.bind('NewClassroomContent', (data) => {
                    if (!isMountedRef.current) return;
                    addNotification(data);
                });
                
                channel.bind('NewNotification', (data) => {
                    if (!isMountedRef.current) return;
                    addNotification(data);
                });

                pusher.connection.bind('error', (err) => {
                    console.error('Pusher connection error:', err);
                    if (isMountedRef.current) setIsConnected(false);
                });

                pusher.connection.bind('connected', () => {
                    if (isMountedRef.current) setIsConnected(true);
                });

                pusher.connection.bind('disconnected', () => {
                    if (isMountedRef.current) setIsConnected(false);
                });

                activeListenersCount++;
            });
        } catch (err) {
            console.error('❌ فشل تهيئة Pusher:', err);
        }
    }, [addNotification]);

    // ─── قطع الاتصال ───────────────────────────────────────
    const disconnectPusher = useCallback(() => {
        activeListenersCount = Math.max(0, activeListenersCount - 1);
        
        // لا تفصل إذا كان هناك مستمعون آخرون
        if (activeListenersCount > 0) return;
        
        if (retryTimeoutRef.current) {
            clearTimeout(retryTimeoutRef.current);
            retryTimeoutRef.current = null;
        }
        
        if (globalChannel) {
            globalChannel.unbind_all();
            globalChannel = null;
        }
        
        if (globalPusher) {
            globalPusher.disconnect();
            globalPusher = null;
        }
        
        setIsConnected(false);
    }, []);

    // ─── تحديد كمقروء (Optimistic Update) ──────────────────
    const markAsRead = useCallback(async (id) => {
        const token = getAuthToken();
        if (!token) return;

        // تحديث محلي فوري
        setNotifications(prev => 
            prev.map(n => n.id === id ? { ...n, read_at: new Date().toISOString() } : n)
        );
        setUnreadCount(prev => Math.max(0, prev - 1));

        try {
            await axios.put(`${API_BASE}/notifications/${id}/read`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (err) {
            console.error('❌ فشل تحديد الإشعار كمقروء:', err);
            fetchNotifications({ silent: true });
        }
    }, [fetchNotifications]);

    // ─── تحديد الكل كمقروء ─────────────────────────────────
    const markAllAsRead = useCallback(async () => {
        const token = getAuthToken();
        if (!token) return;

        const previousNotifs = [...notifications];
        const previousCount = unreadCount;

        // Optimistic update
        setNotifications(prev => 
            prev.map(n => ({ ...n, read_at: n.read_at || new Date().toISOString() }))
        );
        setUnreadCount(0);

        try {
            await axios.put(`${API_BASE}/notifications/mark-all-read`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (err) {
            console.error('❌ فشل تحديد الكل:', err);
            // Rollback
            setNotifications(previousNotifs);
            setUnreadCount(previousCount);
        }
    }, [notifications, unreadCount]);

    // ─── طلب إذن الإشعارات ─────────────────────────────────
    const requestNotificationPermission = useCallback(async () => {
        if (!('Notification' in window)) return 'unsupported';
        if (Notification.permission === 'granted') return 'granted';
        if (Notification.permission === 'denied') return 'denied';
        
        try {
            const perm = await Notification.requestPermission();
            return perm;
        } catch (e) {
            return 'denied';
        }
    }, []);

    // ─── تسجيل Service Worker ─────────────────────────────
    const registerServiceWorker = useCallback(async () => {
        if (!('serviceWorker' in navigator)) return null;
        try {
            const reg = await navigator.serviceWorker.register('/sw.js', {
                scope: '/',
                updateViaCache: 'imports',
            });
            return reg;
        } catch (err) {
            console.warn('⚠️ فشل تسجيل Service Worker:', err);
            return null;
        }
    }, []);

    // ─── الـ Effect الرئيسي ───────────────────────────────
    useEffect(() => {
        isMountedRef.current = true;
        
        // جلب أولي
        fetchNotifications();
        
        // تسجيل SW وطلب الإذن
        registerServiceWorker();
        requestNotificationPermission();
        
        // الاتصال بـ Pusher
        connectPusher();

        // Polling احتياطي (إذا فشل Pusher)
        pollingRef.current = setInterval(() => {
            fetchNotifications({ silent: true });
        }, POLLING_INTERVAL);

        // تحديث عند العودة للتبويب
        const handleVisibility = () => {
            if (document.visibilityState === 'visible') {
                fetchNotifications({ silent: true });
            }
        };
        document.addEventListener('visibilitychange', handleVisibility);

        return () => {
            isMountedRef.current = false;
            clearInterval(pollingRef.current);
            document.removeEventListener('visibilitychange', handleVisibility);
            cancelPreviousRequest();
            disconnectPusher();
        };
    }, [fetchNotifications, connectPusher, disconnectPusher, cancelPreviousRequest, registerServiceWorker, requestNotificationPermission]);

    return {
        notifications,
        unreadCount,
        loading,
        error,
        isConnected,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        requestNotificationPermission,
    };
};