import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { FaRegCalendarAlt } from 'react-icons/fa';
import { Commet } from 'react-loading-indicators';
import urspiImage from '../../assets/images/urspi_new.png';
import { newsAPI, getFileUrl, localizedField, formatNewsDate, formatAuthor, newsDateIso } from '../../api';

const ITEMS_PER_PAGE = 12;

const getPaginationItems = (current, total) => {
    if (total <= 5) {
        return Array.from({ length: total }, (_, i) => i + 1);
    }
    if (current <= 2) {
        return [1, 2, 3, 'ellipsis-end', total];
    }
    if (current === 3) {
        return total === 6
            ? [1, 2, 3, 4, 5, 6]
            : [1, 2, 3, 4, 'ellipsis-end', total];
    }
    if (current >= total - 1) {
        return [1, 'ellipsis-start', total - 2, total - 1, total];
    }
    if (current === total - 2) {
        return total === 6
            ? [1, 2, 3, 4, 5, 6]
            : [1, 'ellipsis-start', total - 3, total - 2, total - 1, total];
    }
    return [1, 'ellipsis-start', current - 1, current, current + 1, 'ellipsis-end', total];
};

export default function NewsPage() {
    const { t, i18n } = useTranslation();
    const [searchParams, setSearchParams] = useSearchParams();
    const rawPageParam = Number.parseInt(searchParams.get('page') || '1', 10);
    const currentPage = Number.isNaN(rawPageParam) || rawPageParam < 1 ? 1 : rawPageParam;

    const [newsList, setNewsList] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);

    const handlePageChange = (page) => {
        if (page < 1 || page > totalPages || page === currentPage) return;
        setSearchParams(page === 1 ? {} : { page: String(page) });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    useEffect(() => {
        let isMounted = true;
        const fetchNews = async () => {
            setLoading(true);
            let rawData = [];
            let resolvedTotalPages = 1;
            const lang = i18n.language || 'uz';

            try {
                const landingRes = await newsAPI.getLanding(currentPage - 1, ITEMS_PER_PAGE, lang);
                const pageContainer =
                    landingRes?.data && !Array.isArray(landingRes.data) && typeof landingRes.data === 'object'
                        ? landingRes.data
                        : landingRes;
                const meta =
                    pageContainer?.page && typeof pageContainer.page === 'object'
                        ? pageContainer.page
                        : pageContainer;

                const content = Array.isArray(pageContainer?.content)
                    ? pageContainer.content
                    : Array.isArray(pageContainer?.items)
                        ? pageContainer.items
                        : Array.isArray(landingRes?.data)
                            ? landingRes.data
                            : Array.isArray(landingRes)
                                ? landingRes
                                : [];

                const parsedTotalPages = meta?.totalPages !== undefined && meta?.totalPages !== null ? Number(meta.totalPages) : NaN;
                const parsedTotalElements = meta?.totalElements !== undefined && meta?.totalElements !== null ? Number(meta.totalElements) : NaN;
                const hasServerPagination = !Number.isNaN(parsedTotalPages) || !Number.isNaN(parsedTotalElements);
                const computedServerPages = !Number.isNaN(parsedTotalPages)
                    ? parsedTotalPages
                    : Math.ceil(parsedTotalElements / ITEMS_PER_PAGE);

                if (hasServerPagination && !(content.length > ITEMS_PER_PAGE && computedServerPages <= 1)) {
                    rawData = content;
                    resolvedTotalPages = Math.max(1, computedServerPages);
                } else {
                    const sorted = [...content].sort((a, b) => {
                        const dateDiff = newsDateIso(b).localeCompare(newsDateIso(a));
                        if (dateDiff !== 0) return dateDiff;
                        return (Number(b.id) || 0) - (Number(a.id) || 0);
                    });
                    resolvedTotalPages = Math.max(1, Math.ceil(sorted.length / ITEMS_PER_PAGE));
                    const safePage = Math.min(currentPage, resolvedTotalPages);
                    rawData = sorted.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);
                }
            } catch (err) {
                console.warn('Failed to load landing news from API:', err.message);
                try {
                    const res = await newsAPI.getAll(lang);
                    const allItems = Array.isArray(res) ? res : (res?.data || res?.content || []);
                    const sorted = [...allItems].sort((a, b) => {
                        const dateDiff = newsDateIso(b).localeCompare(newsDateIso(a));
                        if (dateDiff !== 0) return dateDiff;
                        return (Number(b.id) || 0) - (Number(a.id) || 0);
                    });
                    resolvedTotalPages = Math.max(1, Math.ceil(sorted.length / ITEMS_PER_PAGE));
                    const safePage = Math.min(currentPage, resolvedTotalPages);
                    rawData = sorted.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);
                } catch (e) {
                    console.warn('Failed to load news fallback from API:', e.message);
                }
            }

            if (isMounted) {
                if (currentPage > resolvedTotalPages) {
                    setSearchParams(resolvedTotalPages === 1 ? {} : { page: String(resolvedTotalPages) }, { replace: true });
                    return;
                }

                const formatted = rawData.map((item, index) => {
                    const title = localizedField(item, 'title', lang, "Yangilik");
                    const content = localizedField(item, 'content', lang, "");
                    const dateStr = formatNewsDate(item);
                    return {
                        id: item.id || index + 1,
                        title,
                        content,
                        author: item.author || '',
                        date: dateStr,
                        views: item.views || item.viewCount || 0,
                        image: getFileUrl(item.mainImageLink || item.mainImage || item.image) || urspiImage
                    };
                });
                setNewsList(formatted);
                setTotalPages(resolvedTotalPages);
                setLoading(false);
            }
        };

        fetchNews();
        return () => { isMounted = false; };
    }, [i18n.language, currentPage, setSearchParams]);

    const paginationItems = getPaginationItems(currentPage, totalPages);

    return (
        <main className="flex-1 bg-slate-50">
            {/* Header Banner */}
            <div className="w-full bg-[#0c1f4a] py-6 md:py-8">
                <div className="px-4 sm:px-6 lg:px-8 max-w-[1400px] mx-auto">
                    <nav className="flex text-sm text-white/80" aria-label="Breadcrumb">
                        <ol className="inline-flex items-center space-x-1 md:space-x-3">
                            <li className="inline-flex items-center">
                                <Link to="/" className="hover:text-white transition-colors">
                                    {t('common.home')}
                                </Link>
                            </li>
                            <li>
                                <div className="flex items-center">
                                    <ChevronRight className="w-4 h-4 mx-1" />
                                    <span className="text-white font-medium">{t('common.news')}</span>
                                </div>
                            </li>
                        </ol>
                    </nav>
                </div>
            </div>

            {/* Content */}
            <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-[1400px] mx-auto">
                {loading ? (
                    <div className="flex justify-center py-12">
                        <Commet color="#3151cc" size="large" text="Kuting..." textColor="" />
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {newsList.map((item) => (
                                <Link
                                    to={`/news/${item.id}`}
                                    key={item.id}
                                    className="group relative h-[280px] w-full overflow-hidden rounded-2xl cursor-pointer block"
                                >
                                    <img
                                        src={item.image}
                                        alt={item.title}
                                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                                        onError={(e) => { e.target.onerror = null; e.target.src = urspiImage; }}
                                    />
                                    {/* Gradient Overlay */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#0c1f4a]/90 via-[#0c1f4a]/40 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-90" />

                                    {/* Card Content */}
                                    <div className="absolute inset-x-0 bottom-0 p-5 flex flex-col justify-end">
                                        <h3 className="text-white font-medium text-sm line-clamp-2 mb-3 leading-snug">
                                            {item.title}
                                        </h3>
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center px-2 py-1 rounded bg-white/20 backdrop-blur-sm text-white text-xs">
                                                <FaRegCalendarAlt className="w-3.5 h-3.5 mr-1.5" />
                                                <span>{item.date}</span>
                                            </div>
                                            <span className="text-[11px] font-medium text-white/90 truncate">
                                                {formatAuthor(item.author, t)}
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <nav
                                aria-label="Pagination"
                                className="mt-12 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 select-none"
                            >
                                {currentPage > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => handlePageChange(currentPage - 1)}
                                        aria-label="Previous page"
                                        className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 text-slate-500 hover:text-[#1256c4] transition-colors cursor-pointer"
                                    >
                                        <ChevronLeft className="w-5 h-5" strokeWidth={2.2} />
                                    </button>
                                )}

                                {paginationItems.map((item) => {
                                    if (typeof item === 'string') {
                                        return (
                                            <span
                                                key={item}
                                                aria-hidden="true"
                                                className="inline-flex items-center justify-center min-w-[40px] h-[40px] sm:min-w-[44px] sm:h-[44px] px-3 rounded-[10px] border border-[#c5d0df] bg-[#eef2f7] text-[#0c2d6b] font-medium text-[15px]"
                                            >
                                                ...
                                            </span>
                                        );
                                    }

                                    const isActive = item === currentPage;
                                    return (
                                        <button
                                            key={item}
                                            type="button"
                                            onClick={() => handlePageChange(item)}
                                            aria-current={isActive ? 'page' : undefined}
                                            className={`inline-flex items-center justify-center min-w-[40px] h-[40px] sm:min-w-[44px] sm:h-[44px] px-3 rounded-[10px] font-medium text-[15px] transition-colors cursor-pointer ${
                                                isActive
                                                    ? 'bg-[#1256c4] border border-[#1256c4] text-white'
                                                    : 'bg-[#eef2f7] border border-[#c5d0df] text-[#0c2d6b] hover:border-[#1256c4] hover:text-[#1256c4] hover:bg-blue-50/70'
                                            }`}
                                        >
                                            {item}
                                        </button>
                                    );
                                })}

                                {currentPage < totalPages && (
                                    <button
                                        type="button"
                                        onClick={() => handlePageChange(currentPage + 1)}
                                        aria-label="Next page"
                                        className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 text-slate-500 hover:text-[#1256c4] transition-colors cursor-pointer"
                                    >
                                        <ChevronRight className="w-5 h-5" strokeWidth={2.2} />
                                    </button>
                                )}
                            </nav>
                        )}
                    </>
                )}
            </div>
        </main>
    );
}
