import { ja } from 'date-fns/locale';
import { enUS } from 'date-fns/locale';
import type { Locale } from './translations';

export function getDateFnsLocale(locale: Locale) {
    return locale === 'en' ? enUS : ja;
}
