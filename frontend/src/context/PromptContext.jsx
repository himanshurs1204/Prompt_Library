import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../utils/api';

const PromptContext = createContext();

const LOCAL_STORAGE_KEY = 'ai-prompt-library-prompts';

export const PromptProvider = ({ children }) => {
    const [prompts, setPrompts] = useState(() => {
        try {
            const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });
    const [loading, setLoading] = useState(true);
    const [usingFallback, setUsingFallback] = useState(false);

    const persistLocalPrompts = (items) => {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
    };

    const fetchPrompts = async () => {
        try {
            setLoading(true);
            const data = await api.getPrompts();
            setPrompts(data);
            persistLocalPrompts(data);
            setUsingFallback(false);
        } catch (error) {
            const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                setPrompts(parsed);
                setUsingFallback(true);
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPrompts();
    }, []);

    useEffect(() => {
        if (prompts.length) {
            persistLocalPrompts(prompts);
        }
    }, [prompts]);

    const addPrompt = async (input) => {
        const created = await api.createPrompt(input);
        setPrompts((current) => [...current, created]);
        return created;
    };

    const updatePrompt = async (id, input) => {
        const updated = await api.updatePrompt(id, input);
        setPrompts((current) => current.map((prompt) => (prompt._id === id ? updated : prompt)));
        return updated;
    };

    const removePrompt = async (id) => {
        await api.deletePrompt(id);
        setPrompts((current) => current.filter((prompt) => prompt._id !== id));
    };

    const toggleFlag = async (id, field) => {
        const updated = await api.togglePrompt(id, field);
        setPrompts((current) => current.map((prompt) => (prompt._id === id ? updated : prompt)));
        return updated;
    };

    const reorder = async (updatedOrderList) => {
        const result = await api.reorderPrompts(updatedOrderList);
        setPrompts(result.prompts || result);
        return result;
    };

    const value = useMemo(
        () => ({
            prompts,
            setPrompts,
            loading,
            usingFallback,
            fetchPrompts,
            addPrompt,
            updatePrompt,
            removePrompt,
            toggleFlag,
            reorder,
        }),
        [prompts, loading, usingFallback]
    );

    return <PromptContext.Provider value={value}>{children}</PromptContext.Provider>;
};

export const usePrompts = () => {
    const context = useContext(PromptContext);
    if (!context) {
        throw new Error('usePrompts must be used inside PromptProvider');
    }
    return context;
};
