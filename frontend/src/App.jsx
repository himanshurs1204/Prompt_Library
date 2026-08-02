import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Heart, Pin, Copy, Trash2, Pencil, Plus, Upload, Download, Search, Sparkles, Sun, Moon, GripVertical, X, Check, Filter, Eye } from 'lucide-react';
import { CATEGORIES, CATEGORY_COLORS } from './constants/categories';
import { usePrompts } from './context/PromptContext';

const emptyForm = {
    title: '',
    content: '',
    category: CATEGORIES[0],
    tags: '',
    description: '',
};

const sortOptions = {
    newest: 'Newest',
    oldest: 'Oldest',
    az: 'A→Z',
    za: 'Z→A',
};

const formatDate = (value) => {
    if (!value) return 'No date';
    return new Date(value).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
};

const sortPrompts = (items, sortMode) => {
    const list = [...items];

    list.sort((a, b) => {
        if (Number(b.pinned) !== Number(a.pinned)) {
            return Number(b.pinned) - Number(a.pinned);
        }

        switch (sortMode) {
            case 'oldest':
                return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
            case 'az':
                return (a.title || '').localeCompare(b.title || '');
            case 'za':
                return (b.title || '').localeCompare(a.title || '');
            case 'newest':
            default:
                return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        }
    });

    return list;
};

const PromptCard = memo(function PromptCard({ prompt, onDelete, onEdit, onDuplicate, onFavorite, onPin, onView, onCopy, onDragStart, onDrop, onDragOver, isDragging, canDrag }) {
    const categoryColor = CATEGORY_COLORS[prompt.category] || 'bg-slate-500';

    return (
        <article
            draggable={canDrag}
            onDragStart={(event) => onDragStart(event, prompt._id)}
            onDragOver={onDragOver}
            onDrop={(event) => onDrop(event, prompt._id)}
            className={`group rounded-2xl border border-slate-200 bg-white p-4 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-700 dark:bg-slate-800 ${isDragging ? 'opacity-50' : 'opacity-100'}`}
        >
            <div className="mb-3 flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                    <span className={`mt-1 h-2.5 w-2.5 rounded-full ${categoryColor}`} />
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-600 dark:bg-slate-700 dark:text-slate-200">
                        {prompt.category}
                    </span>
                </div>
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-300">
                    <button onClick={() => onPin(prompt._id)} className={`rounded-full p-1.5 transition ${prompt.pinned ? 'bg-primary/10 text-primary' : 'hover:bg-slate-100 dark:hover:bg-slate-700'}`} aria-label="Pin prompt">
                        <Pin size={16} fill={prompt.pinned ? 'currentColor' : 'none'} />
                    </button>
                    <button onClick={() => onFavorite(prompt._id)} className={`rounded-full p-1.5 transition ${prompt.favorite ? 'bg-rose-100 text-rose-500' : 'hover:bg-slate-100 dark:hover:bg-slate-700'}`} aria-label="Favorite prompt">
                        <Heart size={16} fill={prompt.favorite ? 'currentColor' : 'none'} />
                    </button>
                    <button className="rounded-full p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700" aria-label="Drag prompt">
                        <GripVertical size={16} />
                    </button>
                </div>
            </div>

            <h3 className="mb-2 text-lg font-semibold text-slate-800 dark:text-slate-100">{prompt.title}</h3>
            <p className="mb-3 line-clamp-3 text-sm text-slate-600 dark:text-slate-300">{prompt.description || prompt.content}</p>

            <div className="mb-3 flex flex-wrap gap-2">
                {(prompt.tags || []).slice(0, 3).map((tag) => (
                    <span key={tag} className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-500 dark:bg-slate-700 dark:text-slate-200">
                        #{tag}
                    </span>
                ))}
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-300">
                <span>Updated {formatDate(prompt.updatedAt || prompt.createdAt)}</span>
                <div className="flex items-center gap-1">
                    <button onClick={() => onView(prompt)} className="rounded-full p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700" aria-label="View prompt"><Eye size={15} /></button>
                    <button onClick={() => onCopy(prompt)} className="rounded-full p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700" aria-label="Copy prompt"><Copy size={15} /></button>
                    <button onClick={() => onEdit(prompt)} className="rounded-full p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700" aria-label="Edit prompt"><Pencil size={15} /></button>
                    <button onClick={() => onDelete(prompt._id)} className="rounded-full p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-slate-700" aria-label="Delete prompt"><Trash2 size={15} /></button>
                </div>
            </div>
            <div className="mt-3 flex items-center justify-end">
                <button onClick={() => onDuplicate(prompt)} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-primary hover:text-primary dark:border-slate-600 dark:text-slate-200">Duplicate</button>
            </div>
        </article>
    );
});

const Modal = ({ isOpen, title, onClose, children }) => {
    useEffect(() => {
        if (!isOpen) return;

        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = originalOverflow;
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <div className="w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900">
                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-700">
                    <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">{title}</h2>
                    <button onClick={onClose} className="rounded-full p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"><X size={18} /></button>
                </div>
                <div className="max-h-[calc(90vh-72px)] overflow-y-auto px-6 py-5">
                    {children}
                </div>
            </div>
        </div>
    );
};

const ConfirmDialog = ({ isOpen, message, onCancel, onConfirm }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl dark:bg-slate-900">
                <p className="mb-4 text-base font-medium text-slate-800 dark:text-slate-100">{message}</p>
                <div className="flex justify-end gap-3">
                    <button onClick={onCancel} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">Cancel</button>
                    <button onClick={onConfirm} className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-medium text-white hover:bg-rose-600">Delete</button>
                </div>
            </div>
        </div>
    );
};

const Toast = ({ toast }) => {
    if (!toast) return null;

    return (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-soft dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-3">
                {toast.type === 'success' ? <Check size={16} className="text-emerald-500" /> : <X size={16} className="text-rose-500" />}
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{toast.message}</span>
            </div>
        </div>
    );
};

function App() {
    const { prompts, loading, usingFallback, addPrompt, updatePrompt, removePrompt, toggleFlag, reorder } = usePrompts();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPrompt, setEditingPrompt] = useState(null);
    const [draft, setDraft] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState('');
    const [searchDebounced, setSearchDebounced] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [favoritesOnly, setFavoritesOnly] = useState(false);
    const [sortBy, setSortBy] = useState('newest');
    const [toast, setToast] = useState(null);
    const [draggedId, setDraggedId] = useState(null);
    const [theme, setTheme] = useState(() => localStorage.getItem('ai-prompt-theme') || 'light');
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [previewPrompt, setPreviewPrompt] = useState(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const searchInputRef = useRef(null);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
        localStorage.setItem('ai-prompt-theme', theme);
    }, [theme]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            setSearchDebounced(search);
        }, 250);

        return () => clearTimeout(timeoutId);
    }, [search]);

    useEffect(() => {
        const onKeyDown = (event) => {
            if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
                event.preventDefault();
                searchInputRef.current?.focus();
            }
            if (event.key === 'Escape') {
                setIsModalOpen(false);
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(null), 2200);
        return () => clearTimeout(timer);
    }, [toast]);

    const isFilterActive = Boolean(searchDebounced.trim()) || selectedCategory !== 'All' || favoritesOnly;

    const filteredPrompts = useMemo(() => {
        const query = searchDebounced.trim().toLowerCase();

        const list = prompts.filter((prompt) => {
            const matchesSearch = !query || `${prompt.title} ${prompt.content}`.toLowerCase().includes(query);
            const matchesCategory = selectedCategory === 'All' || prompt.category === selectedCategory;
            const matchesFavorite = !favoritesOnly || prompt.favorite;
            return matchesSearch && matchesCategory && matchesFavorite;
        });

        return sortPrompts(list, sortBy);
    }, [prompts, searchDebounced, selectedCategory, favoritesOnly, sortBy]);

    const stats = useMemo(() => {
        const now = Date.now();
        const last7Days = 7 * 24 * 60 * 60 * 1000;
        return {
            total: prompts.length,
            favorites: prompts.filter((item) => item.favorite).length,
            categories: new Set(prompts.map((item) => item.category)).size,
            recent: prompts.filter((item) => {
                const created = new Date(item.createdAt || item.updatedAt || Date.now()).getTime();
                return now - created <= last7Days;
            }).length,
        };
    }, [prompts]);

    const openCreateModal = () => {
        setEditingPrompt(null);
        setDraft(emptyForm);
        setErrors({});
        setIsModalOpen(true);
    };

    const openEditModal = (prompt) => {
        setEditingPrompt(prompt);
        setDraft({
            title: prompt.title,
            content: prompt.content,
            category: prompt.category,
            tags: (prompt.tags || []).join(', '),
            description: prompt.description || '',
        });
        setErrors({});
        setIsModalOpen(true);
    };

    const handleFieldChange = (field, value) => {
        setDraft((current) => ({ ...current, [field]: value }));
        setErrors((current) => ({ ...current, [field]: '' }));
    };

    const validateDraft = () => {
        const nextErrors = {};
        if (!draft.title.trim()) nextErrors.title = 'Title is required';
        if (!draft.content.trim()) nextErrors.content = 'Prompt content is required';
        if (!draft.category) nextErrors.category = 'Category is required';
        return nextErrors;
    };

    const handleSavePrompt = async () => {
        const nextErrors = validateDraft();
        if (Object.keys(nextErrors).length) {
            setErrors(nextErrors);
            return;
        }

        setSaving(true);
        try {
            const payload = {
                title: draft.title.trim(),
                content: draft.content.trim(),
                category: draft.category,
                tags: draft.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
                description: draft.description.trim(),
            };

            if (editingPrompt) {
                await updatePrompt(editingPrompt._id, payload);
                setToast({ type: 'success', message: 'Prompt updated' });
            } else {
                await addPrompt(payload);
                setToast({ type: 'success', message: 'Prompt saved' });
            }

            setIsModalOpen(false);
            setDraft(emptyForm);
            setErrors({});
        } catch (error) {
            setToast({ type: 'error', message: error.message || 'Something went wrong' });
        } finally {
            setSaving(false);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;

        try {
            await removePrompt(deleteTarget);
            setToast({ type: 'success', message: 'Prompt deleted' });
        } catch (error) {
            setToast({ type: 'error', message: error.message || 'Could not delete prompt' });
        } finally {
            setDeleteTarget(null);
        }
    };

    const handleDuplicate = async (prompt) => {
        try {
            const copy = {
                title: `${prompt.title} (Copy)`,
                content: prompt.content,
                category: prompt.category,
                tags: prompt.tags || [],
                description: prompt.description || '',
            };
            await addPrompt(copy);
            setToast({ type: 'success', message: 'Prompt duplicated' });
        } catch (error) {
            setToast({ type: 'error', message: error.message || 'Copy failed' });
        }
    };

    const handleToggle = async (id, field) => {
        try {
            await toggleFlag(id, field);
            setToast({ type: 'success', message: field === 'favorite' ? 'Favorite updated' : 'Pin updated' });
        } catch (error) {
            setToast({ type: 'error', message: error.message || 'Update failed' });
        }
    };

    const handleCopy = async (prompt) => {
        try {
            await navigator.clipboard.writeText(prompt.content);
            setToast({ type: 'success', message: 'Copied!' });
        } catch {
            setToast({ type: 'error', message: 'Copy failed' });
        }
    };

    const handlePreviewCopy = async () => {
        if (!previewPrompt) return;
        await handleCopy(previewPrompt);
    };

    const handleDragStart = (event, id) => {
        if (isFilterActive) {
            event.preventDefault();
            return;
        }
        setDraggedId(id);
        event.dataTransfer.effectAllowed = 'move';
    };

    const handleDrop = async (event, targetId) => {
        event.preventDefault();
        if (!draggedId || draggedId === targetId || isFilterActive) return;

        const nextList = [...prompts].sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
        const draggedIndex = nextList.findIndex((item) => item._id === draggedId);
        const targetIndex = nextList.findIndex((item) => item._id === targetId);
        if (draggedIndex < 0 || targetIndex < 0) return;

        const [movedItem] = nextList.splice(draggedIndex, 1);
        nextList.splice(targetIndex, 0, movedItem);

        const updates = nextList.map((item, index) => ({ id: item._id, order: index }));
        try {
            await reorder(updates);
            setToast({ type: 'success', message: 'Prompt order saved' });
        } catch (error) {
            setToast({ type: 'error', message: error.message || 'Reorder failed' });
        }

        setDraggedId(null);
    };

    const handleExport = () => {
        const blob = new Blob([JSON.stringify(prompts, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'prompts.json';
        link.click();
        URL.revokeObjectURL(url);
        setToast({ type: 'success', message: 'Exported prompts' });
    };

    const handleImport = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        try {
            const text = await file.text();
            const imported = JSON.parse(text);
            const arr = Array.isArray(imported) ? imported : [];
            const valid = [];
            const skipped = [];

            for (const item of arr) {
                if (!item.title || !item.content || !CATEGORIES.includes(item.category)) {
                    skipped.push(item.title || 'Unknown item');
                    continue;
                }
                valid.push({
                    title: item.title,
                    content: item.content,
                    category: item.category,
                    tags: Array.isArray(item.tags) ? item.tags : [],
                    description: item.description || '',
                    favorite: Boolean(item.favorite),
                    pinned: Boolean(item.pinned),
                    order: Number(item.order) || 0,
                });
            }

            for (const item of valid) {
                await addPrompt(item);
            }
            setToast({ type: 'success', message: `${valid.length} imported, ${skipped.length} skipped` });
            event.target.value = '';
        } catch {
            setToast({ type: 'error', message: 'Import failed. Please use a valid JSON file.' });
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-800 transition-colors dark:bg-slate-950 dark:text-slate-100">
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                <header className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-700 dark:bg-slate-900">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary">Prompt Library</p>
                            <h1 className="text-2xl font-semibold">AI Prompt Library</h1>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))} className="rounded-full border border-slate-200 p-2.5 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
                                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                            </button>
                            <button onClick={openCreateModal} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-teal-700">
                                <Plus size={16} /> Add Prompt
                            </button>
                        </div>
                    </div>
                </header>

                <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {[{ label: 'Total Prompts', value: stats.total }, { label: 'Favorite Prompts', value: stats.favorites }, { label: 'Categories in use', value: stats.categories }, { label: 'Recently Added', value: stats.recent }].map((card) => (
                        <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-700 dark:bg-slate-900">
                            <p className="text-sm text-slate-500 dark:text-slate-400">{card.label}</p>
                            <p className="mt-3 text-3xl font-semibold text-slate-900 dark:text-slate-50">{card.value}</p>
                        </div>
                    ))}
                </div>

                <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
                    <aside className={`${isSidebarOpen ? 'block' : 'hidden'} rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-700 dark:bg-slate-900 lg:block`}>
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-semibold">Filters</h2>
                            <button className="lg:hidden" onClick={() => setIsSidebarOpen(false)}><X size={18} /></button>
                        </div>

                        <div className="mb-4">
                            <label htmlFor="search" className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                                <Search size={16} /> Search
                            </label>
                            <input
                                id="search"
                                ref={searchInputRef}
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search prompts..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-primary dark:border-slate-700 dark:bg-slate-800"
                            />
                        </div>

                        <div className="space-y-2">
                            <button
                                onClick={() => setSelectedCategory('All')}
                                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm ${selectedCategory === 'All' ? 'bg-primary text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'}`}
                            >
                                <span>All</span>
                                <span>{prompts.length}</span>
                            </button>
                            {CATEGORIES.map((category) => (
                                <button
                                    key={category}
                                    onClick={() => setSelectedCategory(category)}
                                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm ${selectedCategory === category ? 'bg-primary text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'}`}
                                >
                                    <span className="flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full ${CATEGORY_COLORS[category]}`} />{category}</span>
                                    <span>{prompts.filter((prompt) => prompt.category === category).length}</span>
                                </button>
                            ))}
                        </div>

                        <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                            <div>
                                <p className="text-sm font-medium">Favorites only</p>
                            </div>
                            <button onClick={() => setFavoritesOnly((prev) => !prev)} className={`relative h-6 w-11 rounded-full ${favoritesOnly ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-600'}`}>
                                <span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${favoritesOnly ? 'left-6' : 'left-1'}`} />
                            </button>
                        </div>

                        <div className="mt-5">
                            <label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Sort by</label>
                            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-primary dark:border-slate-700 dark:bg-slate-800">
                                {Object.entries(sortOptions).map(([value, label]) => (
                                    <option key={value} value={value}>{label}</option>
                                ))}
                            </select>
                        </div>

                        <div className="mt-5 flex gap-2">
                            <button onClick={handleExport} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
                                <Download size={16} /> Export
                            </button>
                            <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
                                <Upload size={16} /> Import
                                <input type="file" accept="application/json" className="hidden" onChange={handleImport} />
                            </label>
                        </div>
                    </aside>

                    <main>
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <button className="lg:hidden" onClick={() => setIsSidebarOpen((prev) => !prev)}>
                                <Filter size={18} />
                            </button>
                            <div className="text-sm text-slate-500 dark:text-slate-400">
                                {isFilterActive ? 'Filtered view' : 'All prompts'}
                            </div>
                            {isFilterActive ? (
                                <div className="text-xs text-slate-500 dark:text-slate-400">Drag-and-drop is disabled while filters are active.</div>
                            ) : null}
                        </div>

                        {loading ? (
                            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">Loading prompts...</div>
                        ) : filteredPrompts.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
                                <Sparkles className="mx-auto mb-3 text-primary" size={28} />
                                <p className="text-lg font-medium text-slate-700 dark:text-slate-200">No prompts match your filters</p>
                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Try a different search or add a new prompt.</p>
                            </div>
                        ) : (
                            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                {filteredPrompts.map((prompt) => (
                                    <PromptCard
                                        key={prompt._id}
                                        prompt={prompt}
                                        onDelete={setDeleteTarget}
                                        onEdit={openEditModal}
                                        onDuplicate={handleDuplicate}
                                        onFavorite={(id) => handleToggle(id, 'favorite')}
                                        onPin={(id) => handleToggle(id, 'pinned')}
                                        onView={setPreviewPrompt}
                                        onCopy={handleCopy}
                                        onDragStart={handleDragStart}
                                        onDrop={handleDrop}
                                        onDragOver={(event) => event.preventDefault()}
                                        isDragging={draggedId === prompt._id}
                                        canDrag={!isFilterActive}
                                    />
                                ))}
                            </div>
                        )}
                    </main>
                </div>
            </div>

            <Modal isOpen={isModalOpen} title={editingPrompt ? 'Edit Prompt' : 'Add New Prompt'} onClose={() => setIsModalOpen(false)}>
                <div className="space-y-4">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Title</label>
                        <input value={draft.title} onChange={(event) => handleFieldChange('title', event.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-primary dark:border-slate-700 dark:bg-slate-800" />
                        {errors.title && <p className="mt-1 text-xs text-rose-500">{errors.title}</p>}
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Category</label>
                        <select value={draft.category} onChange={(event) => handleFieldChange('category', event.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-primary dark:border-slate-700 dark:bg-slate-800">
                            {CATEGORIES.map((category) => (
                                <option key={category} value={category}>{category}</option>
                            ))}
                        </select>
                        {errors.category && <p className="mt-1 text-xs text-rose-500">{errors.category}</p>}
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Prompt</label>
                        <textarea value={draft.content} onChange={(event) => handleFieldChange('content', event.target.value)} rows={6} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-primary dark:border-slate-700 dark:bg-slate-800" />
                        {errors.content && <p className="mt-1 text-xs text-rose-500">{errors.content}</p>}
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Description</label>
                        <input value={draft.description} onChange={(event) => handleFieldChange('description', event.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-primary dark:border-slate-700 dark:bg-slate-800" />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Tags</label>
                        <input value={draft.tags} onChange={(event) => handleFieldChange('tags', event.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-primary dark:border-slate-700 dark:bg-slate-800" placeholder="tag1, tag2, tag3" />
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button onClick={() => setIsModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">Cancel</button>
                        <button onClick={handleSavePrompt} disabled={saving} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60">
                            {saving ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </div>
            </Modal>

            <Modal isOpen={Boolean(previewPrompt)} title="Prompt Preview" onClose={() => setPreviewPrompt(null)}>
                {previewPrompt && (
                    <div className="space-y-4">
                        <div>
                            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary">{previewPrompt.category}</p>
                            <h3 className="text-2xl font-semibold text-slate-800 dark:text-slate-100">{previewPrompt.title}</h3>
                        </div>

                        {previewPrompt.description && (
                            <p className="text-sm text-slate-600 dark:text-slate-300">{previewPrompt.description}</p>
                        )}

                        <div className="flex flex-wrap gap-2">
                            {(previewPrompt.tags || []).map((tag) => (
                                <span key={tag} className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-500 dark:bg-slate-700 dark:text-slate-200">
                                    #{tag}
                                </span>
                            ))}
                        </div>

                        <div className="max-h-[50vh] overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-700 whitespace-pre-wrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            {previewPrompt.content}
                        </div>

                        <div className="flex justify-end gap-3 pt-2">
                            <button onClick={() => setPreviewPrompt(null)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
                                Close
                            </button>
                            <button onClick={handlePreviewCopy} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-700">
                                <Copy size={15} /> Copy Prompt
                            </button>
                        </div>
                    </div>
                )}
            </Modal>

            <ConfirmDialog
                isOpen={Boolean(deleteTarget)}
                message="Delete this prompt permanently?"
                onCancel={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
            />

            {usingFallback && (
                <div className="fixed bottom-5 left-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-700 shadow-soft dark:border-amber-700 dark:bg-amber-900/30 dark:text-amber-200">
                    Viewing saved data from local storage.
                </div>
            )}

            <Toast toast={toast} />
        </div>
    );
}

export default App;
