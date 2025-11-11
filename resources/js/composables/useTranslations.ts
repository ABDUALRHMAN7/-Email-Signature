import { computed } from 'vue';
import { usePage } from '@inertiajs/vue3';

export function useTranslations() {
    const page = usePage();
    
    const translations = computed(() => {
        return (page.props.translations as { app?: Record<string, string> })?.app || {};
    });
    
    const locale = computed(() => {
        return (page.props.locale as string) || 'ar';
    });
    
    const t = (key: string, replacements?: Record<string, string>): string => {
        let translation = translations.value[key] || key;
        
        if (replacements) {
            Object.keys(replacements).forEach((placeholder) => {
                translation = translation.replace(`:${placeholder}`, replacements[placeholder]);
            });
        }
        
        return translation;
    };
    
    return {
        t,
        locale,
        translations,
    };
}

